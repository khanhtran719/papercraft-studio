import {createHarness} from '/vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js';
import {buildAssets} from './assets.js';
import {evaluate} from './motion.mjs';
const timeline=await (await fetch('./timeline.json')).json();
const H=createHarness({ground:'#BDAF96',stock:'#EFE5D0',autoOpen:false,roam:true,heroHeight:3.7,bounds:{x0:-20,x1:20,z0:-15,z1:20},view:{pitch:24,dist:20,target:[0,2,0],fov:34},light:{key:'#FFE1AE',keyIntensity:1.5,keyDir:[-1,1.3,.8],fill:'#BFD0D5',fillIntensity:.45,sky:'#D3DCCF',skyIntensity:.45,ground:'#8C978B',leak:'#677D88',shadowExtent:18,mapSize:2048,softness:.22,maxPenumbra:.5},lens:{exposure:1,tint:[1,1,1],contrast:1.05,saturation:.91,focusBand:.60,ramp:.45,maxBlur:3.2,depthWeight:.45,ao:.28,aoRadius:.55,aoBias:.035,hazeAmount:0,grain:.003,shadowTint:'#657982',edgeLine:.035,vignette:.12}});
H.camera.near=.1;H.camera.updateProjectionMatrix();const assets=buildAssets(H);
const mode=new URLSearchParams(location.search).get('mode')||'film';
let current=null;
function poseAt(frame){
 current=evaluate(Math.min(timeline.total_frames-1,Math.max(0,frame)),timeline);
 for(const [id,c] of Object.entries(assets.characters)){
  c.g.position.set(...current[id]);c.g.rotation.y=current.poses[id].bodyYaw;c.g.updateMatrixWorld(true);
  const pose={...current.poses[id]};for(const h of ['left','right'])pose[h]=c.g.worldToLocal(new H.THREE.Vector3(...pose[h])).toArray();c.pose(pose);
 }
 assets.laptop.position.set(...current.laptop);assets.setScreen(current.screen);return current;
}
if(mode==='film')H.onStep(t=>poseAt(Math.round(t*30)));
if(mode==='characters'||mode==='test'){
 assets.environment.visible=false;assets.laptop.visible=mode==='test';
 for(const [i,c] of Object.values(assets.characters).entries()){c.g.position.set((i-.5)*3,0,0);c.pose({smile:0,concern:.2});}
 if(mode==='test')assets.laptop.position.set(0,0,1);
 const floor=assets.panel(H.scene,100,100,'#D3C9B1',0,0,50);floor.rotation.x=-Math.PI/2;
}
if(mode==='environment'){for(const c of Object.values(assets.characters))c.g.visible=false;assets.laptop.position.set(.65,1.66,1.02);}
const staticCam={characters:{pos:[0,4.5,14],target:[0,1.8,0],fov:31},test:{pos:[3,5.2,13],target:[0,1.6,.4],fov:33},environment:{pos:[10,10,19],target:[0,2,-.7],fov:35}};
H.setCameraController((t,dt,ctx)=>{const c=mode==='film'?current.camera:staticCam[mode];ctx.camera.position.set(...c.pos);ctx.target.set(...c.target);ctx.camera.fov=c.fov;ctx.camera.updateProjectionMatrix();ctx.camera.lookAt(ctx.target);ctx.setFocus(...c.target);ctx.fitShadow(ctx.lights,ctx.target);});
if(mode==='film')poseAt(0);H.start();window.__papercraft.restart();window.__papercraft.step(0);
window.pilotAssets=assets;window.pilotHarness=H;
let captureFrame=-1;
window.__pilotCapture={ready:true,hasHero:false,restart(){window.__papercraft.restart();window.__papercraft.step(0);captureFrame=-1;},step(seconds,fps=30){captureFrame+=Math.round(seconds*30);window.__papercraft.restart();window.__papercraft.step(Math.max(0,captureFrame)/30,30/Math.max(1,captureFrame));return captureFrame/30;},snapshot(){return current;}};
window.pilotSeek=frame=>{window.__papercraft.restart();window.__papercraft.step(frame/30,30/Math.max(1,frame));return current};
