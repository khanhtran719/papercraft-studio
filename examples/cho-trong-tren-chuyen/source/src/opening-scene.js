import * as THREE from 'three';
import {paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {createHarness} from '../vendor/papercraft/harness.js';
import {registry,STATIONS} from './registry.js';
import {buildCharacter} from './characters.js';
import {buildWorkshop} from './environment.js';
import {clipboard} from './props.js';
import {openingProps} from './opening-props.js';
import {makeTimeline} from './opening-timeline.js';

const meta=await(await fetch('./opening/timeline.json')).json(),film=makeTimeline(meta);
const H=createHarness({autoOpen:false,roam:true,ground:'#c4c7bd',stock:'#f4eddb',bounds:{x0:-52,x1:52,z0:-44,z1:45},view:{yaw:12,pitch:35,dist:35,fov:29,target:[0,2,0]},light:{key:'#fff0d7',keyIntensity:2.8,keyDir:[-.75,1,.5],fill:'#d6e5ee',fillIntensity:.8,skyIntensity:.35,leak:'#63746f',shadowExtent:32,mapSize:4096,distance:90,maxPenumbra:.65},lens:{focusBand:.7,ramp:.34,maxBlur:5,exposure:.87,saturation:.88,greenDesat:.02,tint:[1.02,1,.98],aoTint:'#63746f',haze:'#d1d6c8',hazeStart:50,hazeEnd:110,hazeAmount:.07,grain:0,vignette:.04}});
Object.assign(H.paper,paperTextures(H.renderer,{color:'#f4f1e6',seed:41,unitsPerTile:5,fibres:.18,mottle:.008,normalStrength:.22}));
const R=registry(),world=buildWorkshop(H,R);world.setState('opening');
// Fictional earlier company: use anonymous coworkers, not the later named staff.
const actors=Object.fromEntries(['lien','worker1','worker2','worker3','worker4','worker5'].map(id=>[id,R.add(id,buildCharacter(H,id))]));
const props=openingProps(H,R),board=R.add('opening-foreman-board',clipboard(H,'opening-foreman-board'));
const machineParts=world.machines.map(m=>({needle:m.getObjectByName(m.name+'-needle'),wheel:m.getObjectByName(m.name+'-wheel')}));
// Duplicate background extras are made once and retain their own instance IDs.
for(const [id,variant]of [['background-a','worker2'],['background-b','worker3']])actors[id]=R.add(id,buildCharacter(H,variant));
const refs=R.entries();
const assignments=[['lien',5],['worker2',0],['worker3',1],['background-a',2],['background-b',3]];
let state=film.at(0);
function face(actor,expression){for(const [id,f]of Object.entries(actor.faces))f.visible=id===expression;}
function update(t){
 state=film.at(t);t=state.time;
 for(const a of Object.values(actors)){a.group.visible=true;a.group.position.set(0,.035,0);a.group.rotation.set(0,0,0);a.setPose('stand',t)}
 for(const [id,index]of assignments){const a=actors[id],s=STATIONS[index];a.group.position.set(s.x,.035,s.z-.95);a.setPose('sew',t+index*.24);}
 const worker=actors.worker1;worker.group.position.set(state.workerX,.035,3.75);worker.setPose(state.workerPose,state.workerPhase);if(state.concerned)face(worker,'concerned');
 const foreman=actors.worker4;foreman.group.position.set(.65,.035,2);foreman.setPose(state.foremanPoint?'point':'stand',t);foreman.head.rotation.z=-.045;
 board.position.copy(foreman.hand(-1));board.position.y-=.55;board.rotation.set(0,0,.07);board.scale.setScalar(.72);
 const packer=actors.worker5;packer.group.position.set(13.65,.035,3);packer.setPose('stand',t);packer.head.rotation.z=.035*Math.sin(t*.65);face(packer,'concerned');
 actors.lien.head.rotation.z=.045+.015*Math.sin(t*.8);if(t>=meta.cues[10].start){face(actors.lien,'concerned');actors.lien.head.rotation.z=-.045+.012*Math.sin(t*.8);}
 props.upper.position.x=-10.34+state.fabricOffset;
 for(let i=0;i<machineParts.length;i++){
  const active=[0,1,2,3,5,6,7].includes(i),phase=i===6?state.needleOldPhase:i===7?state.needleNewPhase:t+i*.21;
  const {needle,wheel}=machineParts[i];needle.position.y=1.6+(active?.026*Math.sin(phase*26):0);wheel.rotation.z=active?phase*2.5:0;
 }
 H.scene.updateMatrixWorld(true);
}
H.onStep(update);H.onRestart(()=>update(0));
H.setCameraController((t,dt,ctx)=>{const s=film.at(t);ctx.camera.near=.1;ctx.camera.updateProjectionMatrix();ctx.camera.position.set(...s.camera.position);ctx.target.set(...s.camera.target);ctx.camera.lookAt(ctx.target);ctx.setFocus(...s.camera.target);});
window.openingFilm={meta,shots:film.shots,diagnostics(){return {time:state.time,shot:state.shot,identityStable:refs.every(([id,ref])=>R.get(id)===ref),actorCount:Object.keys(actors).length,workerX:actors.worker1.group.position.x,workerStation:state.workerStation,workerPose:state.workerPose,needleOldPhase:state.needleOldPhase,needleNewPhase:state.needleNewPhase,fabricOffset:state.fabricOffset,camera:state.camera,cameraNear:H.camera.near,hand:actors.lien.hand(1).toArray(),assetIds:R.entries().map(([id])=>id)}}};
H.start();
