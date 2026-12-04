import {createHarness} from '/vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js';
import {applyCamera} from '/runtime/camera/shot.mjs';
import {buildAssets} from './assets.js';
import {FPS,PROFILE_HASH,TRIALS,evaluate} from './motion.mjs';
const profile=await(await fetch('./effective-profile.json')).json();if(profile.sha256!==PROFILE_HASH)throw new Error('stale profile');
const trial=new URLSearchParams(location.search).get('trial')||'full',scope=TRIALS[trial];if(!scope)throw new Error('unknown trial');
const H=createHarness({ground:'#E6CBA6',stock:'#FFF4DF',autoOpen:false,roam:true,heroHeight:2.6,bounds:{x0:-14,x1:14,z0:-12,z1:14},view:{pitch:38,dist:13,target:[0,.5,0],fov:35},light:{key:'#FFF0D6',keyIntensity:1.45,keyDir:[-1.3,1.8,1.1],fill:'#D8E6DE',fillIntensity:.55,sky:'#E4E9D3',skyIntensity:.6,ground:'#E6CBA6',shadowExtent:14,mapSize:2048,softness:.3,maxPenumbra:.5},lens:{exposure:1.04,tint:[1,1,1],contrast:1.02,saturation:1,focusBand:.88,ramp:.6,maxBlur:1.0,depthWeight:.4,ao:.18,aoRadius:.35,aoBias:.03,hazeAmount:0,grain:.002,shadowTint:'#829B94',edgeLine:.006,vignette:.025}});
const a=buildAssets(H),T=a.THREE,vec=p=>new T.Vector3(...p),wp=o=>o.getWorldPosition(new T.Vector3()).toArray();
let current=evaluate(scope.start_frame),local=0;
function pose(frame){
 const s=current=evaluate(frame);a.etta.pose(s.etta);
 a.ribbon.position.set(...s.ribbon.end);a.ribbon.rotation.y=-Math.PI/2;
 a.scarfSegments.forEach((g,i)=>{const p=vec(s.scarfPoints[i]),q=vec(s.scarfPoints[i+1]),delta=q.clone().sub(p);g.position.copy(p);g.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),delta.clone().normalize());g.scale.z=delta.length();});
 a.whale.position.set(...s.whale.position);a.whale.rotation.y=s.whale.yaw;a.tail.rotation.z=s.whale.tailAngle;a.fin.rotation.z=s.whale.finAngle;
 a.whale.updateMatrixWorld(true);
 for(const piece of a.slices){
  const point=a.whale.localToWorld(new T.Vector3(piece.x,0,0));
  const painted=(s.whale.surface==='crossing'||s.whale.surface==='ocean')&&point.x>=s.route.paintEdge;
  const colour=s.whale.surface==='ocean'?'#34647D':painted?'#439AAC':'#426D91';
  piece.node.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.color)m.color.set(colour);});
  piece.node.userData.surface=painted?'paint':'wool';
 }
 a.waves.forEach((w,i)=>w.shape.rotation.x=-Math.PI/2+s.ocean.waveAngles[i]);
 a.shipCard.rotation.x=-Math.PI/2+s.ocean.alive*.8;a.ship.rotation.z=s.ocean.shipAngle;
 a.wet.forEach((w,i)=>w.visible=i<s.wetCount);
 H.scene.updateMatrixWorld(true);return s;
}
H.onStep(t=>pose(Math.round(t*FPS)));H.setCameraController((t,dt,ctx)=>applyCamera(ctx,current.camera));H.start();
function seek(frame){if(!Number.isFinite(frame))throw new TypeError('finite frame');local=Math.round(Math.max(0,Math.min(scope.total_frames-1,frame)));const f=local+scope.start_frame;window.__papercraft.restart();window.__papercraft.step(f/FPS,FPS/Math.max(1,f));return current;}
function diagnostics(frame){
 const s=seek(frame);let finite=true;const ids=[];H.scene.traverse(o=>{finite&&=o.matrixWorld.elements.every(Number.isFinite);if(o.userData.instanceId)ids.push(o.userData.instanceId);});
 const scarfEnds=a.scarfSegments.map(g=>({start:wp(g),end:g.localToWorld(vec([0,0,-1])).toArray()}));
 return {frame:local,absolute_frame:s.frame,state:s,actualHands:{left:wp(a.etta.arms[-1].hand),right:wp(a.etta.arms[1].hand)},footBottoms:a.etta.feet.map(wp),whalePosition:wp(a.whale),whaleScale:a.whale.scale.toArray(),whaleId:a.whale.userData.instanceId,whaleEye:wp(a.eye),materialSlices:a.slices.map(p=>p.node.userData.surface),scarfEnds,paintEdge:1.30,finite_transforms:finite,registry_ids:ids,whale_instances:ids.filter(x=>x==='whale-one').length,profile_hash:PROFILE_HASH,evidence_scope:'NUMERIC_MESH_NOT_AV'};
}
seek(0);let captureFrame=-1;window.pilotSeek=seek;window.pilotDiagnostics=diagnostics;
window.__pilotCapture={ready:true,hasHero:false,fps:FPS,total_frames:scope.total_frames,absolute_start_frame:scope.start_frame,restart(){seek(0);captureFrame=-1;},step(seconds){if(!Number.isFinite(seconds)||seconds<0)throw new TypeError('finite nonnegative seconds');captureFrame+=Math.round(seconds*FPS);seek(Math.max(0,captureFrame));return local/FPS;},snapshot(){return current;}};
