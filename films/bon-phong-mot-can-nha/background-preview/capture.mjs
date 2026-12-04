// Four static stills using the installed Node Playwright and pinned Papercraft server.
// Usage: node capture.mjs <new-attempt> <absolute-playwright-module>
import {spawn} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {dirname,resolve,relative,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {createInterface} from 'node:readline';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../..');
const [attempt,modulePath]=process.argv.slice(2);
if(!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(attempt||'')||!modulePath?.startsWith('/'))
  throw new Error('Supply a new attempt name and absolute path to installed Playwright; no packages are installed.');
const {chromium}=await import(pathToFileURL(modulePath));
const out=resolve(here,'../media/background-r4',attempt);
await mkdir(out); // Exclusive directory: preserve all previous and partial attempts.
const hash=b=>createHash('sha256').update(b).digest('hex');
const server=spawn('python3',['-u','-c',`import importlib.util,sys,threading
from pathlib import Path
root=Path(sys.argv[1]);spec=importlib.util.spec_from_file_location('cap',root/'vendor/papercraft/skills/papercraft/scripts/capture.py')
cap=importlib.util.module_from_spec(spec);spec.loader.exec_module(cap)
port,_=cap.serve(str(root),{'fp':None});print(port,flush=True);threading.Event().wait()`,root],{stdio:['ignore','pipe','inherit']});
let browser;
try{
  const port=await new Promise((res,rej)=>{
    const timer=setTimeout(()=>rej(new Error('Local server did not start in 10s')),10000);
    server.once('exit',code=>{clearTimeout(timer);rej(new Error('Server exit '+code));});
    createInterface({input:server.stdout}).once('line',line=>{clearTimeout(timer);res(Number(line));});
  });
  const origin=`http://127.0.0.1:${port}`,errors=[],requests=new Set(),frames=[];
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
  page.setDefaultTimeout(90000);
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',r=>{if(r.status()>=400)errors.push(`HTTP ${r.status()}: ${r.url()}`);});
  page.on('requestfinished',r=>requests.add(decodeURIComponent(new URL(r.url()).pathname).slice(1)));
  await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  await page.goto(`${origin}/${relative(root,here)}/index.html?capture&size=1920x1080`);
  await page.waitForFunction(()=>window.backgroundPreview?.ready);
  for(const name of ['overview','door','stairs','kitchen']){
    const row=await page.evaluate(name=>backgroundPreview.show(name),name);
    const file=join(out,name+'.png');await page.screenshot({path:file});
    frames.push({...row,file,sha256:hash(await readFile(file))});console.log('CAPTURE',name);
  }
  const geometry=await page.evaluate(()=>{
    const a=pilotAssets,T=pilotHarness.THREE;pilotHarness.scene.updateMatrixWorld(true);
    const names=['door-left-wall','door-right-wall','door-lintel','door-reveal-return','room-number',
      'april-2024-calendar','stair-head-landing','upper-floor','half-landing','north-pier','south-pier','door-jamb','door','lower-0','upper-10','room-left','service'];
    return Object.fromEntries(names.map(n=>{const o=a.root.getObjectByName(n),b=new T.Box3().setFromObject(o);
      return [n,{min:b.min.toArray(),max:b.max.toArray()}];}));
  });
  const enclosure=await page.evaluate(()=>{
    const T=pilotHarness.THREE,a=pilotAssets;pilotHarness.scene.updateMatrixWorld(true);
    const probes=[
      ['kitchen-right',[31,3,2],[1,0,0],'kitchen-right'],
      ['kitchen-back',[32,3,-2],[0,0,-1],'kitchen-back'],
      ['kitchen-front',[31,3,3],[0,0,1],'kitchen-front-partition'],
      ['kitchen-ceiling',[31,3,3],[0,1,0],'upper-floor'],
      ['ceiling-wall-joint',[31,5.4,2],[1,0,0],'vestibule-portal'],
      ['hall-return',[26.5,8,6],[1,0,0],'door-reveal-return'],
      ['hall-end',[24.6,8,5.8],[0,0,1],'hall-end-wall'],
      ['stairwell-west',[15,6,0],[-1,0,0],'stairwell-left-upper'],
      ['stairwell-back',[18,8,0],[0,0,-1],'stairwell-back-upper'],
      ['stairwell-front',[21,8,4.5],[0,0,1],'stairwell-front-upper'],
      ['room-right',[33,8,0],[1,0,0],'room-right'],
      ['room-back',[35.5,8,0],[0,0,-1],'room-back'],
      ['room-front',[35,8,3],[0,0,1],'room-front'],
      ['room-ceiling',[33,9,0],[0,1,0],'room-ceiling']
    ];
    return probes.map(([id,origin,direction,expected])=>{
      const ray=new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...direction),.02,30);
      const hit=ray.intersectObjects([a.architecture.roomShell,a.architecture.kitchenShell],true)[0];
      const ancestors=[];for(let o=hit?.object;o;o=o.parent)if(o.name)ancestors.push(o.name);
      return {id,origin,direction,expected,ancestors,distance:hit?.distance??null};
    });
  });
  const layoutChecks=await page.evaluate(()=>{
    const a=pilotAssets,T=pilotHarness.THREE;pilotHarness.scene.updateMatrixWorld(true);
    const bounds=o=>{const b=new T.Box3().setFromObject(o);return {min:b.min.toArray(),max:b.max.toArray()}};
    const service=new T.Box3().setFromObject(a.root.getObjectByName('service'));
    const doorSweep=[0,30,60,90].map(deg=>{a.door.rotation.y=deg*Math.PI/180;pilotHarness.scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(a.door);return {degrees:deg,bounds:bounds(a.door),overlapsService:b.intersectsBox(service)};});
    const surfaces=[['entry',[34.3,1,10],'family-floor'],['kitchen',[30.5,1,2.2],'ground-floor'],['stair-arrival',[22,1,2.2],'ground-floor'],['upper-hall',[23.7,6.6,4.2],'upper-floor'],['rear-connector',[16,1,-8],'rear-connector-floor'],['rear-hall',[24.1,1,-11.4],'rear-hall-east'],['garden-step',[15.9,1,-12.8],'garden-room-step-2']].map(([id,p,expected])=>{
      const hit=new T.Raycaster(new T.Vector3(...p),new T.Vector3(0,-1,0),0,4).intersectObjects([a.architecture.roomShell,a.architecture.kitchenShell],true)[0];
      const ancestors=[];for(let o=hit?.object;o;o=o.parent)if(o.name)ancestors.push(o.name);return {id,expected,ancestors,height:hit?.point.y??null};
    });
    const windows=[['kitchen',[26.65,2.45,-3.9]],['room',[31.5,8.1,-2.9]]].map(([id,p])=>{
      const hit=new T.Raycaster(new T.Vector3(...p),new T.Vector3(0,0,-1),0,2).intersectObjects([a.architecture.roomShell,a.architecture.kitchenShell],true)[0];return {id,clearThroughAperture:!hit,distance:hit?.distance??null};
    });
    return {doorSweep,service:bounds(a.root.getObjectByName('service')),surfaces,windows,obsoleteHallGuardPresent:!!a.root.getObjectByName('hall-guard'),housePlan:a.architecture.housePlan};
  });
  // One auxiliary static angle checks the inward swing; four main delivery views remain unchanged.
  await page.evaluate(()=>{backgroundPreview.show('door');pilotAssets.door.rotation.y=pilotAssets.architecture.doorOpenAngle;window.__papercraft.step(0);});
  const openFile=join(out,'door-open-check.png');await page.screenshot({path:openFile});
  const auxiliaryFrames=[{view:'door-open-check',file:openFile,sha256:hash(await readFile(openFile))}];
  const inputs={};
  requests.add(relative(root,fileURLToPath(import.meta.url)));
  requests.add('vendor/papercraft/skills/papercraft/scripts/capture.py');
  for(const p of [...requests].sort())try{inputs[p]=hash(await readFile(join(root,p)));}catch(e){if(e.code!=='ENOENT')throw e;}
  await writeFile(join(out,'capture-receipt.json'),JSON.stringify({revision:'background-r4',scope:'static-background-only',
    resolution:[1920,1080],browser:browser.version(),errors,frames,auxiliaryFrames,inputs,geometry,enclosure,layoutChecks,
    review_type:'self-review',production_gates:'UNCHANGED / NOT_RUN'},null,2)+'\n');
  if(errors.length)throw new Error(JSON.stringify(errors));
  console.log('PASS four static runtime screenshots; no browser/HTTP errors');
}finally{if(browser)await browser.close();server.kill();}
