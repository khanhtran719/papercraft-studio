import * as THREE from 'three';
import {paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {createHarness} from '../vendor/papercraft/harness.js';
import {registry,CHARACTERS,PRINCIPALS,POSES,STATIONS,VERSION} from './registry.js';
import {buildCharacter} from './characters.js';
import {buildWorkshop} from './environment.js';
import {panel} from './art.js';
import {group,machine,bundle,shirt,phone,label} from './props.js';

const H=createHarness({autoOpen:false,roam:true,ground:'#c4c7bd',stock:'#f4eddb',bounds:{x0:-52,x1:52,z0:-44,z1:45},view:{yaw:22,pitch:42,dist:65,fov:29,target:[0,1,0]},light:{key:'#f3f3e8',keyIntensity:2.65,keyDir:[-.75,1,.5],fill:'#d6e5ee',fillIntensity:.8,skyIntensity:.35,leak:'#63746f',shadowExtent:32,mapSize:4096,distance:90,maxPenumbra:.65},lens:{focusBand:.64,ramp:.31,maxBlur:6,exposure:.87,saturation:.9,greenDesat:.02,tint:[1.01,1,1],aoTint:'#63746f',haze:'#d1d6c8',hazeStart:50,hazeEnd:110,hazeAmount:.07,grain:.004,vignette:.02}});
Object.assign(H.paper,paperTextures(H.renderer,{color:'#f4f1e6',seed:41,unitsPerTile:5,fibres:.18,mottle:.008,normalStrength:.22}));
const R=registry(),world=buildWorkshop(H,R),actors=Object.fromEntries(Object.keys(CHARACTERS).map(id=>[id,R.add(id,buildCharacter(H,id))]));
const studioFloor=panel(H,'studio-floor',110,110,'#d2d9ce',{y:.012,z:55,rx:-Math.PI/2,ppu:8},P=>{});
const studio=group(H,'studio'),demoMachine=R.add('demo-machine',machine(H,'demo-machine',{parent:studio}));
const heldShirt=R.add('sample-shirt',shirt(H,'sample-shirt')),heldBundle=R.add('carry-bundle',bundle(H,'carry-bundle')),heldPhone=R.add('lien-phone',phone(H,'lien-phone'));
const nameLabels=PRINCIPALS.map((id,i)=>{const l=label(H,'name-'+id,2.2,.5,CHARACTERS[id].name,{x:(i-2)*3.2,y:.05,z:1.1});return l});
const actorNames=Object.keys(actors),initialRefs=new Map(R.entries());
let selection={view:'overview',mode:'balanced',pose:'stand',actor:'lien'},time=0;
const cameras={overview:{pos:[26,32,43],target:[-.2,1.1,.1]},plan:{pos:[0,62,7],target:[0,0,.2]},cast:{pos:[.6,10.7,20.4],target:[0,1.85,0]},portrait:{pos:[1.5,7,11.7],target:[0,1.8,0]},pose:{pos:[3,8,13],target:[0,1.5,.1]},station:{pos:[7,9,13],target:[0,1.3,0]},qc:{pos:[21,13,21],target:[12.2,1.3,2.7]}};
function held(prop,a,kind){const l=a.hand(-1),r=a.hand(1),mid=l.clone().add(r).multiplyScalar(.5);prop.position.copy(mid);prop.rotation.set(0,a.group.rotation.y,0);prop.scale.setScalar(a.group.scale.x);if(kind==='shirt'){const local=r.clone().sub(l).applyAxisAngle(new THREE.Vector3(0,1,0),-a.group.rotation.y);prop.rotation.z=Math.atan2(local.y,local.x);prop.scale.multiplyScalar(l.distanceTo(r)/(.96*a.group.scale.x))}if(kind==='bundle')prop.position.y-=.2*a.group.scale.x;if(kind==='phone'){prop.position.copy(r);prop.rotation.z=-.12}}
function update(t){
 time=t;const {view,mode,pose,actor}=selection,isWorld=['overview','plan','qc'].includes(view);
 world.root.visible=isWorld;studioFloor.visible=!isWorld;studio.visible=!isWorld&&['pose','station'].includes(view)&&pose==='sew';demoMachine.visible=studio.visible;
 nameLabels.forEach(l=>l.visible=view==='cast');heldShirt.visible=false;heldBundle.visible=false;heldPhone.visible=false;
 for(const a of Object.values(actors)){a.group.visible=false;a.group.rotation.set(0,0,0);a.group.position.set(0,.035,0);a.setPose('stand',t)}
 if(isWorld){const s=world.setState(mode);
  const assign=[['thu',0],['worker1',1],['worker2',2],['worker3',5],['worker4',6],['worker5',7]];
  for(const [id,index]of assign){const a=actors[id],station=STATIONS[index];a.group.position.set(station.x,.035,station.z-.95);a.group.visible=id!=='worker5'||s.workerCount===7;a.setPose('sew',t+index*.25)}
  actors.lien.group.visible=true;actors.lien.group.position.set(1.5,.035,7);actors.lien.setPose(mode==='crisis'?'phone':'point',t);
  actors.hoa.group.visible=true;actors.hoa.group.position.set(11,.035,6.8);actors.hoa.setPose('inspect',t);heldShirt.visible=true;held(heldShirt,actors.hoa,'shirt');
  if(mode==='crisis'){heldPhone.visible=true;held(heldPhone,actors.lien,'phone')}
 }else if(view==='cast'){PRINCIPALS.forEach((id,i)=>{const a=actors[id];a.group.visible=true;a.group.position.x=(i-2)*3.2})}
 else {const a=actors[actor];a.group.visible=true;a.setPose(pose,t);if(pose==='sew'){a.group.position.z=-.95;demoMachine.position.set(0,0,0)}if(pose==='inspect'){heldShirt.visible=true;held(heldShirt,a,'shirt')}if(pose==='carry'){heldBundle.visible=true;held(heldBundle,a,'bundle')}if(pose==='phone'){heldPhone.visible=true;held(heldPhone,a,'phone')}}
 for(const m of [...world.machines,demoMachine]){const needle=m.getObjectByName(m.name+'-needle'),wheel=m.getObjectByName(m.name+'-wheel');if(needle)needle.position.y=1.6+.025*Math.sin(t*26);if(wheel)wheel.rotation.z=t*2.5}
 H.scene.updateMatrixWorld(true);
}
H.onStep(update);H.onRestart(()=>update(0));H.setCameraController((t,dt,{camera,target,setFocus})=>{const c=cameras[selection.view]??cameras.overview;camera.position.set(...c.pos);target.set(...c.target);camera.lookAt(target);setFocus(...c.target)});
function select(next){const n={...selection,...next};if(!Object.hasOwn(cameras,n.view))throw Error('Unknown view');if(!Object.hasOwn(actors,n.actor))throw Error('Unknown actor');if(!POSES.includes(n.pose))throw Error('Unknown pose');world.setState(n.mode);selection=n;update(time);if(window.__papercraft)window.__papercraft.step(0,30);document.querySelector('#status')?.replaceChildren(document.createTextNode(`${VERSION} · ${n.view} · ${n.mode} · ${CHARACTERS[n.actor].name} / ${n.pose}`));}
function diagnostics(){const visible=actorNames.filter(id=>actors[id].group.visible);const gripErrors=[];if(heldShirt.visible){const owner=['overview','qc','plan'].includes(selection.view)?actors.hoa:actors[selection.actor];const points=heldShirt.userData.grips.map(p=>heldShirt.localToWorld(new THREE.Vector3(...p)));gripErrors.push(points[0].distanceTo(owner.hand(-1)),points[1].distanceTo(owner.hand(1)))}return {version:VERSION,selection,time,assetIds:R.entries().map(([id])=>id),identityStable:[...initialRefs].every(([id,ref])=>R.get(id)===ref),visibleActors:visible,workerCount:visible.filter(id=>id!=='lien'&&!['dung','nhi'].includes(id)).length,gripErrors,handPositions:Object.fromEntries(visible.map(id=>[id,{left:actors[id].hand(-1).toArray(),right:actors[id].hand(1).toArray()}]))}}
window.assetLab={select,diagnostics};
H.start();select({});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>select({view:b.dataset.view}));
document.querySelector('#mode')?.addEventListener('change',e=>select({mode:e.target.value}));
document.querySelector('#actor')?.addEventListener('change',e=>select({actor:e.target.value,view:'portrait',pose:'stand'}));
document.querySelector('#pose')?.addEventListener('change',e=>select({pose:e.target.value,view:'pose'}));
