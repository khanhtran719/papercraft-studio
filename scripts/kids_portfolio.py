"""Bounded Phase 01.3.2 adapter over the pinned shared production runtime.

No provider, renderer or automatic retry. Source preparation is distinct from gates.
"""
from pathlib import Path
from datetime import datetime, timezone
from contextlib import contextmanager
import argparse, array, fcntl, functools, http.server, importlib.util, json
import math, random, re, shutil, subprocess, sys, threading, time, wave

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from runtime.capture.receipts import sha, manifest, verify_inputs, verify_segments, verify_browser
from runtime.capture.session import save_new, publish_new
from runtime.capture.driver import capture
from runtime.capture.finish import concat_text
from runtime.timeline.compiler import compile_timeline
from runtime.audio.production import write_pcm, mix_stems
from runtime.validation.media import verify_media

MEDIA = Path('/Users/trankhanh/Movies/Papercraft/phase-01.3.2-full-20261203')
FILMS = {'av01': 'exp-av01-full', 'av02': 'exp-av02', 'av03': 'exp-av03'}
def read(path): return json.loads(Path(path).read_text())
def run(argv, cwd=None):
    return subprocess.run(argv, cwd=cwd or ROOT, check=True, capture_output=True).stdout
def utc(): return datetime.now(timezone.utc).isoformat()
def size(root): return sum(p.stat().st_size for p in root.rglob('*') if p.is_file())

@contextmanager
def operation(media, probe, trial, revision, stage, reserve_seconds=120):
    """Single writer and append-only ledger. Unknown/failed operations never vanish."""
    if probe not in FILMS or trial not in ('pilot', 'full') or revision not in ('r1','r2','r3'):
        raise ValueError('bounded probe/scope/revision required')
    if stage not in ('stage','precheck','visual-check','capture','finish','verify'):
        raise ValueError('unknown operation')
    media=Path(media); auth=read(media/'authorization.json'); caps=auth['working_limits']
    ledger=media/'operations'; ledger.mkdir(exist_ok=True)
    identity=f'{probe}-{trial}-{revision}-{stage}'
    with (media/'.single-writer.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX|fcntl.LOCK_NB)
        starts=list(ledger.glob('*.start.json')); elapsed=0; launches=0
        for p in starts:
            start=read(p); endpath=p.with_name(p.name.replace('.start.', '.end.'))
            if not endpath.exists(): raise RuntimeError('UNKNOWN operation: '+p.name)
            end=read(endpath)
            elapsed+=max(end['elapsed_seconds'], (datetime.fromisoformat(end['utc'])-datetime.fromisoformat(start['utc'])).total_seconds())
            if start['probe']==probe and start['trial']==trial and start['stage']=='capture': launches+=1
        if (ledger/(identity+'.start.json')).exists(): raise FileExistsError('operation already used; preserve outcome')
        launch_cap=caps['full_launches_per_probe'] if trial=='full' else caps['development_capture_launches_per_probe']
        if stage=='capture' and launches>=launch_cap: raise RuntimeError('launch cap reached')
        if elapsed+reserve_seconds>caps['render_wall_seconds']: raise RuntimeError('wall time cap reserve')
        if (datetime.now(timezone.utc)-datetime.fromisoformat(auth['recorded_utc'])).total_seconds()+reserve_seconds>caps['agent_elapsed_seconds']:
            raise RuntimeError('elapsed execution cap')
        if size(media)+256*1024**2>caps['media_bytes']: raise RuntimeError('media cap reserve')
        if shutil.disk_usage(media).free<2*1024**3: raise RuntimeError('free space reserve')
        start=time.monotonic(); status='FAIL'; error=None
        save_new(ledger/(identity+'.start.json'),dict(utc=utc(),probe=probe,trial=trial,revision=revision,stage=stage,bytes_before=size(media)))
        try:
            yield
            status='PASS'
        except BaseException as exc:
            error=str(exc)
            raise
        finally:
            save_new(ledger/(identity+'.end.json'),dict(utc=utc(),status=status,error=error,elapsed_seconds=time.monotonic()-start,bytes_after=size(media)))

def motion_spec(root, slug):
    js=f"import * as m from './films/{slug}/motion.mjs';console.log(JSON.stringify({{fps:m.FPS,seconds:m.DURATION_SECONDS,beats:m.BEATS,shots:m.SHOTS,trials:m.TRIALS,events:m.SOUND_EVENTS}}));"
    return json.loads(run(['node','--input-type=module','-e',js],root))

def stage(probe, trial, revision, media=MEDIA):
    slug=FILMS[probe]; target=media/f'{probe}-{trial}-{revision}'/'workspace'
    if target.exists(): raise FileExistsError(target)
    source=ROOT/'films'/slug
    if not (source/'contacts.py').exists(): raise RuntimeError('film-specific mesh oracle required before staging')
    if probe!='av01' and not (source/'measured-dialogue.json').exists():
        raise RuntimeError('measured English dialogue missing; source work can continue without staging')
    target.mkdir(parents=True)
    selected=[Path('films')/slug,Path('runtime'),Path('profiles/schemas'),Path('vendor/papercraft'),Path('examples/cho-trong-tren-chuyen/source/vendor/three')]
    if probe=='av01': selected += [Path('films/exp-av01'),Path('films/exp-av01-part2')]
    copied={}
    for base in selected:
        for p in (ROOT/base).rglob('*'):
            if not p.is_file() or any(x in p.parts for x in ('media','__pycache__','.DS_Store')): continue
            relative=p.relative_to(ROOT); dest=target/relative;dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(p,dest);copied[str(relative)]=sha(p)
    (target/'scripts').mkdir();shutil.copy2(Path(__file__),target/'scripts/kids_portfolio.py')
    copied['scripts/kids_portfolio.py']=sha(Path(__file__))
    save_new(target.parent/'source-binding.json',dict(source_root=str(ROOT),files=copied))
    prepare(target,probe,trial)
    return target

def prepare(root,probe,trial):
    slug=FILMS[probe]; here=root/'films'/slug; spec=motion_spec(root,slug); scope=spec['trials'][trial]
    start,n=scope['start_frame'],scope['total_frames'];fps=spec['fps']
    if fps!=30 or n<=0: raise ValueError('30 fps positive range required')
    if trial=='pilot' and n>240: raise ValueError('development excerpt exceeds 8 seconds')
    if trial=='full' and not {'av01':(1500,1950),'av02':(1200,1650),'av03':(1350,1800)}[probe][0]<=n<={'av01':(1500,1950),'av02':(1200,1650),'av03':(1350,1800)}[probe][1]:
        raise ValueError('full duration outside frozen brief')
    out=root/'production';out.mkdir()
    html=(here/'index.html').read_text()
    wrapper=f"<script>const u=new URL(location.href);u.searchParams.set('trial','{trial}');history.replaceState(null,'',u);</script>"
    html,count=re.subn(r'(<script\b)',lambda m:wrapper+m[1],html,count=1)
    if count!=1: raise ValueError('scene script missing')
    entry=here/'capture.html'
    if entry.exists(): raise FileExistsError(entry)
    entry.write_text(html)
    source=dict(re.findall(r'\*\*(P\d+)\*\*\s+(.+?)(?=\n\n|\Z)',(here/'source.md').read_text(),re.S))
    actions=[dict(id=b['id'],start_frame=max(0,b['start_frame']-start),end_frame=min(n,b['end_frame']-start),clock='sequence-absolute') for b in spec['beats'] if b['end_frame']>start and b['start_frame']<start+n]
    units=[dict(id=k,text=v,read=False) for k,v in source.items()]
    cues=[]
    # Spoken probes require measured local assets, not placeholder silence.
    if probe!='av01':
        measured=here/'measured-dialogue.json'
        if not measured.exists(): raise RuntimeError('measured, rights-cleared English dialogue missing')
        for c in read(measured)['cues']:
            if not start<=c['start_frame']<start+n: continue
            wav=root/c['audio_path']
            if sha(wav)!=c['audio_sha256']: raise ValueError('voice asset drift')
            units.append(dict(id=c['id'],text=c['text'],read=True))
            cues.append(dict(c,source_unit_ids=[c['id']],start_frame=c['start_frame']-start))
    tl=compile_timeline(source_units=units,cues=cues,shots=scope['shots'],actions=actions,fps=fps,total_frames=n,timing='mixed' if cues else 'action')
    cues=tl['cues']
    tl.update(width=960,height=540,absolute_start_frame=start,scope=trial,source_read_disposition='visual adaptation plus exact measured source dialogue where present')
    save_new(out/'timeline.json',tl)
    audio=out/'audio';audio.mkdir()
    events=[dict(id=e['id'],t=e.get('time',e.get('time_seconds'))-start/fps,kind=e.get('type',e.get('kind'))) for e in spec['events'] if start/fps<=e.get('time',e.get('time_seconds'))<(start+n)/fps]
    save_new(audio/'events.json',dict(seconds=n/fps,events=events))
    run(['node',str(here/'audio.mjs'),str(audio/'events.json'),str(audio)],root)
    for name in ('voice','music','ambience','sfx'):
        if name in ('ambience','sfx'): pcm=(audio/(name+'.pcm')).read_bytes()
        else: pcm=bytearray(tl['total_samples']*4)
        if name=='voice':
            for c in cues:
                with wave.open(str(root/c['audio_path']),'rb') as w:
                    if (w.getframerate(),w.getnchannels(),w.getsampwidth())!=(48000,2,2): raise ValueError('voice format')
                    data=w.readframes(w.getnframes())
                at=c['start_sample']*4
                if len(data)!=c['samples']*4 or at+len(data)>len(pcm): raise ValueError('voice duration')
                pcm[at:at+len(data)]=data
        write_pcm(audio/(name+'.wav'),bytes(pcm),sample_rate=48000,channels=2)
    save_new(audio/'provenance.json',dict(generator='pinned Papercraft synthesis + declared measured voice if applicable',normalization_gain_db=0,paid_services=0,listening='NOT_VERIFIED'))

def context(root,probe,trial,revision):
    here=root/'films'/FILMS[probe]; out=root/'production';tl=read(out/'timeline.json')
    profile=read(here/'effective-profile.json')
    from runtime.profiles.resolver import verify_snapshot
    verify_snapshot(profile)
    binding=dict(film_id='EXP-'+probe.upper(),scope=trial,revision=revision,source_sha256=sha(here/'source.md'),profile_sha256=profile['sha256'])
    files=[p for p in root.rglob('*') if p.is_file() and 'production' not in p.relative_to(root).parts and '__pycache__' not in p.parts and p.suffix in {'.py','.js','.mjs','.json','.md','.html','.wav'}]
    files.append(out/'timeline.json')
    return here,out,tl,binding,files

def oracle(here):
    spec=importlib.util.spec_from_file_location('film_contacts',here/'contacts.py')
    module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
    return module.validate_contacts

def precheck(root,probe,trial,revision):
    from playwright.sync_api import sync_playwright
    here,out,tl,binding,files=context(root,probe,trial,revision)
    dest=out/'precheck';dest.mkdir();frozen=manifest(root,files,binding)
    class Handler(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*args): pass
    class Server(http.server.ThreadingHTTPServer): request_queue_size=64
    server=Server(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    errors=[]; status='FAIL';result={};started=time.monotonic()
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
            page=browser.new_page(viewport={'width':960,'height':540},device_scale_factor=1)
            prefix=f'http://127.0.0.1:{server.server_port}/'
            page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(prefix) else r.abort())
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(prefix+str(here.relative_to(root)/'capture.html')+'?capture&size=960x540')
            page.wait_for_function('window.__pilotCapture?.ready',timeout=60000)
            n=tl['total_frames']; frames=sorted(set(round(i*(n-1)/11) for i in range(12)))
            for f in frames:
                page.evaluate('pilotSeek',f);page.screenshot(path=str(dest/f'frame-{f:04d}.png'))
            rows=[page.evaluate('pilotDiagnostics',f) for f in range(n)]
            import gzip
            with gzip.open(dest/'mesh-rows.json.gz','wt') as z: json.dump(rows,z)
            result=oracle(here)(rows)
            for f in list(range(n-1,-1,-1))+random.Random(132).sample(range(n),min(n,30)):
                if page.evaluate('pilotDiagnostics',f)!=rows[f]: raise ValueError('mesh seek mismatch '+str(f))
            page.evaluate('pilotSeek',n//2); first=page.screenshot()
            page.evaluate('pilotSeek',n-1);page.evaluate('pilotSeek',n//2)
            if first!=page.screenshot(): raise ValueError('pixel seek mismatch')
            browser.close()
        if errors: raise ValueError(errors)
        verify_inputs(root,frozen,binding);status='PASS'
    finally:
        server.shutdown();server.server_close()
        save_new(dest/'report.json',dict(status=status,seconds=time.monotonic()-started,errors=errors,contact=result,input_manifest=frozen,evidence_scope='NUMERIC_MESH_AND_STATIC_FRAMES_ONLY',FULL_AV_observed_seconds=0))
    return result

def capture_stage(root,probe,trial,revision):
    here,out,tl,binding,files=context(root,probe,trial,revision)
    checks=read(out/'precheck/report.json')
    if checks['status']!='PASS': raise ValueError('precheck failed')
    verify_inputs(root,checks['input_manifest'],binding)
    clearance=read(root.parent/'capture-clearance.json')
    if clearance['probe']!=probe or clearance['trial']!=trial or clearance['blocking_findings']:
        raise ValueError('material findings/scope unresolved')
    if trial=='full' and clearance.get('G2')!='PASS': raise ValueError('full capture needs actual current pilot G2')
    capture(root,str(here.relative_to(root)/'capture.html'),tl,out/'segments',binding,files,list(range(tl['total_frames'])),'pilotDiagnostics',oracle(here))

def finish_soft(root,probe,trial,revision):
    here,out,tl,binding,files=context(root,probe,trial,revision);dest=out/'segments'
    names=['post-input-manifest.json','segments.txt','picture.mp4','master.wav','final.partial.mp4','final.mp4','technical-qa.json']
    if any((dest/n).exists() for n in names): raise FileExistsError('reconcile previous post; no overwrite')
    frozen=read(dest/'input-manifest.json');verify_inputs(root,frozen,binding);mh=sha(dest/'input-manifest.json')
    if frozen['capture']['timeline']!=tl: raise ValueError('timeline drift')
    receipts=read(dest/'segment-receipts.json');verify_segments(dest,tl['shots'],receipts,mh,binding)
    verify_browser(read(dest/'browser-checks.json'),mh,binding,frozen['capture']['frames'])
    stems={k:out/'audio'/(k+'.wav') for k in ('voice','music','ambience','sfx')}
    post=manifest(root,files+list(stems.values())+[dest/(s['id']+'.mp4') for s in tl['shots']],binding)
    post['mix']={'normalization_gain_db':0,'audio_stretch':False,'basis':'user objected to overamplified sparse foley; preserve authored level'}
    save_new(dest/'post-input-manifest.json',post)
    (dest/'segments.txt').write_text(concat_text(tl['shots'],30,tl['total_frames']))
    clocks=['-video_track_timescale','15360','-movie_timescale','3000']
    run(['ffmpeg','-n','-v','error','-f','concat','-safe','0','-i',str(dest/'segments.txt'),'-c','copy','-an',*clocks,str(dest/'picture.mp4')])
    mix_stems(stems,dest/'master.wav',total_samples=tl['total_samples'])
    with wave.open(str(dest/'master.wav'),'rb') as w: samples=array.array('h',w.readframes(w.getnframes()))
    peak=max(abs(v)/32768 for v in samples)
    if not 0<peak<10**((-18 if probe=='av01' else -1.5)/20): raise ValueError('authored audio peak outside ceiling')
    mux=['ffmpeg','-n','-v','error','-i',str(dest/'picture.mp4'),'-i',str(dest/'master.wav')]
    if tl['cues']:
        from runtime.audio.production import subtitles
        (dest/'dialogue.srt').write_text(subtitles(tl['cues'],tl['fps']))
        mux+=['-i',str(dest/'dialogue.srt')]
    mux+=['-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-ac','2']
    if tl['cues']:mux+=['-map','2:0','-c:s','mov_text','-metadata:s:s:0','language=eng']
    mux+=['-metadata:s:a:0','language=eng',*clocks,'-movflags','+faststart',str(dest/'final.partial.mp4')]
    run(mux);report=verify_media(dest/'final.partial.mp4',tl,dest/'master.wav')
    verify_inputs(root,frozen,binding);verify_inputs(root,post,binding)
    publish_new(dest/'final.partial.mp4',dest/'final.mp4')
    report.update(binding=binding,peak_dbfs=20*math.log10(peak),normalization_gain_db=0,FULL_AV_observed_seconds=0)
    save_new(dest/'technical-qa.json',report)
    return report

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('stage',choices=['stage','precheck','capture','finish','verify'])
    ap.add_argument('probe',choices=FILMS);ap.add_argument('--trial',choices=['pilot','full'],default='full')
    ap.add_argument('--revision',choices=['r1','r2','r3'],default='r1');a=ap.parse_args()
    target=MEDIA/f'{a.probe}-{a.trial}-{a.revision}'/'workspace'
    with operation(MEDIA,a.probe,a.trial,a.revision,a.stage):
        if a.stage=='stage': result=str(stage(a.probe,a.trial,a.revision))
        else:
            if ROOT!=target: raise ValueError('execute the staged adapter for media operations')
            if a.stage=='precheck': result=precheck(ROOT,a.probe,a.trial,a.revision)
            elif a.stage=='capture':result=capture_stage(ROOT,a.probe,a.trial,a.revision)
            elif a.stage=='finish':result=finish_soft(ROOT,a.probe,a.trial,a.revision)
            else:
                out=ROOT/'production';result=verify_media(out/'segments/final.mp4',read(out/'timeline.json'),out/'segments/master.wav')
        print(json.dumps(result,ensure_ascii=False,default=str))
if __name__=='__main__':main()
