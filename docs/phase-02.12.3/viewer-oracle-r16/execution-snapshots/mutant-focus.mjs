import {createHarness} from 'papercraft/templates/popup-3d/harness.js';
import {createProductionAdapter,createPreviewAdapter} from '../design-r1/adapters.mjs';
import {layout} from '../design-r1/layout.mjs';
import {applyCamera} from '../../../runtime/camera/shot.mjs';
const options={ground:'#B6A087',stock:'#E6DCC7',autoOpen:false,roam:true,bounds:{x0:-15,x1:40,z0:-15,z1:18},view:{pitch:18,dist:18,target:[0,2,0],fov:37},light:{key:'#FFE4BD',keyIntensity:1.45,keyDir:[-1,1.3,.7],fill:'#C8D1C6',fillIntensity:.56,sky:'#D6D8C8',skyIntensity:.4,ground:'#9B9882',leak:'#768577',shadowExtent:18,mapSize:2048,softness:.22,maxPenumbra:.4},lens:{exposure:1.15,tint:[1,1,1],contrast:1.02,saturation:.91,focusBand:.75,ramp:.5,maxBlur:2.0,depthWeight:.35,ao:.24,aoRadius:.4,aoBias:.035,hazeAmount:0,grain:.002,shadowTint:'#748075',edgeLine:.025,vignette:.1}};
const binding={"scope": "sequence:n015-threshold", "revision": 16, "stateSha256": "fa78f4034e159c356aff70c53130ad041875d76454fb2d1f66f7cb69f6bbb0b9", "stagingOnly": true, "inputs": {"source": {"path": "source.txt", "version": 1, "sha256": "005da22f402c0e24031256aac950f97ad4d647fa1bd60a25d8af9c7b4a5eb2e8"}, "profile": {"path": "effective-profile.json", "version": 1, "sha256": "2c2f54c496cbfa0241fbd7716e615c5d0835422272164eaeaaf6b2b60bd45a71"}, "classification": {"path": "source-classification.json", "version": 1, "sha256": "9d9e07b1d6f66894fc761d6cb9898a16f24892b3b0fd3fa16f4fe6b68bb45af5"}, "pilot-authority": {"path": "pilot/authorization.json", "version": 1, "sha256": "39e654450b3edf29d92afdb2baef1a9c1b2cc75d1c923ddb01130a799d1302d5"}, "cinematic": {"path": "cinematic.json", "version": 1, "sha256": "6fecd04c9dd9c8ef112d59847e7a8ab83a97e0a6544963617cfc8103e5b0d370"}, "p02123-canonical-layout": {"path": "design-r1/layout.mjs", "version": 1, "sha256": "2254fd6de7681cf2f853a78946c0e65d1a9addc5168af12198bf3e577548875c"}, "p02123-canonical-assembly": {"path": "design-r1/assembly.mjs", "version": 1, "sha256": "1d1b4a1e5e716f4ffba76e52912b0edcc295d04059d77b538e6833ad3b386f1d"}, "p02123-canonical-adapters": {"path": "design-r1/adapters.mjs", "version": 1, "sha256": "9f6b4cdd019d4b808eb67701f36daa007adad748e20f82fed055c40f0d86369e"}, "p02123-layout-inputs": {"path": "production/phase-02.12.3/r6/layout-inputs.json", "version": 1, "sha256": "1bd833d55ba8039ccfaa6352f07c35bf21d96309c84c4f34810749488494ff61"}}};
const modes=Object.freeze({'floorplan':{frame:1000,survey:true,label:'Sơ đồ mặt bằng — chỉ khảo sát',direction:[0,1,.0001]},'greybox':{frame:1000,survey:true,label:'Khối hình học — chỉ khảo sát',direction:[1,.8,1]},'cast':{frame:0,survey:true,label:'Nhân vật — bản sao tư thế trung tính, chỉ khảo sát',direction:[0,.12,1]},'lookdev':{frame:1000,survey:true,label:'Vật liệu canonical — chỉ khảo sát',direction:[1,.6,1]},'production-kitchen':{frame:1000,survey:false,label:'Camera production gốc — frame 1000'},'production-threshold':{frame:1770,survey:false,label:'Camera production gốc — frame 1770'}});
async function json(url){const r=await fetch(url);if(!r.ok)throw Error('Input HTTP '+r.status+': '+url);return r.json();}
const [profile,timeline]=await Promise.all([json('../effective-profile.json'),json('../pilot-r2/timeline.json')]);
const H=createHarness(options);H.profileSourceHash=profile.layers.at(-1).provenance?.sha256||binding.inputs.source.sha256;H.camera.near=.1;H.camera.updateProjectionMatrix();
// Canonical adapter focus is applied by the original runtime controller before rendering.
H.setFocus=()=>{};H.fitShadow=()=>{};
const production=createProductionAdapter(H,profile,timeline);let cast=null,active=production,state=production.applyFrame(0),viewCamera=state.camera;
H.setCameraController((t,dt,ctx)=>{applyCamera(ctx,viewCamera);ctx.setFocus(0,0,0);});H.start();
const staticRuntime=window.__papercraft;staticRuntime.step(0);
const greyMaterial=new H.THREE.MeshBasicMaterial({color:0xb9b9b9,side:H.THREE.DoubleSide});
function visibleBounds(root){
 const box=new H.THREE.Box3();root.updateWorldMatrix(true,true);
 root.traverse(o=>{if(!o.isMesh)return;for(let p=o;p;p=p.parent)if(!p.visible)return;o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));});
 if(box.isEmpty())throw Error('Empty survey bounds');return box;
}
function fit(box,direction){
 const center=box.getCenter(new H.THREE.Vector3()),radius=box.getBoundingSphere(new H.THREE.Sphere()).radius;
 const fov=37,half=Math.min(fov*Math.PI/360,Math.atan(Math.tan(fov*Math.PI/360)*H.camera.aspect));
 const distance=radius/Math.sin(half)*1.08;
 return {pos:center.clone().add(new H.THREE.Vector3(...direction).normalize().multiplyScalar(distance)).toArray(),target:center.toArray(),fov};
}
function actorMetadata(a){return Object.fromEntries(Object.entries(a.characters).map(([id,c])=>[id,{position:c.g.position.toArray(),quaternion:c.g.quaternion.toArray(),scale:c.g.scale.toArray(),visible:c.g.visible,hands:[c.anchor(-1),c.anchor(1)],feet:[c.footAnchor(0),c.footAnchor(1)]}]));}
function finiteNumbers(v){if(typeof v==='number')return Number.isFinite(v);if(v&&typeof v==='object')return Object.values(v).every(finiteNumbers);return true;}
function snapshot(mode,def,box){
 H.scene.updateMatrixWorld(true);const lights=[];H.scene.traverse(o=>{if(o.isLight)lights.push({type:o.type,color:o.color.toArray(),intensity:o.intensity,position:o.getWorldPosition(new H.THREE.Vector3()).toArray(),groundColor:o.groundColor?.toArray()||null});});
 const actors=actorMetadata(active.assets),productionCamera={position:H.camera.position.toArray(),quaternion:H.camera.quaternion.toArray(),fov:H.camera.fov,near:H.camera.near,far:H.camera.far,target:[...viewCamera.target]};
 const corners=[];for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])corners.push(new H.THREE.Vector3(x,y,z).project(H.camera).toArray());
 const contacts=def.survey?[]:state.contacts.map(c=>{const actual=active.assets.characters[c.actor].anchor(c.side==='left'?-1:1),propAnchor=active.assets.contactAnchors[c.label]();return {...c,actual,propAnchor,distance:Math.hypot(...actual.map((v,i)=>v-propAnchor[i])),target_error:Math.hypot(...c.target.map((v,i)=>v-propAnchor[i]))};});
 let transformsFinite=true;active.assets.root.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))transformsFinite=false;});
 const metadata={mode,label:def.label,surveyOnly:def.survey,frame:def.frame,actionTimeSeconds:def.frame/30,runtimeClockSeconds:staticRuntime.time,binding,threeRevision:H.THREE.REVISION,timeline:{totalFrames:timeline.total_frames,shot:state.shot,fps:30},worldOrigins:{guestroom:production.assets.room.getWorldPosition(new H.THREE.Vector3()).toArray(),kitchen:production.assets.kitchen.getWorldPosition(new H.THREE.Vector3()).toArray()},camera:{production:productionCamera,fitsBounds:corners.every(p=>Math.abs(p[0])<=1&&Math.abs(p[1])<=1&&Math.abs(p[2])<=1)},lights,actors,anchors:Object.fromEntries(Object.entries(actors).map(([id,a])=>[id,{hands:a.hands,feet:a.feet}])),contacts,bounds:{min:box.min.toArray(),max:box.max.toArray()},routes:layout.routes,standingZones:layout.standingZones,geometryClearance:'UNVERIFIED',sceneRendered:H.renderer.info.render.calls>0};
 metadata.finite=transformsFinite&&finiteNumbers(metadata);if(!metadata.finite)throw Error('Non-finite scene metadata');return metadata;
}
window.render=function render(mode='floorplan'){
 window.viewerState={ready:false,error:null,metadata:null};
 try {
  if(!Object.hasOwn(modes,mode))throw Error('Unknown viewer mode: '+String(mode));const def=modes[mode];
  state=production.applyFrame(def.frame);production.assets.root.visible=mode!=='cast';if(cast)cast.assets.root.visible=false;active=production;
  if(mode==='cast'){
   if(!cast){cast=createPreviewAdapter(H,profile,timeline);cast.applyFrame(0);const a=cast.assets;a.room.visible=a.kitchen.visible=a.cup.visible=a.phone.visible=false;let i=0;for(const c of Object.values(a.characters)){c.g.position.set((i++-2)*1.7,0,0);c.g.rotation.set(0,0,0);c.g.visible=true;c.pose({});}}
   cast.assets.root.visible=true;active=cast;
  }
  H.camera.up.set(0,1,0);H.scene.overrideMaterial=mode==='greybox'?greyMaterial:null;
  H.mixMood(state.evening?{key:'#FFCC91',ki:1.2,fill:'#A6B6CD',fi:.48,sky:'#9CAFC6',si:.25,post:{exposure:1.18,saturation:.9}}:'day');
  const box=visibleBounds(active.assets.root);viewCamera=def.survey?fit(box,def.direction):state.camera;
  if(def.survey)H.camera.far=Math.max(1000,Math.hypot(...viewCamera.pos)*4);else H.camera.far=initialFar;
  H.camera.updateProjectionMatrix();staticRuntime.step(0);
  const metadata=snapshot(mode,def,box);window.viewerState={ready:true,error:null,metadata};
  document.getElementById('status').textContent=def.label+' · Đường đi/vùng đứng: ứng viên, chưa kiểm clearance · HOLD';
  return structuredClone(metadata);
 }catch(error){window.viewerState={ready:false,error:String(error),metadata:null};document.getElementById('status').textContent='Lỗi: '+error.message;throw error;}
};
const initialFar=H.camera.far;
window.render(new URLSearchParams(location.search).get('mode')||'floorplan');
