import {createHarness} from '/vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js';
import {applyCamera} from '/runtime/camera/shot.mjs';
import {buildProbeAssets} from './assets.js';
import {evaluate} from './motion.mjs';
const tl=await (await fetch('./timeline.json')).json();
const profile=await (await fetch('./effective-profile.json')).json();
const H=createHarness({ground:'#BDAF96',stock:'#EFE5D0',autoOpen:false,roam:true,heroHeight:3.7,
 bounds:{x0:-20,x1:20,z0:-15,z1:20},view:{pitch:24,dist:20,target:[0,2,0],fov:34},
 light:{key:'#FFE1AE',keyIntensity:1.5,keyDir:[-1,1.3,.8],fill:'#BFD0D5',fillIntensity:.45,sky:'#D3DCCF',skyIntensity:.45,ground:'#8C978B',leak:'#677D88',shadowExtent:18,mapSize:2048,softness:.22,maxPenumbra:.5},
 lens:{exposure:1,tint:[1,1,1],contrast:1.05,saturation:.91,focusBand:.75,ramp:.45,maxBlur:2.5,depthWeight:.45,ao:.28,aoRadius:.55,aoBias:.035,hazeAmount:0,grain:.003,shadowTint:'#657982',edgeLine:.035,vignette:.12}});
H.camera.near=.1;H.camera.updateProjectionMatrix();H.productionProfile=profile.values;
const assets=buildProbeAssets(H),minh=assets.characters.minh;
const mode=new URLSearchParams(location.search).get('mode')||'film';let current=evaluate(0,tl);
function poseAt(frame){
 current=evaluate(frame,tl);minh.g.position.set(...current.minh);minh.g.rotation.y=current.pose.bodyYaw;minh.g.updateMatrixWorld(true);
 const p={...current.pose};for(const side of ['left','right']){
  const local=minh.g.worldToLocal(new H.THREE.Vector3(...current.hands[side]));local.z-=.06;p[side]=local.toArray();
 }minh.pose(p);assets.laptop.position.set(...current.laptop);H.scene.updateMatrixWorld(true);return current;
}
const staticCam={environment:{pos:[8,8,14],target:[0,2,-.5],fov:38},character:{pos:[-.8,2.4,9],target:[-.85,1.8,0],fov:30},rear:{pos:[-.8,2.4,-8],target:[-.85,1.8,0],fov:30}};
if(mode==='environment')minh.g.visible=false;
if(mode==='character'||mode==='rear'){assets.environment.visible=false;assets.laptop.visible=false;}
H.onStep(t=>poseAt(Math.round(t*30)));
H.setCameraController((t,dt,ctx)=>applyCamera(ctx,staticCam[mode]||current.camera));
poseAt(0);H.start();
function seek(frame){window.__papercraft.restart();window.__papercraft.step(frame/30,30/Math.max(1,frame));return current;}
seek(0);let captureFrame=-1;
window.pilotSeek=seek;
window.pilotDiagnostics=frame=>{
 const s=seek(frame);H.scene.updateMatrixWorld(true);
 const hands=Object.fromEntries([['left',-1],['right',1]].map(([key,side])=>[key,minh.arms[side].hand.getWorldPosition(new H.THREE.Vector3()).toArray()]));
 return {frame:s.frame,state:s,actualHands:hands,visibleCharacters:Object.values(assets.characters).filter(c=>c.g.visible).map(c=>c.id),
  screensVisible:Object.values(assets.screens).filter(o=>o.visible).length,screen:assets.screen.visible,propPosition:assets.laptop.getWorldPosition(new H.THREE.Vector3()).toArray()};
};
window.__pilotCapture={ready:true,hasHero:false,restart(){seek(0);captureFrame=-1;},step(seconds){captureFrame+=Math.round(seconds*30);seek(Math.max(0,captureFrame));return Math.max(0,captureFrame)/30;},snapshot(){return current;}};
