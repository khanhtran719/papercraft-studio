"""Pilot-local adapter to pinned Papercraft capture, bounded to five known segments."""
from pathlib import Path
import importlib.util,json,hashlib,time,datetime,subprocess,resource
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent;ROOT=P.parents[2];M=P/'media';M.mkdir(exist_ok=True)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def dump(p,x):p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
spec=importlib.util.spec_from_file_location('capture',ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py');cap=importlib.util.module_from_spec(spec);spec.loader.exec_module(cap)
tl=json.loads((P/'timeline.json').read_text())
inputs=[P/'assets.js',P/'motion.mjs',P/'scene.js',P/'index.html',P/'timeline.json',P/'render.py',P.parent/'source.txt',ROOT/'vendor/papercraft/skills/papercraft/scripts/capture.py',ROOT/'vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js']
inputs+=list((ROOT/'vendor/papercraft/skills/papercraft/assets/lib').glob('*.js'))+list((ROOT/'examples/cho-trong-tren-chuyen/source/vendor/three').glob('*.js'))
manifest=dict(scope='validation-retail/r-open',baseline='96fd716549a73a6997bf3a227e3d9be0c879cd59',seed=1807,fps=30,width=1920,height=1080,files={str(p.relative_to(ROOT)):sha(p) for p in sorted(inputs)},font_dependency='macOS browser sans-serif system font; portable font identity not frozen')
dump(P/'input-manifest.json',manifest);mh=sha(P/'input-manifest.json');receipts=[]
start=time.monotonic();upload={'fp':None};port,url=cap.serve(str(ROOT),upload)
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
 pg=browser.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1);pg.set_default_timeout(180000)
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto(f'http://127.0.0.1:{port}/films/validation-retail/pilot/index.html?capture&size=1920x1080');pg.wait_for_function('window.__pilotCapture?.ready')
 # Independent pixel and rendered-anchor checks, not only evaluator metadata.
 frames=sorted(set(tl['review_frames']+list(range(tl['action_frames']['pickup'],tl['action_frames']['settle']+1))+list(range(tl['shots'][4]['start_frame'],tl['total_frames'],6))))
 checks=[]
 for frame in frames:
  row=pg.evaluate('''f=>{const s=pilotSeek(f);const a=pilotAssets;const result={frame:f,owner:s.bagOwner};for(const [id,side] of [['an',-1],['customer',1]]){const c=a.characters[id];c.g.updateMatrixWorld(true);const h=c.arms[side].hand.getWorldPosition(new pilotHarness.THREE.Vector3());result[id+'Hand']=h.toArray();}result.bag=a.bag.position.toArray();return result}''',frame)
  checks.append(row)
 pg.evaluate('pilotSeek',tl['action_frames']['transfer']);first=pg.screenshot();pg.evaluate('pilotSeek',tl['total_frames']-1);pg.evaluate('pilotSeek',tl['action_frames']['transfer']);second=pg.screenshot()
 assert hashlib.sha256(first).hexdigest()==hashlib.sha256(second).hexdigest(),'Raster seek nondeterministic'
 dump(P/'browser-checks.json',dict(pixel_seek_repeat='PASS',pixel_sha256=hashlib.sha256(first).hexdigest(),anchors=checks,errors=errors,browser=browser.version))
 # Refresh final visual sheets from same asset revision.
 for mode,name in [('test','visual-test'),('characters','character-sheet'),('environment','environment')]:
  other=browser.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1)
  other.goto(f'http://127.0.0.1:{port}/films/validation-retail/pilot/index.html?capture&size=1920x1080&mode={mode}');other.wait_for_function('window.__papercraft?.ready');other.evaluate('__papercraft.restart();__papercraft.step(0)');other.screenshot(path=str(P/'previews'/f'{name}.png'));other.close()
 for s in tl['shots']:
  t0=time.monotonic();n=s['end_frame']-s['start_frame'];raw=M/(s['id']+'.h264');out=M/(s['id']+'.mp4')
  print('RENDER',s['id'],n,flush=True)
  result=cap.capture_webcodecs(pg,'__pilotCapture',1920,1080,n/30,30,[],s['start_frame']/30,None,str(raw),upload,url)
  assert result.get('ok'),result
  colour=cap.detect_colour(str(raw));assert colour and colour[2]<=10,colour
  assert cap.encode_mp4(str(raw),colour,30,n,str(out)),out
  probe=cap.probe_mp4(str(out));assert int(probe['video']['nb_frames'])==n
  receipt=dict(shot=s['id'],start_frame=s['start_frame'],end_frame=s['end_frame'],frames=n,input_manifest_sha256=mh,sha256=sha(out),bytes=out.stat().st_size,elapsed_seconds=time.monotonic()-t0,capture=result,colour=colour,status='PASS')
  receipts.append(receipt);dump(P/'segment-receipts.json',receipts)
  print('COMPLETE',s['id'],round(receipt['elapsed_seconds'],2),'seconds',flush=True)
 assert not errors,errors
 browser.close()
r=resource.getrusage(resource.RUSAGE_SELF);children=resource.getrusage(resource.RUSAGE_CHILDREN)
dump(P/'render-metrics.json',dict(elapsed_seconds=time.monotonic()-start,self_cpu_seconds=r.ru_utime+r.ru_stime,children_cpu_seconds=children.ru_utime+children.ru_stime,maxrss_self_bytes=r.ru_maxrss,maxrss_children_bytes=children.ru_maxrss,platform='macOS',note='ru_maxrss is high-water mark, not aggregate concurrent process RAM',segments=len(receipts)))
print('ALL SEGMENTS COMPLETE',flush=True)
