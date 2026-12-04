import * as THREE from 'three';
import {buildAssets} from '../pilot/assets.js';
import {evaluate} from '../pilot-r2/motion.mjs';
import {applyCamera} from '/runtime/camera/shot.mjs';
const base='/films/bon-phong-mot-can-nha/';
const profile=await (await fetch(base+'effective-profile.json')).json();
const timeline=await (await fetch(base+'pilot-r2/timeline.json')).json();
const mode=new URL(location.href).searchParams.get('mode');
const context=()=>({THREE,scene:new THREE.Scene(),paper:{},renderer:{capabilities:{getMaxAnisotropy:()=>1}},profileSourceHash:profile.layers.at(-1).provenance?.sha256,camera:new THREE.PerspectiveCamera(),target:new THREE.Vector3(),setFocus(){},fitShadow(){}});
const near=(a,b)=>JSON.stringify(a)===JSON.stringify(b)||a.length===b.length&&a.every((v,i)=>typeof v==='number'?Math.abs(v-b[i])<1e-8:near(v,b[i]));
function assert(ok,label){if(!ok)throw Error(label);}
function legacyApply(H,a,s){
 for(const [id,c] of Object.entries(a.characters)){
  const v=s.characters[id];c.g.position.set(...v.position);c.g.rotation.y=v.yaw;c.g.visible=v.visible;c.g.updateWorldMatrix(true,false);
  const p=structuredClone(v.pose);for(const [side,t] of Object.entries(v.worldHands))p[side]=c.g.worldToLocal(new THREE.Vector3(...t)).toArray();
  if(v.worldFeet)p.feet=v.worldFeet.map(t=>c.g.worldToLocal(new THREE.Vector3(...t)).toArray());c.pose(p);
 }
 for(const k of ['desk','solid','wicker','cup'])a[k].position.set(...s[k]);
 a.door.rotation.y=-s.door;a.phone.visible=!!s.phone;if(s.phone)a.phone.position.set(...s.phone);
 H.scene.updateMatrixWorld(true);applyCamera(H,s.camera);H.camera.updateMatrixWorld(true);
}
function contacts(a,s){return s.contacts.map(c=>({actor:c.actor,label:c.label,error:new THREE.Vector3(...a.characters[c.actor].anchor(c.side==='left'?-1:1)).distanceTo(new THREE.Vector3(...a.contactAnchors[c.label]()))}));}
const dispose=a=>{a.root.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m)continue;for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});a.root.removeFromParent();};
const created=[];
try{
 const H=context(),a=buildAssets(H,profile.values);created.push(a);
 const s=evaluate(1770,timeline);legacyApply(H,a,s);
 const before=contacts(a,s);assert(before.every(x=>x.error<1e-8),'legacy contact oracle');
 if(mode==='red'){
  a.architecture.assemble();H.scene.updateMatrixWorld(true);const baseline=contacts(a,s);
  window.probeResult={mode,passed:baseline.every(x=>x.error<1e-8),baseline,legacy:before,three:THREE.REVISION};
 }else{
  window.probeResult=await runGreen(H,a,s);
 }
}catch(e){window.probeResult={passed:false,error:e.stack};}
finally{for(const a of created)dispose(a);}
async function runGreen(H,legacy,state){
 const {createPreviewAdapter,createProductionAdapter,mapEvaluatedFrame}=await import('./adapters.mjs');
 const {toWorld}=await import('./layout.mjs');
 const P=context(),Q=context(),preview=createPreviewAdapter(P,profile,timeline),production=createProductionAdapter(Q,profile,timeline);
 created.push(preview.assets,production.assets);
 const delta=[29.7,5.61,1.2],plus=(p,space)=>p.map((v,i)=>v+(space==='guestroom'?delta[i]:0));
 const fixed={quynh:'guestroom',thu:'kitchen',friend1:'kitchen',friend2:'kitchen'};
 const space=(id,f)=>id==='vy'?(f<806||f>=1220?'guestroom':'kitchen'):fixed[id];
 const cameraSpace=id=>Number(id.slice(-2))>=7&&Number(id.slice(-2))<=9?'kitchen':'guestroom';
 const snapshot=(a,H)=>({actors:Object.fromEntries(Object.entries(a.characters).map(([id,c])=>[id,{p:c.g.getWorldPosition(new THREE.Vector3()).toArray(),hands:[-1,1].map(x=>c.anchor(x)),feet:[0,1].map(x=>c.footAnchor(x))}])),camera:{p:H.camera.position.toArray(),q:H.camera.quaternion.toArray(),target:H.target.toArray(),fov:H.camera.fov}});
 let mappedFrames=0;const sampleFrames=new Set([0,259,260,335,400,426,427,494,495,530,542,543,674,675,805,806,893,894,897,898,949,950,977,978,999,1000,1014,1015,1039,1040,1219,1220,1560,1561,1600,1620,1694,1695,1705,1769,1770,1771,1790,1880]);
 for(const shot of timeline.shots){sampleFrames.add(shot.start_frame);sampleFrames.add(shot.end_frame-1);}
 for(let f=0;f<timeline.total_frames;f++){
  const raw=evaluate(f,timeline),frozen=JSON.stringify(raw),m=mapEvaluatedFrame(raw);mappedFrames++;
  assert(m.frame===raw.frame&&m.shot===raw.shot,'action frame/shot unchanged');
  for(const [id,v] of Object.entries(raw.characters)){
   const own=space(id,f);assert(near(m.characters[id].position,plus(v.position,own)),'actor oracle '+id+' '+f);
   assert(JSON.stringify(m.characters[id].pose)===JSON.stringify(v.pose),'pose untouched');
   for(const [side,p] of Object.entries(v.worldHands))assert(near(m.characters[id].worldHands[side],plus(p,own)),'hand mapping');
   if(v.worldFeet)assert(near(m.characters[id].worldFeet,v.worldFeet.map(p=>plus(p,own))),'stair feet mapping');
  }
  assert(near(m.camera.pos,plus(raw.camera.pos,cameraSpace(raw.shot)))&&near(m.camera.target,plus(raw.camera.target,cameraSpace(raw.shot))),'camera oracle');
  for(const k of ['desk','solid','wicker','cup'])assert(near(m[k],raw[k]),'local/kitchen prop '+k);
  if(raw.phone)assert(near(m.phone,plus(raw.phone,'guestroom')),'phone mapping');
  for(let i=0;i<raw.contacts.length;i++)assert(near(m.contacts[i].target,plus(raw.contacts[i].target,space(raw.contacts[i].actor,f))),'contact mapping');
  assert(JSON.stringify(raw)===frozen,'evaluator input mutation');
  if(!sampleFrames.has(f))continue;
  legacyApply(H,legacy,raw);const old=snapshot(legacy,H);preview.applyFrame(f);production.applyFrame(f);
  const a=snapshot(preview.assets,P),b=snapshot(production.assets,Q);assert(JSON.stringify(a)===JSON.stringify(b),'actual adapter parity '+f);
  for(const [id,v] of Object.entries(old.actors)){
   const own=space(id,f),n=a.actors[id];assert(near(n.p,plus(v.p,own)),'actual actor');
   assert(near(n.hands,v.hands.map(p=>plus(p,own))),'actual hands '+id+' '+f);assert(near(n.feet,v.feet.map(p=>plus(p,own))),'actual feet '+id+' '+f);
  }
  assert(near(a.camera.p,plus(old.camera.p,cameraSpace(raw.shot)))&&near(a.camera.target,plus(old.camera.target,cameraSpace(raw.shot)))&&near(a.camera.q,old.camera.q)&&a.camera.fov===old.camera.fov,'actual camera');
 }
 const denied=[];for(const [label,fn] of [['space',()=>toWorld('unknown',[0,0,0])],['shot',()=>mapEvaluatedFrame({...state,shot:'unknown'})],['frame-shot',()=>mapEvaluatedFrame({...state,shot:'n015-threshold-s01'})],['actor',()=>mapEvaluatedFrame({...state,characters:{...state.characters,stranger:state.characters.vy}})],['contact',()=>mapEvaluatedFrame({...state,contacts:[{actor:'vy',side:'left',target:[0,0,0],label:'unknown'}]})]]){let threw=false;try{fn();}catch{threw=true;}assert(threw,'must reject '+label);denied.push(label);}
 const mapped=production.applyFrame(1770),corrected=contacts(production.assets,mapped);assert(corrected.every(x=>x.error<1e-8),'corrected actual contact');
 production.assets.room.position.set(0,0,0);production.assets.architecture.assemble();assert(near(production.assets.room.position.toArray(),delta),'canonical entrypoint');
 return {passed:true,three:THREE.REVISION,mappedFrames,runtimeFrames:sampleFrames.size,corrected,denied,measurements:production.measurements,parity:'separate scenes/assets, actual world anchors and camera',frame1770:{camera:mapped.camera,vy:mapped.characters.vy.position,quynh:mapped.characters.quynh.position},images:0};
}
