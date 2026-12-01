import {createHarness} from '/vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js';
import {buildAssets} from './assets.js';
import {evaluate} from './motion.mjs';
const timeline=await (await fetch('./timeline.json')).json();
const H=createHarness({ground:'#77858A',stock:'#F3ECDE',autoOpen:false,roam:true,heroHeight:3.8,bounds:{x0:-40,x1:30,z0:-30,z1:40},view:{pitch:22,dist:29,target:[-1,2,0],fov:32},light:{key:'#FFE0AE',keyIntensity:2.8,keyDir:[-.8,1,.8],fill:'#B4C9D5',fillIntensity:.85,sky:'#D1D8DF',skyIntensity:.40,ground:'#687978',leak:'#775D49',shadowExtent:22,mapSize:2048,softness:.22,maxPenumbra:.6},lens:{exposure:.88,contrast:1.08,saturation:.9,focusBand:.55,ramp:.45,maxBlur:4,depthWeight:.5,ao:.4,aoRadius:.6,aoBias:.035,hazeAmount:0,grain:.006,shadowTint:'#3D4952',edgeLine:.06,vignette:.09}});
H.camera.near=.1;H.camera.updateProjectionMatrix();
const assets=buildAssets(H);
const mode=new URLSearchParams(location.search).get('mode')||'film';
const cams={film:{pos:[7,10,24],target:[-1.6,2,0]},characters:{pos:[0,5.5,21],target:[0,1.9,0]},test:{pos:[2,5.4,13],target:[0,1.7,0]},environment:{pos:[11,13,26],target:[-1,2,-.3]}};
for(const [i,c] of Object.values(assets.characters).entries()){c.g.position.set((i-1.5)*3,0,0);}
if(mode==='characters'||mode==='test'){
 assets.environment.visible=false;assets.door.visible=false;
 // Keep the same neutral material floor and character rig, isolate only non-test dressing.
 for(const ch of assets.root.children)if(!Object.values(assets.characters).some(c=>c.g===ch))ch.visible=false;
 const ground=assets.panel(H.scene,120,120,'#D3C4A9',0,0,60);ground.rotation.x=-Math.PI/2;
 if(mode==='test'){assets.characters.customer.g.visible=false;assets.characters.huyen.g.visible=false;assets.characters.clerk.g.visible=false;assets.characters.an.g.position.set(-1.2,0,0);assets.bag.visible=true;assets.bag.position.set(1,1.1,.0);assets.detergent.visible=true;assets.detergent.position.set(2,0,0);}
}
let current=null;
function poseAt(frame){
 current=evaluate(Math.min(timeline.total_frames-1,Math.max(0,frame)),timeline);
 for(const [id,c] of Object.entries(assets.characters)){
  c.g.position.set(...current[id]);c.g.updateMatrixWorld(true);
  const p={...current.poses[id]};
  for(const hand of ['left','right'])p[hand]=c.g.worldToLocal(new H.THREE.Vector3(...p[hand])).toArray();
  c.pose(p);
 }
 assets.bag.position.set(...current.bag);assets.detergent.position.set(...current.detergent);assets.phone.position.set(...current.phone);
 assets.phone.rotation.z=-.12;
 return current;
}
if(mode==='film')H.onStep(t=>poseAt(Math.round(t*30)));
if(mode==='environment'){for(const c of Object.values(assets.characters))c.g.visible=false;assets.bag.position.set(1,2.62,.35);assets.phone.visible=false;}
H.setCameraController((t,dt,ctx)=>{
 const c=mode==='film'?current.camera:(cams[mode]||cams.film);
 ctx.camera.position.set(...c.pos);ctx.target.set(...c.target);ctx.camera.fov=c.fov||32;ctx.camera.updateProjectionMatrix();ctx.camera.lookAt(ctx.target);ctx.setFocus(...c.target);ctx.fitShadow(ctx.lights,ctx.target);
});
if(mode==='film')poseAt(0);
H.start();window.__papercraft.restart();window.__papercraft.step(0);
window.pilotAssets=assets;window.pilotHarness=H;
// Local adapter corrects upstream capture's increment-before-capture to [start,end).
let captureFrame=-1;
window.__pilotCapture={ready:true,hasHero:false,restart(){window.__papercraft.restart();window.__papercraft.step(0);captureFrame=-1;},step(seconds,fps=30){captureFrame+=Math.round(seconds*30);window.__papercraft.restart();window.__papercraft.step(Math.max(0,captureFrame)/30,30/Math.max(1,captureFrame));return captureFrame/30;},snapshot(){return current;}};
window.pilotSeek=(frame)=>{window.__papercraft.restart();window.__papercraft.step(frame/30,30/Math.max(1,frame));return current};
