"""Two bounded title/transition demo edits using current shared capture. Offline."""
import argparse,copy,importlib.util,json,math,subprocess,sys,wave
from pathlib import Path
HERE=Path(__file__).resolve().parent
EDIT=HERE.parent;FILM=EDIT.parent;ROOT=FILM.parents[1];OLD=FILM/'full-film'
sys.path.insert(0,str(ROOT))
from runtime.capture.driver import capture
from runtime.capture.receipts import sha,manifest,verify_inputs,verify_segments
from runtime.capture.session import save_new,publish_new
from runtime.capture.finish import concat_text
from runtime.audio.production import subtitles
from runtime.validation.media import verify_media
load=lambda p:json.loads(Path(p).read_text())
OUT=FILM/'media/edit-r2/demo-r1'
BINDING=dict(film_id='FLAGSHIP-014',scope='r2-two-treatment-demos',revision='demo-r1',source_sha256=sha(FILM/'source.txt'),profile_sha256=load(OLD/'effective-profile.json')['sha256'])

def run(argv):
 return subprocess.run([str(x) for x in argv],check=True,capture_output=True).stdout

def timeline():
 edit=load(EDIT/'edit-plan.json');rows=[];cursor=0
 for begin,end in [(0,413),(4547,5339)]:
  for s in edit['shots']:
   lo=max(begin,s['start_frame']);hi=min(end,s['end_frame'])
   if lo>=hi:continue
   rows.append(dict(id=s['id'],start_frame=cursor,end_frame=cursor+hi-lo,edit_start_frame=lo,edit_end_frame=hi));cursor+=hi-lo
 return dict(fps=30,width=1920,height=1080,total_frames=cursor,shots=rows,cues=[])

def frames(tl):
 values={0,60,120,179,180,240,282,283,412,tl['total_frames']-1}
 for s in tl['shots']:values.update([s['start_frame'],(s['start_frame']+s['end_frame'])//2,s['end_frame']-1])
 return sorted(values)

def inputs():
 files=[FILM/'source.txt',HERE/'capture-timeline.json',HERE/'index.html',HERE/'production.py']
 for folder in [EDIT,OLD,FILM/'runtime-pilot',ROOT/'runtime',ROOT/'vendor/papercraft/skills/papercraft/assets',ROOT/'examples/cho-trong-tren-chuyen/source/vendor/three']:
  files.extend(p for p in folder.rglob('*') if p.suffix in {'.js','.mjs','.json','.py','.html'} and '__pycache__' not in p.parts and 'media' not in p.relative_to(folder).parts and p.name not in {'evidence.json','results.json','post.py'})
 files.append(ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py')
 return sorted(set(files))

def contacts(rows):
 maximum=0
 for r in rows:
  s=r['state']
  for ch in r['visible']:
   for side in ['left','right']:
    error=math.dist(r['actualHands'][ch][side],s['poses'][ch][side]);maximum=max(maximum,error)
    if not math.isfinite(error) or error>.02:raise ValueError(f'unreachable hand {r["frame"]} {ch} {side}: {error}')
  if math.dist(r['propPosition'],s['laptop'])>1e-6:raise ValueError('laptop position')
 return dict(status='PASS',samples=len(rows),max_hand_error=maximum,scope='actual rig anchors and laptop placement')

def prepare():
 tl=timeline();save_new(HERE/'capture-timeline.json',tl)
 html=(EDIT/'index.html').read_text().replace('<meta charset=',f'<base href="/{EDIT.relative_to(ROOT)}/"><meta charset=')
 html=html.replace('<script type="module"', '<script>window.EDIT_CLEAN_PLATE=true;window.EDIT_CAPTURE_SCOPE="./demos/capture-timeline.json";</script><script type="module"')
 with (HERE/'index.html').open('x') as f:f.write(html)
 OUT.mkdir(parents=True,exist_ok=False)
 save_new(OUT/'scope.json',tl)
 print('PREPARED',tl['total_frames'],'frames',len(tl['shots']),'shots',flush=True)

def preflight():
 from playwright.sync_api import sync_playwright
 spec=importlib.util.spec_from_file_location('upstream',ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py');cap=importlib.util.module_from_spec(spec);spec.loader.exec_module(cap)
 port,_=cap.serve(str(ROOT),{'fp':None});dest=OUT/'preflight';dest.mkdir(exist_ok=False)
 errors=[]
 with sync_playwright() as pw:
  browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
  page=browser.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1);page.set_default_timeout(180000)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
  page.goto(f'http://127.0.0.1:{port}/{HERE.relative_to(ROOT)}/index.html?capture&size=1920x1080');page.wait_for_function('window.__pilotCapture?.ready')
  rows=[]
  for f in frames(timeline()):rows.append(page.evaluate('pilotDiagnostics',f))
  result=contacts(rows)
  for f in [0,90,180,282,283,413,549,658,700,743,1000,1204]:
   page.evaluate('pilotSeek',f);page.screenshot(path=str(dest/f'f{f:04}.png'))
  browser.close()
 if errors:raise ValueError(errors)
 save_new(dest/'diagnostics.json',dict(binding=BINDING,contact=result,errors=errors,rows=rows))
 print('PREFLIGHT PASS',result,flush=True)

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('stage',choices=['prepare','preflight','capture','finish']);a=p.parse_args()
 if a.stage=='prepare':prepare()
 elif a.stage=='preflight':preflight()
 elif a.stage=='capture':capture(ROOT,str((HERE/'index.html').relative_to(ROOT)),timeline(),OUT/'segments',BINDING,inputs(),frames(timeline()),'pilotDiagnostics',contacts)
 else:
  from post import finish
  finish()
