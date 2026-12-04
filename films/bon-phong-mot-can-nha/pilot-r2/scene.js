import {createHarness} from 'papercraft/templates/popup-3d/harness.js';
import {applyCamera} from '/runtime/camera/shot.mjs';
import {buildAssets} from '../pilot/assets.js';
import {evaluate} from './motion.mjs';
const tl=await (await fetch('./timeline.json')).json(),profile=await (await fetch('../effective-profile.json')).json();
const H=createHarness({ground:'#B6A087',stock:'#E6DCC7',autoOpen:false,roam:true,bounds:{x0:-15,x1:40,z0:-15,z1:18},view:{pitch:18,dist:18,target:[0,2,0],fov:37},light:{key:'#FFE4BD',keyIntensity:1.45,keyDir:[-1,1.3,.7],fill:'#C8D1C6',fillIntensity:.56,sky:'#D6D8C8',skyIntensity:.4,ground:'#9B9882',leak:'#768577',shadowExtent:18,mapSize:2048,softness:.22,maxPenumbra:.4},lens:{exposure:1.15,tint:[1,1,1],contrast:1.02,saturation:.91,focusBand:.75,ramp:.5,maxBlur:2.0,depthWeight:.35,ao:.24,aoRadius:.4,aoBias:.035,hazeAmount:0,grain:.002,shadowTint:'#748075',edgeLine:.025,vignette:.1}});
H.profileSourceHash=profile.layers.at(-1).provenance?.sha256||'005da22f402c0e24031256aac950f97ad4d647fa1bd60a25d8af9c7b4a5eb2e8';
H.camera.near=.1;H.camera.updateProjectionMatrix();const a=buildAssets(H,profile.values);let current,lightingReady=false;
const mode=new URLSearchParams(location.search).get('mode')||'film';
function poseAt(f){
 current=evaluate(f,tl);
 for(const [id,c] of Object.entries(a.characters)){
  const v=current.characters[id];c.g.position.set(...v.position);c.g.rotation.y=v.yaw;c.g.visible=v.visible;c.g.updateMatrixWorld(true);
  const pose={...v.pose};for(const [side,target] of Object.entries(v.worldHands))pose[side]=c.g.worldToLocal(new H.THREE.Vector3(...target)).toArray();if(v.worldFeet)pose.feet=v.worldFeet.map(p=>c.g.worldToLocal(new H.THREE.Vector3(...p)).toArray());c.pose(pose);
 }
 a.desk.position.set(...current.desk);a.solid.position.set(...current.solid);a.wicker.position.set(...current.wicker);a.door.rotation.y=-current.door;a.cup.position.set(...current.cup);a.phone.visible=!!current.phone;if(current.phone)a.phone.position.set(...current.phone);
 if(lightingReady)H.mixMood(current.evening?{key:'#FFCC91',ki:1.2,fill:'#A6B6CD',fi:.48,sky:'#9CAFC6',si:.25,post:{exposure:1.18,saturation:.9}}:'day');
 return current;
}
if(mode==='film')H.onStep(t=>poseAt(Math.round(t*30)));
const staticCam={characters:{pos:[0,3.5,13],target:[0,1.8,0],fov:38},rear:{pos:[0,3.5,-13],target:[0,1.8,0],fov:38},environment:{pos:[8,6.2,13.5],target:[0,1.8,-.7],fov:39},kitchen:{pos:[30,6.2,13],target:[24,1.8,0],fov:40},test:{pos:[3,3.5,9],target:[0,1.8,0],fov:38}};
if(['characters','rear','test'].includes(mode)){a.room.visible=a.kitchen.visible=false;a.cup.visible=a.phone.visible=false;let i=0;for(const c of Object.values(a.characters)){c.g.position.set((i++-2)*1.7,0,0);c.g.rotation.y=0;c.pose({});}a.panel(H.scene,100,100,'#D2C5AE',0,0,50).rotation.x=-Math.PI/2;}
else if(mode!=='film'){for(const c of Object.values(a.characters))c.g.visible=false;a.cup.visible=a.phone.visible=false;a.solid.position.set(1.6,0,-.65);a.wicker.position.set(3.7,0,-1.5);a.door.rotation.y=-1.15;}
H.setCameraController((t,dt,ctx)=>applyCamera(ctx,mode==='film'?current.camera:staticCam[mode]));
if(mode==='film')poseAt(0);H.start();lightingReady=true;window.__papercraft.restart();window.__papercraft.step(0);
window.pilotAssets=a;window.pilotHarness=H;
window.pilotSeek=f=>{window.__papercraft.restart();window.__papercraft.step(f/30,30/Math.max(1,f));return current;};
window.pilotDiagnostics=s=>{H.scene.updateMatrixWorld(true);return {frame:s.frame,all_finite:Object.values(s.characters).every(x=>x.position.every(Number.isFinite)),contacts:s.contacts.map(x=>{const actual=a.characters[x.actor].anchor(x.side==='left'?-1:1),propAnchor=a.contactAnchors[x.label]();return {...x,actual,propAnchor,distance:Math.hypot(...actual.map((v,i)=>v-propAnchor[i])),target_error:Math.hypot(...x.target.map((v,i)=>v-propAnchor[i]))};}),feet:Object.entries(s.characters).flatMap(([id,c])=>(c.worldFeet||[]).map((goal,i)=>{const actual=a.characters[id].footAnchor(i);return {actor:id,foot:i,goal,actual,distance:Math.hypot(...actual.map((v,j)=>v-goal[j]))};}))};};
let captureFrame=-1;window.__pilotCapture={ready:true,hasHero:false,restart(){window.__papercraft.restart();window.__papercraft.step(0);captureFrame=-1;},step(seconds){captureFrame+=Math.round(seconds*30);window.pilotSeek(Math.max(0,captureFrame));return captureFrame/30;},snapshot(){return current;}};
