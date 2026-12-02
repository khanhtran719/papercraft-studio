"""Film-local still review using the pinned capture server, no external requests."""
import argparse,importlib.util,json,time
from pathlib import Path
from prepare import ROOT,HERE,FILM,load,save,sha

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--revision',default='lookdev-r1');ap.add_argument('--all-shots',action='store_true');args=ap.parse_args()
    out=FILM/'media/full-r1'/args.revision
    out.mkdir(exist_ok=False)
    spec=importlib.util.spec_from_file_location('capture',ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py')
    cap=importlib.util.module_from_spec(spec);spec.loader.exec_module(cap)
    port,_=cap.serve(str(ROOT),{'fp':None})
    from playwright.sync_api import sync_playwright
    from PIL import Image,ImageDraw,ImageFont
    tl=load(HERE/'timeline.json');started=time.monotonic();errors=[];rows=[];pictures=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
        pg=browser.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1);pg.set_default_timeout(60000)
        pg.on('pageerror',lambda e:errors.append(e.stack))
        pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
        base=f'http://127.0.0.1:{port}/'+str(HERE.relative_to(ROOT))+'/index.html?capture&size=1920x1080'
        for mode in ['characters','rear','film']:
            pg.goto(base+'&mode='+mode)
            try:pg.wait_for_function('window.__pilotCapture?.ready')
            except Exception:
                save(out/'failure.json',dict(mode=mode,errors=errors))
                raise
            if mode!='film':
                pg.evaluate('pilotSeek',0);pg.screenshot(path=str(out/(mode+'.png')));continue
            for s in tl['shots']:
                if not args.all_shots and s['id'] not in ['framing-s01','export-s01','lunch-s01','demo-s01','demo-s04','volunteer-s01','wrong-hour-s01','wrong-hour-s06','mentor-s03','play-together-s01','play-together-s02']:continue
                frame=(s['start_frame']+s['end_frame'])//2
                row=pg.evaluate('pilotDiagnostics',frame);rows.append(row)
                name=s['id']+'.jpg';pg.screenshot(path=str(out/name),quality=88);pictures.append((name,frame));print('STILL',name,flush=True)
            # Reverse seek equality is independent of shot order.
            frame=tl['sequences'][12]['start_frame']+42
            pg.evaluate('pilotSeek',frame);one=pg.screenshot()
            pg.evaluate('pilotSeek',tl['total_frames']-1);pg.evaluate('pilotSeek',frame);same=one==pg.screenshot()
        browser.close()
    for start in range(0,len(pictures),24):
        group=pictures[start:start+24];sheet=Image.new('RGB',(1600,250*((len(group)+3)//4)), '#26343c');draw=ImageDraw.Draw(sheet)
        for i,(name,frame) in enumerate(group):
            im=Image.open(out/name);im.thumbnail((400,225));x=(i%4)*400;y=(i//4)*250;sheet.paste(im,(x,y));draw.text((x+6,y+228),name+'  f'+str(frame),fill='#f0e1c4')
        sheet.save(out/f'contact-{start//24+1:02}.jpg',quality=92)
    save(out/'inspection.json',dict(revision=args.revision,errors=errors,rows=rows,images=pictures,reverse_seek_equal=same,
        elapsed_seconds=time.monotonic()-started,source_hashes={p.name:sha(p) for p in HERE.iterdir() if p.suffix in ['.js','.mjs','.json','.html']},
        review='still capture and diagnostic evidence; audiovisual/creative assessment separate'))
    if errors or not same:raise RuntimeError(str(errors)+' repeat='+str(same))
    print('LOOKDEV',out,flush=True)

if __name__=='__main__':main()
