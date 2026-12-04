import {chromium} from '/Users/trankhanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const phase=process.argv[2],root=resolve('work'),prefix='/films/bon-phong-mot-can-nha/';
const report={phase,checks:[],errors:[],requests:[],encoded_image_bytes:0,screenshots:0};
const server=createServer(async(req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),p=resolve(root,'.'+pathname);
 if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return;}
 try{const b=await readFile(p);report.requests.push({path:pathname,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')});res.writeHead(200,{'Content-Type':({'.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.html':'text/html'})[extname(p)]||'text/plain'});res.end(b);}catch{res.writeHead(404);res.end('Not found');}
});
let browser;
try {
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin=`http://127.0.0.1:${server.address().port}`;
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
 const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
 await context.route('**/*',async route=>{
  const request=route.request(),u=new URL(request.url());
  if(u.origin!==origin||['image','media'].includes(request.resourceType())) {report.errors.push('Forbidden request '+request.url());return route.abort();}
  return route.continue();
 });
 const page=await context.newPage();
 page.on('pageerror',e=>report.errors.push(String(e)));
 page.on('console',msg=>{if(msg.type()==='error')report.errors.push(msg.text());});
 const response=await page.goto(origin+prefix+'design-r5/viewer.html',{waitUntil:'load'});
 report.httpStatus=response.status();
 assert.equal(response.status(),200,'Viewer must exist and serve HTTP 200 (RED: missing viewer)');
 await page.waitForFunction(()=>window.viewerState?.ready||window.viewerState?.error,{},{timeout:60000});
 assert.equal(await page.evaluate(()=>window.viewerState.error),null);
 const modes=['floorplan','greybox','cast','lookdev','production-kitchen','production-threshold'];
 for(const mode of modes){
  const m=await page.evaluate(mode=>window.render(mode),mode);
  assert.equal(m.mode,mode);assert.equal(m.finite,true);assert.equal(m.sceneRendered,true);
  assert.deepEqual(m.worldOrigins.guestroom,[29.7,5.61,1.2]);assert.deepEqual(m.worldOrigins.kitchen,[24,0,0]);
  assert.equal(m.surveyOnly,!mode.startsWith('production-'));
  assert.ok(Object.values(m.anchors).every(a=>a.hands.length===2&&a.feet.length===2));
  if(m.surveyOnly)assert.equal(m.camera.fitsBounds,true);
  report.checks.push({id:mode,status:'pass',metadata:m});
 }
 const expected=await page.evaluate(async prefix=>{
  // Oracle uses original integration configuration and a separate canonical production adapter.
  const source=await (await fetch(prefix+'pilot-r2/scene.js')).text();
  const opts=Function('return '+source.match(/const H=createHarness\((\{[^\n]+\})\);/)[1])();
  const {createHarness}=await import('papercraft/templates/popup-3d/harness.js');
  const {createProductionAdapter}=await import(prefix+'design-r1/adapters.mjs');
  const {applyCamera}=await import('/runtime/camera/shot.mjs');
  const [profile,timeline]=await Promise.all([fetch(prefix+'effective-profile.json').then(r=>r.json()),fetch(prefix+'pilot-r2/timeline.json').then(r=>r.json())]);
  const H=createHarness(opts);H.profileSourceHash=profile.layers.at(-1).provenance?.sha256||'005da22f402c0e24031256aac950f97ad4d647fa1bd60a25d8af9c7b4a5eb2e8';H.camera.near=.1;H.camera.updateProjectionMatrix();
  H.setFocus=()=>{};H.fitShadow=()=>{};const adapter=createProductionAdapter(H,profile,timeline);let current=adapter.applyFrame(0);
  H.setCameraController((t,dt,ctx)=>{adapter.applyFrame(current.frame);applyCamera(ctx,current.camera);});H.start();const hook=window.__papercraft;hook.step(0);
  const out={};
  for(const frame of [1000,1770]){
   current=adapter.applyFrame(frame);H.mixMood(current.evening?{key:'#FFCC91',ki:1.2,fill:'#A6B6CD',fi:.48,sky:'#9CAFC6',si:.25,post:{exposure:1.18,saturation:.9}}:'day');hook.step(0);H.scene.updateMatrixWorld(true);
   const lights=[];H.scene.traverse(o=>{if(o.isLight)lights.push({type:o.type,color:o.color.toArray(),intensity:o.intensity,position:o.getWorldPosition(new H.THREE.Vector3()).toArray(),groundColor:o.groundColor?.toArray()||null});});
   out[frame]={camera:{position:H.camera.position.toArray(),quaternion:H.camera.quaternion.toArray(),fov:H.camera.fov,near:H.camera.near,far:H.camera.far,target:current.camera.target},lights,actors:Object.fromEntries(Object.entries(adapter.assets.characters).map(([id,c])=>[id,{position:c.g.position.toArray(),quaternion:c.g.quaternion.toArray(),scale:c.g.scale.toArray(),visible:c.g.visible,hands:[c.anchor(-1),c.anchor(1)],feet:[c.footAnchor(0),c.footAnchor(1)]}]))};
  }
  H.renderer.dispose();return out;
 },prefix);
 for(const [mode,frame] of [['production-kitchen',1000],['production-threshold',1770]]){
  const m=await page.evaluate(mode=>window.render(mode),mode),o=expected[frame];
  assert.equal(m.frame,frame);assert.deepEqual(m.camera.production,o.camera);assert.deepEqual(m.lights,o.lights);assert.deepEqual(m.actors,o.actors);
  report.checks.push({id:'canonical-binding-'+frame,status:'pass',oracle:o});
 }
 const before=await page.evaluate(()=>window.render('production-threshold'));
 await page.evaluate(()=>window.render('cast'));
 const after=await page.evaluate(()=>window.render('production-threshold'));
 assert.deepEqual(after,before);report.checks.push({id:'repeat-after-survey',status:'pass'});
 const invalid=await page.evaluate(()=>{try{window.render('unknown');return {threw:false};}catch(e){return {threw:true,state:structuredClone(window.viewerState)};}});
 assert.equal(invalid.threw,true);assert.equal(invalid.state.ready,false);assert.ok(invalid.state.error);assert.equal(invalid.state.metadata,null);
 await page.evaluate(()=>window.render('floorplan'));assert.equal(await page.evaluate(()=>window.viewerState.ready),true);
 report.checks.push({id:'invalid-mode-recovery',status:'pass'});
 assert.deepEqual(report.errors,[]);report.status='pass';
 console.log('PASS six modes, canonical cameras/lights/actors, fixed origins, repeat, invalid recovery; no images');
}catch(e){report.status='fail';report.failure=String(e);console.log('FAIL '+String(e));process.exitCode=1;}
finally{if(browser)await browser.close();await new Promise(r=>server.close(r));report.cleanup={browser_closed:true,server_closed:true};await writeFile(`browser-${phase}.json`,JSON.stringify(report,null,2)+'\n');}
