import * as THREE from 'three';
import {paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {createHarness} from '../vendor/papercraft/harness.js';
import {registry,STATIONS} from '../src/registry.js';
import {buildCharacter} from '../src/characters.js';
import {buildWorkshop} from '../src/environment.js';
import {buildFeatureSets} from '../src/feature-sets.js';
import {makeRevision as makeFeature} from './timeline.js';
import {act} from './rig.js';
import {card,base,panel} from '../src/art.js';
const meta=await(await fetch('./cut2/timeline.json')).json(),film=makeFeature(meta);
const H=createHarness({autoOpen:false,roam:true,ground:'#c4c7bd',stock:'#f4eddb',bounds:{x0:-52,x1:52,z0:-44,z1:45},view:{yaw:12,pitch:35,dist:35,fov:29,target:[0,2,0]},light:{key:'#fff0d7',keyIntensity:2.8,keyDir:[-.75,1,.5],fill:'#d6e5ee',fillIntensity:.8,skyIntensity:.35,leak:'#63746f',shadowExtent:32,mapSize:2048,distance:90,maxPenumbra:.65},lens:{focusBand:.7,ramp:.34,maxBlur:5,exposure:.87,saturation:.88,greenDesat:.02,tint:[1.02,1,.98],aoTint:'#63746f',haze:'#d1d6c8',hazeStart:50,hazeEnd:110,hazeAmount:.07,grain:0,vignette:.04}});
Object.assign(H.paper,paperTextures(H.renderer,{color:'#f4f1e6',seed:41,unitsPerTile:5,fibres:.18,mottle:.008,normalStrength:.22}));
const R=registry(),world=buildWorkshop(H,R),actors={};
for(const id of ['lien','thu','hoa','dung','nhi','worker1','worker2','worker3','worker4','worker5'])actors[id]=R.add(id,buildCharacter(H,id));
for(const [id,variant]of [['visitor','worker2'],['technician','worker3'],['accountant','worker4']])actors[id]=R.add(id,buildCharacter(H,variant));
const props=buildFeatureSets(H,R,film.storyboard),refs=R.entries();
const needles=world.machines.map(m=>({needle:m.getObjectByName(m.name+'-needle'),wheel:m.getObjectByName(m.name+'-wheel')}));
const pencil=card(H,'revision-pencil',[[-.025,-.27],[.025,-.27],[.025,.24],[0,.31],[-.025,.24]],base('#a87c47'),{ppu:100});
const cloth=world.machines.map((m,i)=>panel(H,'revision-cloth-'+i,.78,.55,'#8ea6a1',{parent:m,x:-.3,y:1.61,z:.3,rx:-Math.PI/2,ppu:80}));
const workers=[['thu',5],['worker1',0],['worker2',1],['worker3',2],['worker4',3],['worker5',4]];
let offset=0,state=film.at(0),lastMode='',lastNight=-1;
function put(id,x,z,pose='stand',t=0,yaw=0){const a=actors[id];a.group.visible=true;a.group.position.set(x,.035,z);a.group.rotation.set(0,yaw,0);a.setPose(pose,t);return a}
function expression(a,name){for(const [k,f]of Object.entries(a.faces))f.visible=k===name}
function update(local){
 state=film.at(offset+local);const s=state,t=s.time;
 for(const a of Object.values(actors)){a.group.visible=false;a.group.rotation.set(0,0,0);}
 const interior=!s.title&&(s.set==='workshop'||s.set==='old');world.root.visible=interior;
 for(const [id,set]of Object.entries(props.sets))set.visible=!s.title&&s.set===id;
 for(const n of Object.values(props.notes))n.visible=false;
 for(const o of [props.garment,props.mobile,props.board,props.planning])o.visible=false;
 if(lastNight!==s.night){H.mixMood('day','night',s.night?.42:0);lastNight=s.night;}
 pencil.visible=false;
 if(s.title){cloth.forEach(o=>o.visible=false);return;}
 if(lastMode!==s.mode){world.setState(s.mode);lastMode=s.mode;}
 const pre=s.chapter<3;
 if(interior){
  if(pre){for(const [i,id]of ['worker1','worker2','worker3','worker4','worker5'].entries()){const st=STATIONS[i];put(id,st.x,st.z-.95,'sew',t+i*.3)}}
  else if(s.employees>0){for(const [id,n]of workers){if(id==='worker5'&&s.employees===6)continue;const st=STATIONS[s.layout==='vacant'&&id==='worker1'?7:n];put(id,st.x,st.z-.95,'sew',t+n*.3)}put('hoa',12.7,3.25,'inspect',t);}
  // Only these pieces are accepted; held goods never become revenue by moving a camera.
  world.bundles.forEach((b,i)=>{b.visible=s.mode==='crisis'||i<6||i<9&&s.chapter>=4||s.qcAuthority&&i>=9&&i<11&&['held','qc','receiving'].includes(s.layout);b.scale.setScalar(s.qcAuthority&&i<6?.78:1)});
  if(s.chapter===9&&s.paragraph>=5&&s.paragraph<=8)actors.lien.group.visible=false;
 }
 let x=-4.1,z=2.7,pose=s.action;
 const loc={old:[-1,-2.3],line:[-5.9,3.75],training:[-1.8,3.75],sample:[10.4,-7.7],qc:[12,3.2],held:[12.1,-2.3],receiving:[-15.1,4.3],office:[-10.7,-7.6],ledger:[-10.7,-7.6],phone:[-9,-5.5],wide:[-.2,1.8],vacant:[-2.3,2.7]};
 if(loc[s.layout])[x,z]=loc[s.layout];
 if(!interior)[x,z]=[-1.1,-1.6];
 if(s.leadSew){[x,z]=[-1.8,3.75];pose='sew'}
 put('lien',x,z,pose,t,-.04);
 const conversational=['training','sample','qc','held','receiving','ledger','meeting','old','home','dinner','trip'];
 if(conversational.includes(s.layout)&&s.partner!=='none'&&s.partner!=='lien'){
  let px=x+2.05,pz=z+.1;
  if(s.layout==='training'){px=-4.0;pz=2.55}
  if(s.layout==='sample'&&interior){px=12.4;pz=-7.6}
  if(s.layout==='qc'){px=14;pz=3.2}
  if(s.layout==='receiving'){px=-13.2;pz=4.3}
  const p=put(s.partner,px,pz,['held','qc','receiving'].includes(s.layout)?'inspect':s.paragraph%3===1?'point':'stand',t+.8,.06);
  p.head.rotation.z=.025*Math.sin(t*.7+1);
 }
 if(s.set==='rented'){put('worker1',-5,-3.65,'sew',t);put('worker2',5,-3.65,'sew',t+.7);}
 if(s.layout==='training'&&!pre&&!s.leadSew){put('thu',-1.8,3.75,'sew',t);put('lien',-3.85,2.5,'point',t,-.08)}
 if(s.layout==='line'){if(s.chapter<7){put('lien',x,z,'sew',t);}else put('lien',x-2.05,z-.15,'stand',t);}
 for(const [id,a] of Object.entries(actors)){if(a.group.visible&&id!=='lien'&&!(id===s.partner&&conversational.includes(s.layout)))act(a,'sew',t,id.length);}
 act(actors.lien,s.performance,s.actionTime,s.paragraph%3);
 if(conversational.includes(s.layout)&&actors[s.partner]?.group.visible)act(actors[s.partner],s.performance==='handoff'?'receive':s.performance==='teach'?'sew':s.paragraph%3===0?'explain':'listen',s.actionTime+(s.performance==='handoff'?0:.8),s.performance==='handoff'?0:2);
 if(s.performance==='write'){pencil.visible=true;pencil.position.copy(actors.lien.hand(1));pencil.rotation.set(.4,0,-.3);}
 if(s.chapter===5||s.chapter===6||s.night)expression(actors.lien,'concerned');
 actors.lien.head.rotation.z+=(.014*Math.sin(t*.72));
 if(['inspect','measure','present'].includes(s.performance)){
  props.garment.visible=true;const a=actors.lien,L=a.hand(-1),right=a.hand(1),mid=L.clone().add(right).multiplyScalar(.5);
  props.garment.position.copy(mid);props.garment.rotation.set(0,-.04,Math.atan2(right.y-L.y,right.x-L.x));props.garment.scale.setScalar(Math.hypot(right.x-L.x,right.y-L.y)/.96);props.garment.position.z+=.08;
 }else if(['meeting','old','ledger','sample','qc'].includes(s.layout)){
  props.garment.visible=true;props.garment.scale.setScalar(1);props.garment.position.set(interior?(s.layout==='ledger'?-9.2:s.layout==='qc'?12.7:11):0,1.65,interior?(s.layout==='ledger'?-6.6:s.layout==='qc'?4.3:-6.8):0);props.garment.rotation.set(-Math.PI/2,0,.15);
 }
 props.wrinkles.visible=s.chapter===5&&s.paragraph>=4&&s.paragraph<25;
 if(s.action==='phone'||s.layout==='phone'){
  props.mobile.visible=true;props.mobile.position.copy(actors.lien.hand(1));props.mobile.rotation.set(0,0,-.1);props.mobile.scale.setScalar(1.1);
 }
 if(s.layout==='ledger'||s.layout==='meeting'&&(s.chapter===2&&s.paragraph>=10||s.chapter===10)){
  props.planning.visible=true;props.planning.position.set(interior?-10.3:0,1.66,interior?-5.78:.78);props.planning.scale.setScalar(.78);props.planning.rotation.set(-1.05,0,0);
 }
 if(s.performance==='handoff'&&actors[s.partner]?.group.visible){
  const giver=actors.lien.hand(-1).add(actors.lien.hand(1)).multiplyScalar(.5),receiver=actors[s.partner].hand(-1).add(actors[s.partner].hand(1)).multiplyScalar(.5);
  const x=Math.max(0,Math.min(1,(s.actionTime-2.4)/.8)),u=x*x*(3-2*x);props.garment.visible=true;props.garment.position.copy(giver).lerp(receiver,u);props.garment.position.z+=.08;props.garment.scale.setScalar(1);props.garment.rotation.set(0,0,0);
 }
 const note=props.notes[`${String(s.chapter).padStart(2,'0')}-${String(s.paragraph).padStart(2,'0')}`];
 if(note){props.planning.visible=false;note.visible=true;note.position.set(interior?(s.layout==='held'?13:s.layout==='training'?-1.8:-10.3):0,s.layout==='held'?.9:1.66,interior?(s.layout==='held'?.9:s.layout==='training'?5.4:-5.78):.78);note.scale.setScalar(.78);note.rotation.x=-1.05;}
 for(let i=0;i<needles.length;i++){const active=interior&&i<7&&!(s.layout==='vacant'&&i===0)&&!(s.chapter===6&&s.paragraph<8)&&!(s.chapter===3&&s.paragraph<7);const phase=active?t+i*.21:0;needles[i].needle.position.y=1.6+.026*Math.sin(phase*26);needles[i].wheel.rotation.z=phase*2.5;cloth[i].visible=active;cloth[i].position.z=.3+(active?.12*Math.sin(phase*1.1):0);}
 H.scene.updateMatrixWorld(true);
}
H.onStep(update);H.onRestart(()=>{lastMode='';lastNight=-1;update(0)});
H.setCameraController((t,dt,ctx)=>{const s=film.at(offset+t);ctx.camera.near=.1;ctx.camera.updateProjectionMatrix();ctx.camera.position.set(...s.camera.position);ctx.target.set(...s.camera.target);ctx.camera.lookAt(ctx.target);ctx.setFocus(...s.camera.target);});
function overlay(ctx,w,h){const s=state;ctx.save();ctx.scale(w/1920,h/1080);
 if(s.title){ctx.fillStyle='#e9e1cd';ctx.fillRect(0,0,1920,1080);ctx.fillStyle='#c6cbb8';ctx.fillRect(0,830,1920,250);ctx.fillStyle='#415c5d';ctx.fillRect(120,182,80,6);ctx.textAlign='left';ctx.fillStyle='#415c5d';ctx.font='22px Arial';ctx.fillText(s.chapter===1?'HẢI PHÒNG · 2022—2024':'CHỖ TRỐNG TRÊN CHUYỀN',120,145);
  ctx.fillStyle='#333e3d';ctx.font='bold 66px Georgia';const title=s.chapter===1?'Chỗ trống trên chuyền':s.chapterTitle;
  let line='',y=390;for(const word of title.split(' ')){if(ctx.measureText(line+word).width>1600){ctx.fillText(line,120,y);line='';y+=86}line+=word+' '}ctx.fillText(line,120,y);
  ctx.fillStyle='#677966';ctx.font='28px Arial';ctx.fillText(s.chapter===1?'Kinh tế của một xưởng may gia công nhỏ tại Việt Nam':`Chương ${s.chapter} / 10`,123,y+85);
  if(s.chapter===1){ctx.font='24px Arial';ctx.fillStyle='#4b5956';['Câu chuyện hư cấu, đặt ở vùng ven Hải Phòng trong những năm 2022–2024.','Nhân vật, giao dịch và toàn bộ số tiền là mô phỏng;','các cơ chế nghề nghiệp được nghiên cứu trong hồ sơ đi kèm.'].forEach((l,i)=>ctx.fillText(l,123,930+i*38));}
 }else if(s.titleLocal<4.6){ctx.fillStyle='rgba(238,233,218,.9)';ctx.fillRect(70,55,1080,64);ctx.fillStyle='#415c5d';ctx.font='26px Arial';ctx.fillText(`${s.chapter}. ${s.chapterTitle}`,94,97);
 }else if(s.time>meta.duration-1.25){ctx.fillStyle=`rgba(40,49,47,${Math.min(1,(s.time-(meta.duration-1.25))/1.2)})`;ctx.fillRect(0,0,1920,1080)}
 ctx.restore();}
window.featureFilm={meta,storyboard:film.storyboard,shots:film.shots,keyframes:film.keyframes,setOffset(t){offset=t},overlay,diagnostics(){return {time:state.time,shot:state.id,view:state.view,performance:state.performance,actionTime:state.actionTime,hands:[actors.lien.hand(-1).toArray(),actors.lien.hand(1).toArray()],chapter:state.chapter,paragraph:state.paragraph,set:state.set,employees:state.employees,qcAuthority:state.qcAuthority,identityStable:refs.every(([id,ref])=>R.get(id)===ref),camera:state.camera,cameraNear:H.camera.near,visibleActors:Object.entries(actors).filter(([id,a])=>a.group.visible).map(([id])=>id),assetCount:refs.length,vacantStationStopped:needles[0].wheel.rotation.z===0,heldVisible:world.bundles.filter((b,i)=>i>=9&&b.visible).length}}};
H.start();
