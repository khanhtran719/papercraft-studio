"""AV01 film adapter: shared timeline/capture/audio/finish, no provider or engine."""
from pathlib import Path
import argparse, functools, http.server, json, math, re, shutil, subprocess, sys, threading, time
ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT))
from runtime.timeline.compiler import compile_timeline
from runtime.profiles.resolver import verify_snapshot
from runtime.audio.production import write_pcm,measure_pcm
from runtime.capture.receipts import sha,manifest,verify_inputs
from runtime.capture.session import save_new
from runtime.capture.driver import capture
from runtime.capture.finish import finish
from runtime.validation.media import verify_media

def load(p): return json.loads(Path(p).read_text())
def run(argv): return subprocess.run(argv,check=True,capture_output=True,cwd=ROOT).stdout

def motion_spec():
    code="import * as m from './films/exp-av01-part1-r2/motion.mjs';console.log(JSON.stringify({fps:m.FPS,seconds:m.DURATION_SECONDS,beats:m.BEATS,shots:m.SHOTS,trials:m.TRIALS,events:m.SOUND_EVENTS}));"
    return json.loads(run(['node','--input-type=module','-e',code]))

def prepare(trial,revision):
    spec=motion_spec();fps=spec['fps'];rs=load(HERE/'render-spec.json')
    assert fps==rs['fps']==30
    if trial not in ('mt1','mt2') or revision!='r2':raise ValueError('only authorized MT1 and MT2 r2')
    scope=spec['trials'][trial]
    start=scope['start_frame'];n=scope['total_frames']
    if trial!='full' and not 0<n<=rs['max_microtrial_frames']:raise ValueError('microtrial frame cap')
    shots=scope['shots']
    if shots[0]['start_frame']==start and start:
        shots=[dict(s,start_frame=s['start_frame']-start,end_frame=s['end_frame']-start) for s in shots]
    mapped={b['beat_id']:b['source_paragraphs'] for b in load(HERE/'source-beat-map.json')['beats']}
    paragraphs=dict(re.findall(r'\*\*(P\d+)\*\*\s+(.+?)(?=\n\n|\Z)',(HERE/'source.md').read_text(),re.S))
    source_ids={p for ids in mapped.values() for p in ids}
    units=[dict(id=k,text=v,read=False) for k,v in paragraphs.items() if k in source_ids]
    if {u['id'] for u in units}!=source_ids:raise ValueError('source paragraph coverage')
    actions=[dict(id=b['id'],start_frame=max(0,b['start_frame']-start),end_frame=min(n,b['end_frame']-start),clock='sequence-absolute',source_paragraphs=mapped[b['id']],read=False)
             for b in spec['beats'] if b['end_frame']>start and b['start_frame']<start+n]
    tl=compile_timeline(source_units=units,cues=[],shots=shots,actions=actions,fps=fps,total_frames=n,timing='action')
    tl.update(width=rs['width'],height=rs['height'],absolute_start_frame=start,scope=trial,source_read_disposition='nonverbal visual adaptation; source text is not narration')
    out=HERE/'media'/f'{trial}-{revision}';out.mkdir(parents=True,exist_ok=False)
    save_new(out/'timeline.json',tl)
    # The shared driver accepts paths, not query strings. Each wrapper sets only trial.
    entry=HERE/f'{trial}.html';html=(HERE/'index.html').read_text()
    if trial!='full':
        script=f"<script>const u=new URL(location.href);u.searchParams.set('trial','{trial}');history.replaceState(null,'',u);</script>"
        html,count=re.subn(r'(<script\b)',lambda m:script+m[1],html,count=1)
        if count!=1:raise ValueError('missing scene scripts in entry')
    if entry.exists() and entry.read_text()!=html:raise ValueError('entry wrapper differs; create source revision before capture')
    if not entry.exists():entry.write_text(html)
    events=[]
    for i,event in enumerate(spec['events']):
        absolute=event.get('t',event.get('time'))
        if absolute is None:raise ValueError('sound event requires absolute seconds')
        local=absolute-start/fps
        if 0<=local<n/fps:events.append(dict(id=event.get('id',f'e{i}'),t=local,kind=event.get('kind',event.get('type','flap')),pan=event.get('pan',0)))
    audio=out/'audio';audio.mkdir();save_new(audio/'events.json',dict(seconds=n/fps,events=events))
    run(['node',str(HERE/'audio.mjs'),str(audio/'events.json'),str(audio)])
    measured={}
    for name in ['voice','music','ambience','sfx']:
        data=(audio/(name+'.pcm')).read_bytes() if name in ['ambience','sfx'] else bytes(tl['total_samples']*4)
        write_pcm(audio/(name+'.wav'),data,sample_rate=48000,channels=2)
        measured[name]=measure_pcm(audio/(name+'.wav'),channels=2,sample_rate=48000)
    save_new(audio/'provenance.json',{'generator':'Papercraft pinned synthFlap/synthStep + film-local seeded low-pass breeze','external_services':0,'narration':'NONE_BY_DESIGN','music':'NONE_BY_DESIGN','samples':measured,'events_sha256':sha(audio/'events.json'),'human_listening':'NOT_VERIFIED'})
    return out

def context(trial,revision):
    out=HERE/'media'/f'{trial}-{revision}';tl=load(out/'timeline.json')
    profile=load(HERE/'effective-profile.json');verify_snapshot(profile)
    binding=dict(film_id='EXP-AV01',scope='experimental-'+trial,revision=revision,source_sha256=sha(HERE/'source.md'),profile_sha256=profile['sha256'])
    files=[p for p in HERE.iterdir() if p.is_file() and p.suffix in {'.py','.js','.mjs','.json','.md','.html'}]
    for base in ['runtime','vendor/papercraft/skills/papercraft/assets/lib','examples/cho-trong-tren-chuyen/source/vendor/three']:
        files.extend(p for p in (ROOT/base).rglob('*') if p.suffix in {'.py','.js','.mjs','.json'} and '__pycache__' not in p.parts)
    files += [ROOT/'profiles/schemas/creative-profile.json',ROOT/'vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js',ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py',out/'timeline.json']
    return tl,binding,sorted(set(files)),out

def sheet(pairs,dest,columns=3):
    from PIL import Image,ImageDraw
    canvas=Image.new('RGB',(320*columns,204*math.ceil(len(pairs)/columns)),'#eee9d7');draw=ImageDraw.Draw(canvas)
    for i,(label,path) in enumerate(pairs):
        x,y=(i%columns)*320,(i//columns)*204
        with Image.open(path) as img:canvas.paste(img.convert('RGB').resize((320,180)),(x,y))
        draw.text((x+6,y+185),label,fill='#30473d')
    canvas.save(dest,quality=91)

def preflight(trial,tl,binding,inputs,out):
    from playwright.sync_api import sync_playwright
    from contacts import validate_contacts
    dest=out/'preflight';dest.mkdir(exist_ok=False)
    frozen=manifest(ROOT,inputs,binding);save_new(dest/'input-manifest.json',frozen)
    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
    class PreviewServer(http.server.ThreadingHTTPServer):
        request_queue_size=64
    server=PreviewServer(('127.0.0.1',0),functools.partial(QuietHandler,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start();errors=[];rows=[];pairs=[]
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
            page=browser.new_page(viewport={'width':tl['width'],'height':tl['height']},device_scale_factor=1)
            page.set_default_timeout(60000);page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('requestfailed',lambda r:errors.append('request failed: '+r.url+' '+str(r.failure)))
            prefix=f'http://127.0.0.1:{server.server_port}/'
            page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(prefix) else r.abort())
            url=prefix+str(HERE.relative_to(ROOT)/f'{trial}.html')+'?capture&size=960x540'
            page.goto(url);page.wait_for_function('window.__pilotCapture?.ready',polling=100)
            frames=sorted(set([0,tl['total_frames']-1]+list(range(0,tl['total_frames'],30))+[s['start_frame'] for s in tl['shots']]))
            for frame in frames:
                row=page.evaluate('pilotDiagnostics',frame)
                if row['frame']!=frame or row['state']['frame']!=frame+tl['absolute_start_frame']:
                    raise ValueError('local capture / absolute action clock mismatch')
                rows.append(row);p=dest/f'f{frame:04}.png';page.screenshot(path=str(p));pairs.append((f'f{frame} / {frame/30:.2f}s',p))
            save_new(dest/'diagnostics.json',rows)
            sheet(pairs,dest/'contact-sheet.jpg')
            if trial=='mt1':
                for mode in ['front','rear','side','expressions','environment']:
                    page.goto(url+'&mode='+mode);page.wait_for_function('window.__pilotCapture?.ready');page.screenshot(path=str(dest/(mode+'.png')))
                    if mode=='expressions':
                        for frame in [0,45,90,135]:
                            page.evaluate('pilotSeek',frame);page.screenshot(path=str(dest/f'expression-{frame}.png'))
            if errors:raise ValueError(errors)
            report=validate_contacts(rows)
            report.update(browser=browser.version,errors=errors,scope='numeric diagnostic samples + static previews; no playback assertion')
            browser.close()
        verify_inputs(ROOT,frozen,binding);save_new(dest/'report.json',report)
        return report
    except Exception as exc:
        save_new(dest/'failure.json',dict(status='FAIL',error=str(exc),browser_errors=errors))
        raise
    finally:server.shutdown();server.server_close()

def review_frames(tl,out):
    dest=out/'decoded-review';dest.mkdir(exist_ok=False);movie=out/'segments/pilot.mp4'
    frames=sorted(set([0,tl['total_frames']-1]+list(range(0,tl['total_frames'],15 if tl['total_frames']<=240 else 30))+[f for s in tl['shots'] for f in [s['start_frame'],s['end_frame']-1]]))
    expr='+'.join(f'eq(n\\,{f})' for f in frames)
    run(['ffmpeg','-n','-v','error','-i',str(movie),'-vf','select='+expr,'-fps_mode','passthrough',str(dest/'f-%04d.png')])
    pairs=[]
    for i,frame in enumerate(frames,1):
        p=dest/f'frame-{frame:04}.png';(dest/f'f-{i:04}.png').rename(p);pairs.append((f'f{frame} / {frame/30:.2f}s',p))
    sheet(pairs,dest/'contact-sheet.jpg')
    save_new(dest/'index.json',dict(movie_sha256=sha(movie),frames=frames,method='decoded encoded-video samples; no playback assertion'))

def main():
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('stage',choices=['prepare','preflight','capture','finish','verify']);ap.add_argument('--trial',choices=['mt1','mt2'],required=True);ap.add_argument('--revision',default='r2');a=ap.parse_args()
    if a.revision!='r2':ap.error('only explicit r2 authorized; no automatic next revision')
    config=load(HERE/'authorization.json');media=Path(config['media_directory'])
    if ROOT!=media/'workspace':raise RuntimeError('stage exact source under dedicated media workspace first')
    started=time.monotonic()
    if shutil.disk_usage(HERE).free<700*1024*1024:raise RuntimeError('less than 700MiB free; preserve prior outputs')
    if a.stage=='prepare':out=prepare(a.trial,a.revision);report={'status':'PASS','scope':'preparation only'}
    else:
        tl,binding,inputs,out=context(a.trial,a.revision)
        from contacts import validate_contacts
        from budget import operation
        if a.stage=='preflight':
            with operation(media,a.trial,a.revision,'preflight'):report=preflight(a.trial,tl,binding,inputs,out)
        elif a.stage=='capture':
            with operation(media,a.trial,a.revision,'capture'):
                capture(ROOT,str(HERE.relative_to(ROOT)/f'{a.trial}.html'),tl,out/'segments',binding,inputs,list(range(tl['total_frames'])),'pilotDiagnostics',validate_contacts)
            report={'status':'PASS','scope':'capture and numeric diagnostics'}
        elif a.stage=='finish':
            stems={k:out/'audio'/(k+'.wav') for k in ['voice','music','ambience','sfx']}
            with operation(media,a.trial,a.revision,'finish'):
                report=finish(ROOT,out/'segments',tl,stems,None,binding,inputs,title='AV01 '+a.trial+' Phase 01.3.2B Part 1',language='eng')
                review_frames(tl,out)
        else:report=verify_media(out/'segments/pilot.mp4',tl,out/'segments/master.wav')
    report['elapsed_seconds']=time.monotonic()-started
    save_new(out/(a.stage+f'-run-{time.time_ns()}.json'),report);print(json.dumps(report,ensure_ascii=False))

if __name__=='__main__':main()
