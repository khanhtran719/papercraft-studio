"""Local visual evidence for FLAGSHIP-015 pilot r1; never claims audiovisual perception."""
from pathlib import Path
import argparse
import importlib.util
import json
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
from runtime.capture.session import save_new
from runtime.capture.receipts import sha

HERE = Path(__file__).resolve().parent
WORK = HERE.parent / 'media/pilot-r1'


def sheet(files, path, columns=4):
    from PIL import Image, ImageDraw
    width, height = 480, 294
    canvas = Image.new('RGB', (width*columns, height*((len(files)+columns-1)//columns)), '#e7dfcd')
    draw = ImageDraw.Draw(canvas)
    for i, (label, file) in enumerate(files):
        x, y = (i % columns)*width, (i//columns)*height
        with Image.open(file) as img:
            canvas.paste(img.convert('RGB').resize((480,270)), (x,y))
        draw.text((x+10,y+276),label,fill='#303e48')
    if path.exists(): raise FileExistsError(path)
    canvas.save(path, quality=94)


def selected(t):
    # Narrative point inside each shot, not just the first/last camera position.
    mids = [(s['start_frame']+s['end_frame'])//2 for s in t['shots']]
    cuts = [f for s in t['shots'][1:] for f in (s['start_frame']-1, s['start_frame'])]
    return mids, cuts, t['pose_frames']


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('mode',choices=['preview','encoded'])
    p.add_argument('--output',default=None)
    args=p.parse_args();start=time.monotonic()
    tl=json.loads((HERE/'timeline.json').read_text())
    mids,cuts,poses=selected(tl)
    out=WORK/(args.output or ('preflight-r4' if args.mode=='preview' else 'review'))
    out.mkdir(exist_ok=False)
    frames=sorted(set(mids+cuts+poses+[0,tl['total_frames']-1]))
    if args.mode=='preview':
        from playwright.sync_api import sync_playwright
        spec=importlib.util.spec_from_file_location('pc_capture',ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py')
        cap=importlib.util.module_from_spec(spec);spec.loader.exec_module(cap)
        port,_=cap.serve(str(ROOT),{'fp':None})
        errors=[];state=[]
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
            page=browser.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1)
            page.set_default_timeout(180000)
            page.on('pageerror',lambda err:(errors.append(str(err)),print('BROWSER_ERROR',str(err),flush=True)))
            page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
            url=f'http://127.0.0.1:{port}/{HERE.relative_to(ROOT)}/index.html?capture&size=1920x1080'
            page.goto(url);page.wait_for_function('window.__pilotCapture?.ready')
            for f in frames:
                state.append(page.evaluate('pilotSeek',f))
                page.screenshot(path=str(out/f'f{f:05}.png'))
            for mode in ['test','characters','rear','environment','kitchen']:
                page.goto(url+'&mode='+mode);page.wait_for_function('window.__pilotCapture?.ready')
                page.screenshot(path=str(out/(mode+'.png')))
            browser.close()
        if errors: raise ValueError(errors)
        save_new(out/'states.json',state)
        save_new(out/'camera-timeline.json',[{'shot':s['id'],'start_frame':s['start_frame'],'end_frame':s['end_frame'],
                   'entry':next(r['camera'] for r in state if r['frame']==s['start_frame']),
                   'exit':next(r['camera'] for r in state if r['frame']==s['end_frame']-1)} for s in tl['shots']])
    else:
        movie=WORK/'segments/pilot.mp4'
        expression='+'.join(f'eq(n\\,{f})' for f in frames)
        subprocess.run(['ffmpeg','-n','-v','error','-i',str(movie),'-vf','select='+expression,
                        '-fps_mode','passthrough',str(out/'decoded-%03d.png')],check=True)
        for i,f in enumerate(frames,1):
            (out/f'decoded-{i:03}.png').rename(out/f'f{f:05}.png')
    for name, items, columns in [('contact-sheet',mids,4),('cut-boundaries',cuts,2),('pose-sequence',poses,4)]:
        sheet([(f'f{f:05} | {f/30:.3f}s',out/f'f{f:05}.png') for f in items],out/(name+'.jpg'),columns)
    save_new(out/'index.json',dict(kind=args.mode,frames=frames,timeline_sha256=sha(HERE/'timeline.json'),
             movie_sha256=sha(WORK/'segments/pilot.mp4') if args.mode=='encoded' else None,
             elapsed_seconds=time.monotonic()-start,limitations=['Still-frame evidence only; no full-speed viewing or listening']))
    print('PASS',args.mode,len(frames),'visual samples',out,flush=True)


if __name__=='__main__':main()
