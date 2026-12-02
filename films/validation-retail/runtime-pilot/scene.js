import {applyCamera} from '/runtime/camera/shot.mjs';
import {createHarness} from '/vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js';
import {buildAssets} from './assets.js';
import {evaluate} from './motion.mjs';
const timeline=await (await fetch('../pilot/timeline.json')).json();
const effectiveProfile=await (await fetch('./effective-profile.json')).json();
const EVENING={key:'#B5CAE4',ki:.95,fill:'#8FA9C5',fi:.35,sky:'#6684A5',skyG:'#29394B',si:.25,leak:'#294159',lamp:5.2,post:{tint:[1,1,1],exposure:1.0,shadowTint:'#243954'}};
const H=createHarness({ground:'#465C71',stock:'#F3ECDE',autoOpen:false,roam:true,heroHeight:3.8,bounds:{x0:-40,x1:30,z0:-30,z1:40},view:{pitch:22,dist:29,target:[-1,2,0],fov:32},light:{key:'#B5CAE4',keyIntensity:.95,keyDir:[-.8,1,.8],fill:'#8FA9C5',fillIntensity:.35,sky:'#6684A5',skyIntensity:.25,ground:'#29394B',leak:'#294159',shadowExtent:22,mapSize:2048,softness:.22,maxPenumbra:.6},lens:{exposure:1.0,tint:[1,1,1],contrast:1.08,saturation:.9,focusBand:.55,ramp:.45,maxBlur:4,depthWeight:.5,ao:.3,aoRadius:.6,aoBias:.035,hazeAmount:0,grain:.004,shadowTint:'#243954',edgeLine:.035,vignette:.12}});
H.camera.near=.1;H.camera.updateProjectionMatrix();
H.productionProfile=effectiveProfile.values;const assets=buildAssets(H);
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
  c.g.position.set(...current[id]);c.g.rotation.y=current.poses[id].bodyYaw;c.g.updateMatrixWorld(true);
  const p={...current.poses[id]};
  for(const hand of ['left','right'])p[hand]=c.g.worldToLocal(new H.THREE.Vector3(...p[hand])).toArray();
  c.pose(p);
 }
 assets.bag.position.set(...current.bag);assets.detergent.position.set(...current.detergent);assets.phone.position.set(...current.phone);
 assets.phone.rotation.set(0,current.poses.an.bodyYaw,-.12);
 return current;
}
if(mode==='film')H.onStep(t=>poseAt(Math.round(t*30)));
if(mode==='environment'){for(const c of Object.values(assets.characters))c.g.visible=false;assets.bag.position.set(1,2.62,.35);assets.phone.visible=false;}
H.setCameraController((t,dt,ctx)=>{
 if(mode==='film'||mode==='environment')H.mixMood(EVENING);
 const c=mode==='film'?current.camera:(cams[mode]||cams.film);
 applyCamera(ctx,{...c,fov:c.fov||32});
});
if(mode==='film')poseAt(0);
H.start();window.__papercraft.restart();window.__papercraft.step(0);
window.pilotAssets=assets;window.pilotHarness=H;
// Local adapter corrects upstream capture's increment-before-capture to [start,end).
let captureFrame=-1;
window.__pilotCapture={ready:true,hasHero:false,restart(){window.__papercraft.restart();window.__papercraft.step(0);captureFrame=-1;},step(seconds,fps=30){captureFrame+=Math.round(seconds*30);window.__papercraft.restart();window.__papercraft.step(Math.max(0,captureFrame)/30,30/Math.max(1,captureFrame));return captureFrame/30;},snapshot(){return current;}};
window.pilotSeek=(frame)=>{window.__papercraft.restart();window.__papercraft.step(frame/30,30/Math.max(1,frame));return current};
