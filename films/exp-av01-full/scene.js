import {createHarness} from '/vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js';
import {applyCamera,checkCameraSpeed} from '/runtime/camera/shot.mjs';
import {buildAssets} from './assets.js';
import {evaluate,FPS,TOTAL_FRAMES,SHOTS,TRIALS,PROFILE_HASH} from './motion.mjs';
const [profile,manifest]=await Promise.all(['effective-profile.json','asset-registry.json'].map(async p=>{const r=await fetch('./'+p);if(!r.ok)throw new Error(p+': '+r.status);return r.json();}));
if(profile.sha256!==PROFILE_HASH)throw new Error('stale AV01 effective profile');
const q=new URLSearchParams(location.search),mode=q.get('mode')||'film',trial=q.get('trial')||'full';
if(trial&&!TRIALS[trial])throw new Error('unknown trial');
const scope=TRIALS[trial];
const v=profile.values;
if(checkCameraSpeed(f=>evaluate(f+scope.start_frame).camera,scope.shots,FPS,v.camera.max_speed).length)throw new Error('camera exceeds effective profile');
const H=createHarness({ground:'#E5E8C8',stock:'#F8F5EC',autoOpen:false,roam:true,heroHeight:4.15,bounds:{x0:-15,x1:15,z0:-12,z1:16},view:{pitch:24,dist:22,target:[0,1.6,0],fov:31},
 light:{key:'#FFF5DE',keyIntensity:1.45,keyDir:[-1.3,1.7,1.1],fill:'#D2E0D8',fillIntensity:.55,sky:'#E1E7CD',skyIntensity:.6,ground:'#E5E8C8',leak:'#7B9B87',shadowExtent:15,mapSize:2048,softness:.3,maxPenumbra:.5},
 lens:{exposure:1.05,tint:[1,1,1],contrast:1.02,saturation:1,focusBand:.78,ramp:.6,maxBlur:1.3,depthWeight:.5,ao:.22,aoRadius:.4,aoBias:.03,hazeAmount:0,grain:.002,shadowTint:'#788E7D',edgeLine:.008,vignette:.035}});
H.camera.near=.1;H.camera.updateProjectionMatrix();
const a=buildAssets(H,profile,manifest),T=a.THREE,vec=p=>new T.Vector3(...p),wp=o=>o.getWorldPosition(new T.Vector3()).toArray();
let current=evaluate(scope.start_frame),localFrame=0;
const staticCameras={front:{pos:[-.85,2.5,10],target:[-.85,1.9,.4],fov:30},rear:{pos:[-.85,2.5,-10],target:[-.85,1.9,.4],fov:30},side:{pos:[9,3,.4],target:[-.85,1.9,.4],fov:30},expressions:{pos:[-.85,3,8],target:[-.85,2.6,.4],fov:30},environment:{pos:[5,7,16],target:[0,1.5,0],fov:34}};
function applyPose(frame){
 current=evaluate(frame);const s=current;
 if(['front','rear','side','expressions'].includes(mode)){
  const c=s.clover,p=[-.85,0,.4],phase=Math.floor(frame/45)%4;c.position=p;c.yaw=0;c.crouch=0;c.headPitch=0;c.ears=mode==='expressions'&&phase===3?1:0;
  c.hands={left:[p[0]-.65,1.12,p[2]+.25],right:[p[0]+.65,1.12,p[2]+.25]};c.feet=[[-1.14,0,.45],[-.56,0,.45]];c.feetYaw=[0,0];c.lean=0;c.face.headYaw=0;c.face.headTilt=0;c.face.gaze=phase===1?-.6:0;c.face.concern=phase===1?.8:0;
 }
 a.poseClover(s.clover);
 // Eyelids close white + pupil shapes together; local glyph Y scale, never actor scale.
 for(const eye of a.eyes)eye.parent.scale.y=Math.max(.12,1-s.clover.blink*.88-s.clover.squint*.65);
 a.turtle.position.set(...s.tortoise.position);a.turtle.rotation.y=s.tortoise.yaw;a.turtle.updateMatrixWorld(true);
 a.turtleFeet.forEach((o,i)=>{const p=a.turtle.worldToLocal(vec(s.tortoise.feet[i]));p.y-=.015;o.position.copy(p);o.rotation.y=s.tortoise.feetYaw[i]-s.tortoise.yaw;});
 a.turtleShins.forEach((shin,i)=>{const foot=a.turtleFeet[i].position.clone().add(vec([0,.36,0])),base=vec([i<2?-.6:.6,.72,i%2?.48:-.48]),d=base.clone().sub(foot);shin.position.copy(foot);shin.quaternion.setFromUnitVectors(vec([0,1,0]),d.clone().normalize());shin.scale.y=d.length();});
 a.turtleHead.position.set(...s.tortoise.head);a.turtleHead.rotation.set(0,0,0);
 a.turtleEyes.forEach(o=>{o.scale.y=1-s.tortoise.squint*.65;});a.jaw.rotation.z=s.tortoise.jaw;
 // Neck is a folded bridge between shell and head, not an unrelated floating head.
 const neckStart=new T.Vector3(-1.02,.69,.06),neckEnd=a.turtleHead.position.clone();
 const delta=neckEnd.clone().sub(neckStart);a.neck.position.copy(neckStart);a.neck.quaternion.setFromUnitVectors(new T.Vector3(-1,0,0),delta.clone().normalize());a.neck.scale.set(Math.max(.5,delta.length()/.58),1,1);
 for(const [id,o]of Object.entries(a.props)){const p=s.props[id];o.position.set(...p.position);o.rotation.set(0,p.yaw,p.rotation_z||0);o.userData.owner=p.owner;o.userData.support=p.support;}
 a.hems.forEach(o=>{o.rotation.set(0,o.userData.hingeYaw,0);o.rotateX(-s.action.cloth_unfold*Math.PI/2);});
 a.props.jug.getObjectByName('daisy-straightened').rotation.z=s.action.daisy_angle;
 a.props.jug.getObjectByName('daisy-second').rotation.z=s.time_seconds>8?s.action.daisy_angle*.7:0;
 // Preflight modes isolate real assets; film contains no labels, overlays or title cards.
 a.environment.visible=!['front','rear','side','expressions'].includes(mode);a.clover.visible=mode!=='environment';a.turtle.visible=!['front','rear','side','expressions','environment'].includes(mode);
 for(const o of Object.values(a.props))o.visible=mode==='film';
 if(mode==='expressions'){const f=Math.floor(frame/45)%4;a.head.rotation.z=[0,-.13,0,.08][f];a.brows.forEach((b,i)=>b.rotation.z=(i?1:-1)*[.02,.2,-.18,.05][f]);}
 H.scene.updateMatrixWorld(true);return s;
}
H.onStep(t=>applyPose(Math.round(t*FPS)));
H.setCameraController((t,dt,ctx)=>applyCamera(ctx,staticCameras[mode]||current.camera));
applyPose(scope.start_frame);H.start();
function seek(frame){
 if(!Number.isFinite(frame))throw new TypeError('local frame must be finite');
 localFrame=Math.round(Math.max(0,Math.min(scope.total_frames-1,frame)));
 const absolute=localFrame+scope.start_frame;
 window.__papercraft.restart();window.__papercraft.step(absolute/FPS,FPS/Math.max(1,absolute));
 return current;
}
function actualPoint(o,p){return o.localToWorld(vec(p)).toArray();}
function actualMeshVertices(group){
 const vertices=[],unique=new Set();group.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.getAttribute('position');if(!p)return;for(let i=0;i<p.count;i++){const point=o.localToWorld(new T.Vector3(p.getX(i),p.getY(i),p.getZ(i))).toArray(),key=point.map(v=>v.toFixed(9)).join(',');if(!unique.has(key)){unique.add(key);vertices.push(point);}}});return vertices;
}
function diagnostics(frame){
 const s=seek(frame);H.scene.updateMatrixWorld(true);
 const actualHands={left:wp(a.arms[-1].hand),right:wp(a.arms[1].hand)};
 const footBottoms={clover:a.feet.map(o=>actualPoint(o,[0,0,0])),tortoise:a.turtleFeet.map(o=>actualPoint(o,[0,.015,0]))};
 const props={};for(const [id,o]of Object.entries(a.props)){
  const base=wp(a.anchors[id].base),grip=wp(a.anchors[id].grip),owner=o.userData.owner;
  let target=null;if(owner==='clover.left')target=actualHands.left;if(owner==='clover.right')target=actualHands.right;
  const local=a.turtle.worldToLocal(vec(base));
  const support=owner==='cloth-yellow'||id==='cloth-yellow'&&owner==='tortoise.shell'?actualPoint(a.shellSurface,[local.x,0,local.z]):owner==='ground'?[base[0],0,base[2]]:null;
  const relativeMatrix=new T.Matrix4().copy(a.turtle.matrixWorld).invert().multiply(o.matrixWorld).elements;
  props[id]={owner,support:o.userData.support,base,grip,target,contact_error:target?vec(grip).distanceTo(vec(target)):null,support_point:support,support_gap:support?base[1]-support[1]:null,shell_relative_matrix:[...relativeMatrix]};
 }
 const leafTip=wp(a.anchors['loose-leaf'].grip),mouth=wp(a.mouthAnchor);
 let finite=true,meshCount=0;H.scene.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))finite=false;if(o.isMesh){meshCount++;const pos=o.geometry.attributes.position?.array;if(pos)for(const x of pos)if(!Number.isFinite(x))finite=false;}});
 const tummy=actualPoint(a.clover,[.5,1.55-s.clover.crouch,.16]),cupContact=actualPoint(a.props['cup-1'],[-.13,.10,0]);
 const soleEdges={clover:a.feet.map(o=>actualPoint(o,[.24,0,.1])),tortoise:a.turtleFeet.map(o=>actualPoint(o,[.16,.015,.1]))};
 const legJoints=a.feet.map((foot,i)=>({hip:actualPoint(a.clover,[foot.userData.side*.29,.98-s.clover.crouch,0]),upperEnd:actualPoint(a.legs[i],[0,.5,0]),knee:wp(a.legs[i]),lowerEnd:actualPoint(foot.userData.lower,[0,.5,0]),ankle:actualPoint(foot,[0,.2,0]),lowerStart:wp(foot.userData.lower)}));
 const shoeVertices=a.feet.map(actualMeshVertices),tortoiseFootVertices=a.turtleFeet.map(actualMeshVertices);
 const handTargetError=Object.fromEntries(['left','right'].map(k=>[k,vec(actualHands[k]).distanceTo(vec(s.clover.hands[k]))]));
 const contactSole=actualPoint(a.turtleFeet[1],[-.09,.015,0]),shoeTop=actualPoint(a.feet[1],[.08,.28,.10]);
 const clothVertices=actualMeshVertices(a.props['cloth-yellow']);
 const gripReach={};for(const [key,side]of [['left',-1],['right',1]])gripReach[key]={shoulder:actualPoint(a.clover,a.arms[side].shoulder.toArray()),hand:actualHands[key],target:s.clover.hands[key]};
 const projectedBounds={};for(const [id,o]of Object.entries({...a.props,clover:a.clover,tortoise:a.turtle})){
  const points=actualMeshVertices(o),ndc=points.map(p=>vec(p).project(H.camera));projectedBounds[id]={min:[0,1,2].map(i=>Math.min(...ndc.map(v=>v.getComponent(i)))),max:[0,1,2].map(i=>Math.max(...ndc.map(v=>v.getComponent(i))))};
 }
 return {schema_version:2,gripReach,shoeVertices,tortoiseFootVertices,clothVertices,handTargetError,contactSole,shoeTop,shoe_contact_error:vec(contactSole).distanceTo(vec(shoeTop)),daisyStem:wp(a.daisyStem),daisy_grip_error:vec(wp(a.daisyStem)).distanceTo(vec(actualHands.right)),projectedBounds,frame:localFrame,absolute_frame:s.frame,local_frame:localFrame,trial,state:s,actualHands,footBottoms,soleEdges,legJoints,props,mouth,leafTip,leaf_contact_error:vec(leafTip).distanceTo(vec(mouth)),tummy,cupContact,cup_tummy_error:vec(tummy).distanceTo(vec(cupContact)),foot_contact_error:vec(contactSole).distanceTo(vec(shoeTop)),leaf_instances:a.registry.ids().filter(id=>id==='loose-leaf').length,finite_transforms:finite,mesh_count:meshCount,registry_ids:a.registry.ids(),profile_hash:profile.sha256,render_size:[H.renderer.domElement.width,H.renderer.domElement.height],evidence_scope:'NUMERIC_MESH_DIAGNOSTICS_NOT_VISUAL_ACCEPTANCE'};
}
seek(0);let captureFrame=-1;
window.pilotSeek=seek;window.pilotDiagnostics=diagnostics;
window.__pilotCapture={ready:true,hasHero:false,fps:FPS,total_frames:scope.total_frames,absolute_start_frame:scope.start_frame,restart(){seek(0);captureFrame=-1;},step(seconds){if(!Number.isFinite(seconds)||seconds<0)throw new TypeError('nonnegative finite seconds required');captureFrame+=Math.round(seconds*FPS);seek(Math.max(0,captureFrame));return localFrame/FPS;},snapshot(){return current;}};
