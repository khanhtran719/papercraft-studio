"""Film-local silent probe adapter. Reuses shared capture, no audio/mixing or provider."""
from pathlib import Path
import argparse, importlib.util, json, math, re, subprocess, sys, time
ROOT=Path(__file__).resolve().parents[2];HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT))
from runtime.capture.driver import capture
from runtime.capture.receipts import sha, manifest, verify_inputs, verify_segments, verify_browser
from runtime.capture.session import save_new, publish_new

def load(p): return json.loads(Path(p).read_text())
def run(argv): return subprocess.run(argv,check=True,capture_output=True).stdout
def context(revision):
    if not re.fullmatch(r'r[1-9][0-9]*',revision): raise ValueError('revision must be rN')
    tl=load(HERE/'timeline.json');profile=load(HERE/'effective-profile.json')
    binding=dict(film_id=HERE.name,scope='preproduction-u004-silent',revision=revision,
                 source_sha256=sha(HERE/'source.txt'),profile_sha256=profile['sha256'])
    names=['source.txt','source-excerpt.txt','source-map.json','brief.md','characters.json','environments.json',
           'timeline.json','storyboard.csv','storyboard.md','edit-decisions.json','profile.json','effective-profile.json',
           'index.html','assets.js','motion.mjs','scene.js','production.py']
    files=[HERE/n for n in names]+[ROOT/'films/nguoi-viet-phan-tiep-theo/runtime-pilot/assets.js']
    # Conservative renderer closure: preserve every pinned runtime/kit dependency.
    for base in ['runtime','vendor/papercraft/skills/papercraft/assets','examples/cho-trong-tren-chuyen/source/vendor/three']:
        files.extend(p for p in (ROOT/base).rglob('*') if p.suffix in {'.py','.js','.mjs','.json'} and '__pycache__' not in p.parts)
    files.append(ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py')
    return tl,binding,sorted(set(files)),HERE/'media'/revision

def validate(rows):
    if not rows: raise ValueError('missing diagnostics')
    max_error=0
    for row in rows:
        s=row['state'];f=row['frame']
        if row['visibleCharacters']!=['minh'] or row['screensVisible']!=0 or row['screen'] is not True: raise ValueError('unexpected character/screen')
        if row['propPosition']!=[-.85,1.66,1.02] or s['laptopOwner']!='minh': raise ValueError('prop moved')
        for side in ['left','right']:
            error=math.dist(row['actualHands'][side],s['hands'][side]);max_error=max(error,max_error)
            if error>1e-6: raise ValueError('hand target unreachable at '+str(f))
        if 48<=f<=90:
            if math.dist(row['actualHands']['left'],[-1.12,1.79,.93])>1e-6: raise ValueError('keyboard contact')
    return {'status':'PASS','frames':len(rows),'max_hand_anchor_error':max_error,'owner':'minh','scope':'Numeric anchors; not visual contact or acting review'}

def sheet(files,path,columns=2):
    from PIL import Image,ImageDraw
    canvas=Image.new('RGB',(640*columns,388*math.ceil(len(files)/columns)),'#e7dfcd');d=ImageDraw.Draw(canvas)
    for i,(label,p) in enumerate(files):
        x,y=(i%columns)*640,(i//columns)*388
        with Image.open(p) as im: canvas.paste(im.convert('RGB').resize((640,360)),(x,y))
        d.text((x+8,y+368),label,fill='#303e48')
    if path.exists(): raise FileExistsError(path)
    canvas.save(path,quality=93)

def preview(tl,binding,inputs,out):
    from playwright.sync_api import sync_playwright
    dest=out/'preflight';dest.mkdir(parents=True,exist_ok=False)
    frozen=manifest(ROOT,inputs,binding);save_new(dest/'input-manifest.json',frozen)
    spec=importlib.util.spec_from_file_location('pc_capture',ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py')
    cap=importlib.util.module_from_spec(spec);spec.loader.exec_module(cap)
    port,_=cap.serve(str(ROOT),{'fp':None});errors=[];rows=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
        page=browser.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1);page.set_default_timeout(180000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
        url=f'http://127.0.0.1:{port}/{HERE.relative_to(ROOT)}/index.html?capture&size=1920x1080'
        page.goto(url);page.wait_for_function('window.__pilotCapture?.ready')
        for f in [0,48,104,105,130,190,239]:
            rows.append(page.evaluate('pilotDiagnostics',f));page.screenshot(path=str(dest/f'f{f:03}.png'))
        for mode in ['character','rear','environment']:
            page.goto(url+'&mode='+mode);page.wait_for_function('window.__pilotCapture?.ready');page.screenshot(path=str(dest/(mode+'.png')))
        browser.close()
    if errors: raise ValueError(errors)
    validate(rows);verify_inputs(ROOT,frozen,binding);save_new(dest/'browser-samples.json',rows)
    sheet([('p-s01 / f48',dest/'f048.png'),('p-s02 / f190',dest/'f190.png')],dest/'test-card.jpg')
    sheet([('Minh / front',dest/'character.png'),('Minh / rear',dest/'rear.png')],dest/'character-sheet.jpg')
    return {'status':'PASS','samples':len(rows),'scope':'preflight screenshots and numeric anchors'}

def framemd5(path):
    raw=run(['ffmpeg','-v','error','-xerror','-i',str(path),'-map','0:v:0','-fps_mode','passthrough','-f','framemd5','-']).decode()
    return [line.split(',')[-1].strip() for line in raw.splitlines() if line and not line.startswith('#')]

def verify(tl,binding,inputs,out,movie=None):
    seg=out/'segments';frozen=load(seg/'input-manifest.json');verify_inputs(ROOT,frozen,binding)
    if frozen['capture']['timeline']!=tl: raise ValueError('timeline stale')
    mh=sha(seg/'input-manifest.json');rs=load(seg/'segment-receipts.json')
    verify_segments(seg,tl['shots'],rs,mh,binding)
    br=load(seg/'browser-checks.json');verify_browser(br,mh,binding,list(range(240)));validate(br['anchors'])
    movie=movie or out/'preview.mp4'
    probe=json.loads(run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(movie)]))
    streams=probe['streams'];assert len(streams)==1 and streams[0]['codec_type']=='video','unexpected audio'
    v=streams[0];assert (v['width'],v['height'],v['r_frame_rate'],int(v['nb_frames']))==(1920,1080,'30/1',240)
    frames=json.loads(run(['ffprobe','-v','error','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time','-of','json',str(movie)]))['frames']
    assert len(frames)==240 and all(abs(float(x['best_effort_timestamp_time'])-i/30)<1e-5 for i,x in enumerate(frames))
    expected=[h for s in tl['shots'] for h in framemd5(seg/(s['id']+'.mp4'))]
    actual=framemd5(movie);assert len(actual)==240 and actual==expected,'concat changed decoded frame order'
    if abs(float(v['duration'])-8)>1e-5: raise ValueError('duration')
    return {'status':'PASS','binding':binding,'input_manifest_sha256':mh,'sha256':sha(movie),'bytes':movie.stat().st_size,
            'frames':240,'fps':30,'width':1920,'height':1080,'seconds':8,'audio':'NONE_BY_DESIGN',
            'full_decode':'PASS','all_pts':'PASS','all_decoded_frames_match_segments':'PASS','browser_contact':br['contact'],
            'pixel_seek_repeat':br['pixel_seek_repeat'],'audiovisual_review':'NOT_VERIFIED','G2':'NOT_VERIFIED'}

def finish(tl,binding,inputs,out):
    seg=out/'segments';frozen=load(seg/'input-manifest.json');verify_inputs(ROOT,frozen,binding)
    rs=load(seg/'segment-receipts.json');verify_segments(seg,tl['shots'],rs,sha(seg/'input-manifest.json'),binding)
    final=out/'preview.mp4';partial=out/'preview.partial.mp4'
    if final.exists() or partial.exists(): raise FileExistsError('reconcile existing preview')
    with (out/'segments.txt').open('x') as stream:
        for s in tl['shots']: stream.write(f"file 'segments/{s['id']}.mp4'\nduration {(s['end_frame']-s['start_frame'])/30:.12f}\n")
    run(['ffmpeg','-n','-v','error','-f','concat','-safe','0','-i',str(out/'segments.txt'),'-c','copy','-an','-video_track_timescale','15360','-movie_timescale','3000','-movflags','+faststart',str(partial)])
    report=verify(tl,binding,inputs,out,partial);publish_new(partial,final);save_new(out/'technical-qa.json',report)
    dest=out/'review';dest.mkdir();frames=tl['pose_frames']
    expr='+'.join(f'eq(n\\,{f})' for f in frames)
    run(['ffmpeg','-n','-v','error','-i',str(final),'-vf','select='+expr,'-fps_mode','passthrough',str(dest/'decoded-%03d.png')])
    for i,f in enumerate(frames,1): (dest/f'decoded-{i:03}.png').rename(dest/f'f{f:03}.png')
    for name,fs in [('contact-sheet',[30,170]),('cut-boundaries',[104,105]),('pose-sequence',[48,89,104,105,120,130,190,239])]:
        sheet([(f'f{f:03} | {f/30:.3f}s',dest/f'f{f:03}.png') for f in fs],dest/(name+'.jpg'))
    save_new(dest/'index.json',{'movie_sha256':sha(final),'frames':frames,'method':'decoded MP4 still samples; no playback claim'})
    return report

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('stage',choices=['preview','capture','finish','verify']);p.add_argument('--revision',default='r1');a=p.parse_args()
    start=time.monotonic();tl,binding,inputs,out=context(a.revision)
    if a.stage=='preview': report=preview(tl,binding,inputs,out)
    elif a.stage=='capture':
        capture(ROOT,str(HERE.relative_to(ROOT)/'index.html'),tl,out/'segments',binding,inputs,list(range(240)),'pilotDiagnostics',validate)
        report={'status':'PASS','frames':240}
    elif a.stage=='finish': report=finish(tl,binding,inputs,out)
    else: report=verify(tl,binding,inputs,out)
    report['elapsed_seconds']=time.monotonic()-start
    save_new(out/(a.stage+f'-run-{time.time_ns()}.json'),report)
    print('PASS',a.stage,round(report['elapsed_seconds'],3),'seconds',out,flush=True)

if __name__=='__main__':main()
