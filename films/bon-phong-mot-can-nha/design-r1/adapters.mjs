import {evaluate} from '../pilot-r2/motion.mjs';
import {applyCamera} from '../../../runtime/camera/shot.mjs';
import {assemble} from './assembly.mjs';
import {layout,actorSpace,shotSpace,toWorld,contactSpaces,validateTimeline} from './layout.mjs';

export function mapEvaluatedFrame(state){
 if(state.coordinateSpace!==undefined)throw Error('Expected legacy world frame');
 const cameraSpace=shotSpace(state.shot,state.frame),mapped=structuredClone(state);
 const ids=Object.keys(state.characters);
 if(ids.length!==5||['vy','quynh','thu','friend1','friend2'].some(id=>!Object.hasOwn(state.characters,id)))throw Error('Unsupported character set');
 for(const [id,v] of Object.entries(state.characters)){
  const space=actorSpace(id,state.frame),out=mapped.characters[id];
  out.position=toWorld(space,v.position);
  out.worldHands=Object.fromEntries(Object.entries(v.worldHands).map(([side,p])=>[side,toWorld(space,p)]));
  if(v.worldFeet)out.worldFeet=v.worldFeet.map(p=>toWorld(space,p));
 }
 mapped.camera.pos=toWorld(cameraSpace,state.camera.pos);mapped.camera.target=toWorld(cameraSpace,state.camera.target);
 // Desk, chairs and door are room children: their evaluated coordinates stay local.
 mapped.cup=toWorld('kitchen',state.cup);
 if(state.phone)mapped.phone=toWorld('guestroom',state.phone);
 mapped.contacts=state.contacts.map(c=>{
  if(!Object.hasOwn(contactSpaces,c.label))throw Error('Unknown contact: '+c.label);
  const space=contactSpaces[c.label];if(space!==actorSpace(c.actor,state.frame))throw Error('Contact ownership mismatch: '+c.label);
  return {...c,target:toWorld(space,c.target)};
 });
 mapped.coordinateSpace='canonical-world';mapped.layoutId=layout.id;
 return mapped;
}
function createAdapter(H,profile,timeline){
 validateTimeline(timeline);
 const assembled=assemble(H,profile),a=assembled.assets;
 return {...assembled,applyFrame(frame){
  const state=mapEvaluatedFrame(evaluate(frame,timeline));
  for(const key of ['desk','solid','wicker','cup'])a[key].position.set(...state[key]);
  a.door.rotation.y=-state.door;a.phone.visible=!!state.phone;if(state.phone)a.phone.position.set(...state.phone);
  a.root.updateWorldMatrix(true,true);
  for(const [id,c] of Object.entries(a.characters)){
   const v=state.characters[id];c.g.position.set(...v.position);c.g.rotation.y=v.yaw;c.g.visible=v.visible;
   c.g.updateWorldMatrix(true,false);
   const pose=structuredClone(v.pose);
   for(const [side,target] of Object.entries(v.worldHands))pose[side]=c.g.worldToLocal(new H.THREE.Vector3(...target)).toArray();
   if(v.worldFeet)pose.feet=v.worldFeet.map(p=>c.g.worldToLocal(new H.THREE.Vector3(...p)).toArray());
   c.pose(pose);
  }
  a.root.updateWorldMatrix(true,true);applyCamera(H,state.camera);H.camera.updateWorldMatrix(true,false);
  return state;
 }};
}
export function createPreviewAdapter(H,profile,timeline){return createAdapter(H,profile,timeline);}
export function createProductionAdapter(H,profile,timeline){return createAdapter(H,profile,timeline);}
