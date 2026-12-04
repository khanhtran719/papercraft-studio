import {createHarness} from '/vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js';
import {applyCamera} from '/runtime/camera/shot.mjs';
import {buildAssets} from './assets.js';
import {FPS,PROFILE_HASH,TRIALS,evaluate} from './motion.mjs';
const profile=await (await fetch('./effective-profile.json')).json();if(profile.sha256!==PROFILE_HASH)throw new Error('stale profile');
const trial=new URLSearchParams(location.search).get('trial')||'full',scope=TRIALS[trial];if(!scope)throw new Error('unknown trial');
const H=createHarness({ground:'#DDE1BF',stock:'#FFF4DF',autoOpen:false,roam:true,heroHeight:2.6,bounds:{x0:-14,x1:14,z0:-12,z1:14},view:{pitch:26,dist:13,target:[0,1,0],fov:33},light:{key:'#FFF0D6',keyIntensity:1.45,keyDir:[-1.3,1.8,1.1],fill:'#D8E6DE',fillIntensity:.55,sky:'#E4E9D3',skyIntensity:.6,ground:'#DDE1BF',shadowExtent:14,mapSize:2048,softness:.3,maxPenumbra:.5},lens:{exposure:1.04,tint:[1,1,1],contrast:1.02,saturation:1,focusBand:.80,ramp:.6,maxBlur:1.2,depthWeight:.5,ao:.2,aoRadius:.35,aoBias:.03,hazeAmount:0,grain:.002,shadowTint:'#7C9380',edgeLine:.008,vignette:.035}});
const a=buildAssets(H),T=a.THREE,v=p=>new T.Vector3(...p),wp=o=>o.getWorldPosition(new T.Vector3()).toArray();
let current=evaluate(scope.start_frame),local=0;
function pose(frame){
 current=evaluate(frame);const s=current;a.em.pose(s.em);a.kit.pose(s.kit);
 for(const name of ['snow','towel','cone']){a[name].position.set(...s[name].position);a[name].userData.owner=s[name].owner;}
 a.snowCap.scale.set(.35+.65*s.snow.amount,s.snow.amount,.35+.65*s.snow.amount);
 const origin=v(s.tray.bottom),up=v(s.tray.top).sub(origin),length=up.length();up.normalize();const right=new T.Vector3(-up.z,0,up.x).normalize(),normal=right.clone().cross(up).normalize();
 a.tray.position.copy(origin);a.tray.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,normal));a.tray.scale.set(1,length,1);
 // Wet line grows from the upper end, only as the remnant passes.
 a.wet.scale.y=Math.max(.0001,s.wetLine);a.wet.position.y=1-s.wetLine;a.wet.visible=s.wetLine>0;
 H.scene.updateMatrixWorld(true);return s;
}
H.onStep(t=>pose(Math.round(t*FPS)));H.setCameraController((t,dt,ctx)=>applyCamera(ctx,current.camera));H.start();
function seek(frame){if(!Number.isFinite(frame))throw new TypeError('finite frame required');local=Math.round(Math.max(0,Math.min(scope.total_frames-1,frame)));const f=scope.start_frame+local;window.__papercraft.restart();window.__papercraft.step(f/FPS,FPS/Math.max(1,f));return current;}
function diagnostics(frame){
 const s=seek(frame),hands={},feet={},props={};
 for(const name of ['em','kit']){hands[name]={left:wp(a[name].arms[-1].hand),right:wp(a[name].arms[1].hand)};feet[name]=a[name].feet.map(wp);}
 for(const name of ['snow','towel','cone'])props[name]={position:wp(a[name]),owner:a[name].userData.owner};
 let finite=true,meshes=0;const ids=[];H.scene.traverse(o=>{finite&&=o.matrixWorld.elements.every(Number.isFinite);if(o.isMesh)meshes++;if(o.userData.instanceId)ids.push(o.userData.instanceId);});
 return {frame:local,absolute_frame:s.frame,state:s,actualHands:hands,footBottoms:feet,props,finite_transforms:finite,mesh_count:meshes,registry_ids:ids,snow_instances:ids.filter(x=>x==='snow-remnant').length,cone_instances:ids.filter(x=>x==='pine-cone').length,profile_hash:PROFILE_HASH,render_size:[H.renderer.domElement.width,H.renderer.domElement.height],evidence_scope:'NUMERIC_MESH_NOT_AV'};
}
seek(0);let captureFrame=-1;window.pilotSeek=seek;window.pilotDiagnostics=diagnostics;
window.__pilotCapture={ready:true,hasHero:false,fps:FPS,total_frames:scope.total_frames,absolute_start_frame:scope.start_frame,restart(){seek(0);captureFrame=-1;},step(seconds){if(!Number.isFinite(seconds)||seconds<0)throw new TypeError('finite nonnegative seconds');captureFrame+=Math.round(seconds*FPS);seek(Math.max(0,captureFrame));return local/FPS;},snapshot(){return current;}};
