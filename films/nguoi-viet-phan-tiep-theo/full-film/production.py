"""Full-film adapter around the existing capture/audio/finish runtime; offline only."""
import argparse
import copy
import json
import math
import re
import subprocess
import sys
from pathlib import Path
from prepare import ROOT,HERE,FILM,load,sha,validate
from runtime.audio.production import assemble_pcm,measure_pcm,subtitles
from runtime.capture.driver import capture
from runtime.capture.finish import finish
from runtime.capture.receipts import verify_inputs,verify_segments,verify_browser
from runtime.capture.session import save_new
from runtime.timeline.compiler import validate_shots
from runtime.validation.media import verify_media

WORK=FILM/'media/full-r1'
SCOPES={'opening':('framing','identity'),'phone':('launch','missing-promise'),
        'mentor':('mentor','mentor'),'finale':('play-together','play-together')}

def scope_timeline(full,scope):
    if scope=='full':begin,end=0,full['total_frames']
    else:
        first,last=SCOPES[scope]
        begin=next(s['start_frame'] for s in full['sequences'] if s['id']==first)
        end=next(s['end_frame'] for s in full['sequences'] if s['id']==last)
    result={k:copy.deepcopy(full[k]) for k in ['fps','width','height','source_sha256']}
    result.update(total_frames=end-begin,offset_frames=begin,duration_seconds=(end-begin)/full['fps'])
    for kind in ['shots','cues','sequences']:
        rows=[]
        for row in full[kind]:
            if row['end_frame']<=begin or row['start_frame']>=end:continue
            if not begin<=row['start_frame']<row['end_frame']<=end:raise ValueError('scope cuts '+kind)
            r=copy.deepcopy(row)
            for key in ['start_frame','end_frame']:r[key]-=begin
            for key in ['start_sample','end_sample']:
                if key in r:r[key]-=begin*1600
            rows.append(r)
        result[kind]=rows
    validate_shots(result['shots'],result['total_frames'])
    return result

def context(revision,scope):
    if not re.fullmatch(r'r[1-9][0-9]*',revision):raise ValueError('revision must be rN')
    full=load(HERE/'timeline.json');mapping=load(HERE/'source-map.json');validate(mapping)
    tl=scope_timeline(full,scope);out=WORK/(revision+'-'+scope)
    binding=dict(film_id='FLAGSHIP-014',scope='full-film' if scope=='full' else 'preview:'+scope,
                 revision=revision,source_sha256=sha(FILM/'source.txt'),profile_sha256=load(HERE/'effective-profile.json')['sha256'])
    return tl,out,binding

def inputs_for(out):
    files=[FILM/'source.txt',FILM/'source-units.json',HERE/'source-map.json',HERE/'timeline.json',
           HERE/'sequence-plan.json',HERE/'effective-profile.json',HERE/'assets.js',HERE/'motion.mjs',
           HERE/'scene.js',HERE/'production.py',HERE/'sound.mjs',out/'index.html',out/'timeline.json',
           FILM/'runtime-pilot/assets.js',FILM/'runtime-pilot/motion.mjs']
    for base in ['runtime','vendor/papercraft/skills/papercraft/assets','examples/cho-trong-tren-chuyen/source/vendor/three']:
        files += [p for p in (ROOT/base).rglob('*') if p.suffix in {'.py','.js','.mjs','.json'} and '__pycache__' not in p.parts]
    files += [ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py']
    return sorted(set(files))

def sample_frames(tl):
    frames={0,tl['total_frames']-1}
    for s in tl['shots']:frames.update([s['start_frame'],(s['start_frame']+s['end_frame'])//2,s['end_frame']-1])
    for c in tl['cues']:
        for delta in [0,15,30]:
            if c['start_frame']+delta<tl['total_frames']:frames.add(c['start_frame']+delta)
    # Sample every frame of the contact action in the representative mentor pilot.
    for s in tl['sequences']:
        if s['id']=='mentor':frames.update(range(s['start_frame'],s['end_frame']))
    return sorted(frames)

def contacts(rows):
    if not rows:raise ValueError('missing browser samples')
    maximum=0
    for r in rows:
        s=r['state'];f=r['globalFrame']
        for ch in r['visible']:
            for side in ['left','right']:
                error=math.dist(r['actualHands'][ch][side],s['poses'][ch][side]);maximum=max(maximum,error)
                if not math.isfinite(error) or error>0.02:raise ValueError(f'unreachable hand {f} {ch} {side}: {error}')
        if math.dist(r['propPosition'],s['laptop'])>1e-6:raise ValueError('laptop world placement')
        if s['sequence']=='mentor':
            expected=[s['laptop'][0]-.62,s['laptop'][1]+.09,s['laptop'][2]-.20]
            if math.dist(r['actualHands']['an']['left'],expected)>0.02:raise ValueError('An loses laptop grip')
    return dict(status='PASS',samples=len(rows),max_hand_error=maximum,scope='actual rig anchors and owned laptop; visual review separate')

def prepare(tl,out,binding):
    from timing import compile_measured
    if compile_measured()!=load(HERE/'timeline.json'):raise ValueError('measured timeline changed')
    out.mkdir(parents=True,exist_ok=False)
    save_new(out/'timeline.json',tl)
    base='/'+str(HERE.relative_to(ROOT))+'/'
    html=(HERE/'index.html').read_text().replace('<meta charset=',f'<base href="{base}"><meta charset=')
    html=html.replace('<script type="module"',f'<script>window.FILM_CAPTURE_OFFSET={tl["offset_frames"]};</script><script type="module"')
    (out/'index.html').write_text(html)
    (out/'subtitle.srt').write_text(subtitles(tl['cues'],tl['fps']))
    audio=assemble_pcm(tl['cues'],tl['total_frames'],fps=30,sample_rate=48000,channels=1,root=ROOT,output=out/'voice.wav')
    subprocess.run(['node',str(HERE/'sound.mjs'),str(out)],check=True)
    save_new(out/'preparation.json',dict(binding=binding,voice=audio,scope_offset=tl['offset_frames'],external_requests=0))

def verify(tl,out,binding):
    seg=out/'segments';frozen=load(seg/'input-manifest.json');verify_inputs(ROOT,frozen,binding)
    if frozen['capture']['timeline']!=tl:raise ValueError('stale capture timeline')
    mh=sha(seg/'input-manifest.json')
    verify_segments(seg,tl['shots'],load(seg/'segment-receipts.json'),mh,binding)
    browser=load(seg/'browser-checks.json');verify_browser(browser,mh,binding,sample_frames(tl));contacts(browser['anchors'])
    verify_inputs(ROOT,load(seg/'post-input-manifest.json'),binding)
    return verify_media(seg/'pilot.mp4',tl,seg/'master.wav')

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('stage',choices=['prepare','capture','finish','verify'])
    p.add_argument('--scope',choices=['full',*SCOPES],default='opening');p.add_argument('--revision',default='r1');p.add_argument('--resume',action='store_true')
    args=p.parse_args();tl,out,binding=context(args.revision,args.scope)
    if args.resume and args.stage!='capture':p.error('resume applies only to reconciled capture')
    if args.stage=='prepare':prepare(tl,out,binding)
    else:
        if load(out/'timeline.json')!=tl:raise ValueError('prepared timeline stale')
        prep=load(out/'preparation.json')
        if prep['binding']!=binding or measure_pcm(out/'voice.wav')!=prep['voice']:raise ValueError('voice/binding stale')
        if args.stage=='capture':
            capture(ROOT,str((out/'index.html').relative_to(ROOT)),tl,out/'segments',binding,inputs_for(out),sample_frames(tl),'pilotDiagnostics',contacts,resume=args.resume)
        elif args.stage=='finish':
            result=finish(ROOT,out/'segments',tl,{k:out/(k+'.wav') for k in ['voice','music','ambience','sfx']},out/'subtitle.srt',binding,inputs_for(out),title='Người viết phần tiếp theo — '+args.scope)
            print('DELIVERY',out/'segments/pilot.mp4',result['sha256'],flush=True)
        else:print(json.dumps(verify(tl,out,binding),ensure_ascii=False),flush=True)
    print('PASS',args.stage,args.scope,tl['total_frames'],'frames',flush=True)

if __name__=='__main__':main()
