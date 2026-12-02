#!/usr/bin/env python3
"""Compare original and additive runtime adapters in one pinned browser; import-safe."""
from pathlib import Path
import argparse,hashlib,importlib.util,json,time
ROOT=Path(__file__).resolve().parents[1]

def main():
 from playwright.sync_api import sync_playwright
 from PIL import Image,ImageChops,ImageDraw
 import io
 ap=argparse.ArgumentParser();ap.add_argument('--slug',choices=['validation-retail','nguoi-viet-phan-tiep-theo'],required=True);a=ap.parse_args()
 old=ROOT/'films'/a.slug/'pilot';new=old.parent/'runtime-pilot';out=new/'media/comparison'
 out.mkdir(parents=True,exist_ok=False)
 spec=importlib.util.spec_from_file_location('pinned_capture',ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py')
 cap=importlib.util.module_from_spec(spec);spec.loader.exec_module(cap)
 tl=json.loads((old/'timeline.json').read_text())
 frames=sorted(set([0,tl['total_frames']-1]+tl['pose_frames']+[f for s in tl['shots'][1:] for f in [s['start_frame']-1,s['start_frame']]]))
 inputs=list((ROOT/'runtime').rglob('*.mjs'))+[p for folder in [old,new] for p in folder.glob('*') if p.suffix in ['.js','.mjs','.html','.json']]
 hashes={str(p.relative_to(ROOT)):hashlib.sha256(p.read_bytes()).hexdigest() for p in inputs}
 start=time.monotonic();port,_=cap.serve(str(ROOT),{'fp':None});rows=[];errors=[];thumbs=[]
 with sync_playwright() as pw:
  b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
  pages=[b.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1) for _ in range(2)]
  for pg in pages:
   pg.set_default_timeout(120000);pg.on('pageerror',lambda e:errors.append(str(e)))
   pg.route('**/*',lambda route: route.continue_() if route.request.url.startswith('http://127.0.0.1:') else route.abort())
  for mode in ['characters','environment','test','film']:
   for pg,folder in zip(pages,['pilot','runtime-pilot']):
    pg.goto(f'http://127.0.0.1:{port}/films/{a.slug}/{folder}/index.html?capture&size=1920x1080&mode={mode}')
    pg.wait_for_function('window.__pilotCapture?.ready')
   for frame in frames if mode=='film' else [0]:
    pics=[]
    for pg in pages:
     if mode=='film':pg.evaluate('pilotSeek',frame)
     else:pg.evaluate('__papercraft.restart();__papercraft.step(0)')
     pics.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
    diff=ImageChops.difference(*pics);bbox=diff.getbbox()
    row={'mode':mode,'frame':frame,'pixel_equal':bbox is None,'difference_bbox':bbox}
    rows.append(row)
    pics[1].save(out/f'{mode}-{frame:05}.jpg',quality=90)
    if bbox:diff.save(out/f'diff-{mode}-{frame:05}.png')
    if mode!='film' or frame in [0,tl['total_frames']-1] or frame in tl['pose_frames'][:3]:thumbs.append((f'{mode} frame {frame}',pics[1].copy()))
    print(mode,frame,'EXACT' if bbox is None else 'DIFFERENT',flush=True)
   if mode=='film':
    frame=frames[len(frames)//2];pages[1].evaluate('pilotSeek',frame);first=pages[1].screenshot()
    pages[1].evaluate('pilotSeek',tl['total_frames']-1);pages[1].evaluate('pilotSeek',frame)
    repeat=first==pages[1].screenshot()
  version=b.version;b.close()
 sheet=Image.new('RGB',(1440,302*((len(thumbs)+2)//3)),(35,43,45));draw=ImageDraw.Draw(sheet)
 for i,(label,pic) in enumerate(thumbs):
  x=i%3*480;y=i//3*302;sheet.paste(pic.resize((480,270)),(x,y));draw.text((x+10,y+277),label,fill='white')
 sheet.save(out/'contact-sheet.jpg',quality=90)
 report={'status':'PASS' if not errors and repeat and all(r['pixel_equal'] for r in rows) else 'FAIL','slug':a.slug,
         'browser':version,'size':[1920,1080],'rows':rows,'seek_repeat_exact':repeat,'page_errors':errors,
         'elapsed_seconds':time.monotonic()-start,'input_hashes':hashes,
         'limitations':['Sampled raster equivalence, not complete video rendering','No full-speed audiovisual perception','No human acceptance']}
 (new/'comparison.json').write_text(json.dumps(report,indent=2)+'\n')
 print('RESULT',report['status'],report['elapsed_seconds'],flush=True)
 return int(report['status']!='PASS')
if __name__=='__main__':raise SystemExit(main())
