import {createHarness} from '/vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js';
import {applyCamera} from '/runtime/camera/shot.mjs';
import {buildFilmAssets} from '../full-film/assets.js';
import {evaluate as edited,titleAt,mapCaptureFrame} from './motion.mjs';
import {makeTitles} from './titles.js';
const tl=await(await fetch('../full-film/timeline.json')).json(),plan=await(await fetch('../full-film/sequence-plan.json')).json(),profile=await(await fetch('../full-film/effective-profile.json')).json();
const edit=await(await fetch('./edit-plan.json')).json(),scope=await(await fetch(window.EDIT_CAPTURE_SCOPE||'./patch-timeline.json')).json();
const evaluate=(frame)=>edited(frame,tl,edit);
const frameOffset=0;
if(!Number.isInteger(frameOffset)||frameOffset<0||frameOffset>=tl.total_frames)throw new Error('Invalid film capture offset');
const H=createHarness({ground:'#BDAF96',stock:'#EFE5D0',autoOpen:false,roam:true,heroHeight:3.7,bounds:{x0:-20,x1:20,z0:-15,z1:20},view:{pitch:24,dist:20,target:[0,2,0],fov:34},
 light:{key:'#FFE1AE',keyIntensity:1.5,keyDir:[-1,1.3,.8],fill:'#BFD0D5',fillIntensity:.45,sky:'#D3DCCF',skyIntensity:.45,ground:'#8C978B',leak:'#677D88',shadowExtent:18,mapSize:2048,softness:.22,maxPenumbra:.5},
 lens:{exposure:1,tint:[1,1,1],contrast:1.05,saturation:.91,focusBand:.75,ramp:.45,maxBlur:2.5,depthWeight:.45,ao:.28,aoRadius:.55,aoBias:.035,hazeAmount:0,grain:.003,shadowTint:'#657982',edgeLine:.035,vignette:.12}});
H.camera.near=.1;H.camera.updateProjectionMatrix();H.productionProfile=profile.values;
const a=buildFilmAssets(H,plan),Q=new URLSearchParams(location.search),mode=Q.get('mode')||'film';let current=evaluate(0,tl);const titles=makeTitles(H,edit.headings);a.titles.forEach(t=>{t.visible=false;});
function pose(frame){
 current=evaluate(frame,tl);const s=current;
 for(const [id,room] of Object.entries(a.rooms))room.visible=id===s.environment;
 for(const [id,c] of Object.entries(a.characters)){
  c.g.visible=s.visible.includes(id);c.g.position.set(...s.positions[id]);c.g.rotation.y=s.poses[id].bodyYaw;c.g.updateMatrixWorld(true);
  const p={...s.poses[id]};for(const side of ['left','right']){const v=c.g.worldToLocal(new H.THREE.Vector3(...p[side]));v.z-=.06;p[side]=v.toArray();}c.pose(p);
 }
 a.laptop.visible=s.laptopOwner==='an';a.laptop.position.set(...s.laptop);a.laptopMinh.visible=s.laptopOwner==='minh'&&['office','meeting'].includes(s.environment);a.laptopMinh.position.set(...s.laptop);
 a.phone.visible=s.phoneVisible;a.phone.position.set(...s.poses[s.phoneOwner].right);a.phone.rotation.y=-.15;a.phone.position.y-=.1;
 a.guitar.visible=s.guitarVisible;a.guitar.position.set(-.70,1.05,.42);a.guitar.rotation.z=.45;
 if(s.sequence==='mentor'){
  const start=u=>tl.cues.find(c=>c.source_unit_ids[0]===u).start_frame+edit.frame_delta;
  a.setScreen(frame<start('u067')?'green':frame<tl.cues.filter(c=>c.source_unit_ids[0]==='u067')[2].start_frame+edit.frame_delta?'trace':frame<start('u068')?'docs':'open');
 }else a.setScreen('docs');
 a.sheet.visible=s.insert;a.sheet.position.set(0,.8,3);for(const [id,page] of Object.entries(a.pages))page.visible=id===s.sequence;
 if(s.sequence==='wrong-hour'&&a.pages[s.sequence])a.pages[s.sequence].children[2].visible=frame>=tl.cues.find(c=>c.source_unit_ids[0]==='u034').start_frame+edit.frame_delta;
 if(s.environment==='rehearsal')H.mixMood({key:'#FFD5AB',ki:1.2,fill:'#B9BED1',fi:.45,sky:'#8A929D',si:.35,leak:'#5D667F'});else H.mixMood('day');
 if(mode==='characters'||mode==='rear'){
  Object.values(a.rooms).forEach(o=>o.visible=false);a.sheet.visible=a.phone.visible=a.guitar.visible=a.laptop.visible=a.laptopMinh.visible=false;
  ['minh','an','huong','thao'].forEach((id,i)=>{const c=a.characters[id];c.g.visible=true;c.g.position.set(-4.2+i*2.8,0,0);c.g.rotation.y=0;c.pose();});a.characters.drummer.g.visible=false;
 }
 if(mode==='environment')Object.values(a.characters).forEach(c=>c.g.visible=false);
 a.titles.forEach(title=>title.visible=false);
 H.scene.updateMatrixWorld(true);return s;
}
const fixed={characters:{pos:[0,3.4,15],target:[0,1.8,0],fov:38},rear:{pos:[0,3.4,-15],target:[0,1.8,0],fov:38}};
H.onStep(t=>pose(Math.round(t*30)));H.setCameraController((t,dt,ctx)=>{applyCamera(ctx,fixed[mode]||current.camera);titles.apply(window.EDIT_CLEAN_PLATE?null:titleAt(current.frame,edit),ctx.camera);});H.start();
function seek(f){const globalFrame=mapCaptureFrame(f,scope);window.__papercraft.restart();window.__papercraft.step(globalFrame/30,30/Math.max(1,globalFrame));return current;}
window.pilotSeek=seek;seek(0);let captureFrame=-1;
window.pilotDiagnostics=f=>{const s=seek(f);return {frame:f,globalFrame:s.frame,referenceFrame:s.referenceFrame,title:titleAt(s.frame,edit),state:s,actualHands:Object.fromEntries(s.visible.map(id=>[id,Object.fromEntries([['left',-1],['right',1]].map(([side,n])=>[side,a.characters[id].arms[n].hand.getWorldPosition(new H.THREE.Vector3()).toArray()]))])),
 visible:s.visible,propPosition:(s.laptopOwner==='an'?a.laptop:a.laptopMinh).getWorldPosition(new H.THREE.Vector3()).toArray()};};
window.__pilotCapture={ready:true,hasHero:false,restart(){seek(0);captureFrame=-1;},step(seconds){captureFrame+=Math.round(seconds*30);seek(Math.max(0,captureFrame));return Math.max(0,captureFrame)/30;},snapshot(){return current;}};
