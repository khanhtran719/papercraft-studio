"""Bounded boards/pose preview through the existing pinned harness, never historical servers."""
from pathlib import Path
import importlib.util,json,hashlib,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
P=Path(__file__).resolve().parent;ROOT=P.parents[2];OUT=P/'previews';OUT.mkdir(exist_ok=True)
spec=importlib.util.spec_from_file_location('capture',ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py');cap=importlib.util.module_from_spec(spec);spec.loader.exec_module(cap)
tl=json.loads((P/'timeline.json').read_text());port,url=cap.serve(str(ROOT),{'fp':None});start=time.monotonic();images=[];errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
 pg=b.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1);pg.set_default_timeout(120000);pg.on('pageerror',lambda e:errors.append(str(e)))
 base=f'http://127.0.0.1:{port}/films/nguoi-viet-phan-tiep-theo/pilot/index.html?capture&size=1920x1080'
 for mode in ['test','characters','environment']:
  pg.goto(base+'&mode='+mode);pg.wait_for_function('window.__pilotCapture?.ready');pg.screenshot(path=str(OUT/(mode+'.jpg')),type='jpeg',quality=92)
 pg.goto(base);pg.wait_for_function('window.__pilotCapture?.ready')
 frames=sorted(set([(s['start_frame']+s['end_frame'])//2 for s in tl['shots']]+tl['pose_frames']+[tl['total_frames']-1]))
 for f in frames:
  pg.evaluate('pilotSeek',f);p=OUT/f'frame-{f:05}.jpg';pg.screenshot(path=str(p),type='jpeg',quality=92);images.append((f,p))
 b.close()
assert not errors,errors
sheet=Image.new('RGB',(1440,302*((len(images)+2)//3)),(35,43,45));draw=ImageDraw.Draw(sheet)
for i,(f,p) in enumerate(images):
 x=i%3*480;y=i//3*302;sheet.paste(Image.open(p).resize((480,270)),(x,y));draw.text((x+10,y+277),f'frame {f} / {f/30:.2f}s',fill='white')
sheet.save(OUT/'preview-sheet.jpg',quality=90)
(OUT/'preview-check.json').write_text(json.dumps({'errors':errors,'frames':frames,'seconds':time.monotonic()-start,'input_hashes':{n:hashlib.sha256((P/n).read_bytes()).hexdigest() for n in ['assets.js','motion.mjs','scene.js','timeline.json']},'full_av':'NOT_VERIFIED'},indent=2)+'\n')
print('PASS preview boards and',len(images),'pose frames')
