import * as THREE from 'three';
import {solveArm} from './pose-math.js';
import {card,rect,ellipse,base,poly,layerRect,layerEll,D} from './art.js';
import {CHARACTERS,PALETTE as C} from './registry.js';
import {poseAt} from './state.js';

export function buildCharacter(H,id){
 const d=CHARACTERS[id];if(!d)throw Error(`Unknown character: ${id}`);
 const group=new THREE.Group();group.name=id;H.scene.add(group);
 const root=new THREE.Group();group.add(root);
 const skin=d.skin,hair='#373632',hairLight='#61574c',fw=d.face??.47;
 card(H,`${id}-torso`,[[-.5,1.25],[.5,1.25],[.54,2.35],[.33,2.58],[-.33,2.58],[-.54,2.35]],base(d.shirt,P=>{
  poly(P,[[-.45,1.3],[-.24,1.3],[-.24,2.46],[-.36,2.42]],d.accent);
  poly(P,[[-.32,2.56],[0,2.24],[.32,2.56],[.17,2.64],[-.17,2.64]],C.cream);
  poly(P,[[-.27,2.58],[-.05,2.28],[-.28,2.33],[-.43,2.5]],d.shirt);
  poly(P,[[.27,2.58],[.05,2.28],[.28,2.33],[.43,2.5]],d.shirt);
  layerRect(P,-.025,1.3,.05,.92,d.accent);
  for(let i=0;i<3;i++)layerEll(P,0,1.55+i*.25,.025,.025,C.cream);
  if(id!=='nhi'){layerRect(P,.16,1.96,.25,.25,d.accent);layerRect(P,.18,2.17,.21,.035,C.cream)}
 }),{parent:root});
 if(id==='lien')card(H,'lien-measuring-tape',[[-.31,2.54],[-.4,2.35],[-.38,1.61],[-.28,1.61],[-.3,2.35],[-.23,2.54]],base('#d8b16b',P=>{for(let y=1.7;y<2.4;y+=.1)layerRect(P,-.37,y,.055,.015,C.ink)}),{parent:root,z:.12,ppu:150});
 if(d.apron)card(H,`${id}-apron`,[[-.45,1.23],[.45,1.23],[.31,2.21],[-.31,2.21]],base('#c7c1a4',P=>{layerRect(P,-.28,1.48,.56,.39,'#a5ab8c');layerRect(P,-.03,1.49,.035,.38,C.cream);poly(P,[[-.31,2.2],[-.27,2.6],[-.19,2.6],[-.23,2.2]],C.cream);poly(P,[[.31,2.2],[.27,2.6],[.19,2.6],[.23,2.2]],C.cream)}),{parent:root,z:.12});
 const head=new THREE.Group();head.position.set(0,2.55,.12);root.add(head);
 card(H,`${id}-neck`,rect(.26,.35),base(skin),{parent:head,x:0,y:-.12,z:0});
 const back=d.hair==='bob'?[[-.57,.13],[-.59,.91],[-.36,1.25],[.29,1.25],[.57,.96],[.59,.17],[.3,.05],[-.29,.05]]:ellipse(fw+.09,.65,0,.65);
 card(H,`${id}-hair-back`,back,base(hair,P=>poly(P,ellipse(fw*.8,.5,-.08,.69),hairLight)),{parent:head,z:-.15});
 if(d.hair==='low-bun')card(H,`${id}-bun`,ellipse(.27,.25,-.48,.3),base(hair,P=>layerEll(P,-.5,.34,.16,.14,hairLight)),{parent:head,z:-.21});
 if(d.hair==='ponytail')card(H,`${id}-ponytail`,[[-.48,.91],[-.72,.94],[-.81,.7],[-.73,.21],[-.91,-.19],[-.55,-.08],[-.53,.39]],base(hair,P=>poly(P,[[-.68,.83],[-.69,.5],[-.62,.1],[-.75,-.06],[-.57,.1],[-.6,.65]],hairLight)),{parent:head,z:-.22});
 card(H,`${id}-face`,ellipse(fw,.57,0,.59),base(skin,P=>{
  layerEll(P,-fw*.7,.49,.08,.045,'#c28770');layerEll(P,fw*.7,.49,.08,.045,'#c28770');
  poly(P,[[.01,.65],[.08,.49],[-.035,.48]],'#ba8166');
 }),{parent:head,z:.04,ppu:150});
 const fringe=d.hair==='side-part'?[[-.49,.78],[-.53,1.07],[-.19,1.24],[.28,1.21],[.51,1.02],[.49,.82],[.21,1.03],[-.22,.9]]:d.hair==='crop'?[[-.5,.76],[-.55,1.03],[-.27,1.22],[.25,1.23],[.52,1.01],[.5,.76],[.34,.94],[.13,.86],[-.06,1.02],[-.27,.9]]:[[-.49,.76],[-.55,1.04],[-.3,1.22],[.23,1.24],[.51,1.03],[.48,.77],[.27,1.03],[.02,.91],[-.18,1.01],[-.35,.83]];
 card(H,`${id}-fringe`,fringe,base(hair,P=>poly(P,[[-.43,1.05],[-.22,1.17],[.15,1.15],[-.14,1.07]],hairLight)),{parent:head,z:.17,ppu:135});
 const faces={};
 for(const expression of ['neutral','focused','concerned']){
  const f=new THREE.Group();f.name=`${id}-expression-${expression}`;head.add(f);faces[expression]=f;
  for(const side of [-1,1]){
   card(H,`${id}-${expression}-eye-${side}`,ellipse(.032,.044,side*.17,.68),base(C.ink),{parent:f,z:.115,ppu:160});
   const eyebrow=expression==='concerned'?[[side*.1,.84],[side*.27,.79],[side*.27,.82],[side*.1,.88]]:expression==='focused'?[[side*.1,.81],[side*.27,.84],[side*.27,.86],[side*.1,.84]]:[[side*.1,.83],[side*.27,.83],[side*.27,.86],[side*.1,.86]];
   card(H,`${id}-${expression}-brow-${side}`,eyebrow,base(hair),{parent:f,z:.13,ppu:180});
  }
  const mouth=expression==='concerned'?[[-.1,.31],[0,.35],[.1,.31],[.1,.34],[0,.38],[-.1,.34]]:expression==='focused'?[[-.1,.34],[.1,.34],[.1,.36],[-.1,.36]]:[[-.1,.37],[0,.33],[.1,.37],[.1,.39],[0,.36],[-.1,.39]];
  card(H,`${id}-${expression}-mouth`,mouth,base('#815744'),{parent:f,z:.12,ppu:180});
 }
 if(d.glasses){for(const side of [-1,1])card(H,`${id}-glasses-${side}`,ellipse(.17,.125,side*.2,.67),base(C.ink),{parent:head,z:.21,ppu:180,thickness:.018,holes:[ellipse(.135,.09,side*.2,.67)]});panelBridge();function panelBridge(){card(H,`${id}-glasses-bridge`,[[-.04,.68],[.04,.68],[.04,.705],[-.04,.705]],base(C.ink),{parent:head,z:.21,ppu:180,thickness:.018})}}

 const arms={};
 for(const side of [-1,1]){
  const shoulder=new THREE.Group();shoulder.position.set(side*.65,2.35,.3);root.add(shoulder);
  card(H,`${id}-upper-${side}`,rect(.29,.77).map(([x,y])=>[x,y-.77]),base(d.shirt,P=>layerRect(P,-.14,-.76,.28,.1,d.accent)),{parent:shoulder,z:.025});
  card(H,`${id}-shoulder-cap-${side}`,ellipse(.17,.16,0,0),base(d.shirt),{parent:shoulder,z:.025});
  const elbow=new THREE.Group();elbow.position.y=-.82;shoulder.add(elbow);
  card(H,`${id}-elbow-cap-${side}`,ellipse(.135,.135,0,0),base(skin),{parent:elbow,z:.035});
  card(H,`${id}-forearm-${side}`,rect(.23,.68).map(([x,y])=>[x,y-.71]),base(skin,P=>layerRect(P,-.08,-.65,.05,.5,'#e5b691')),{parent:elbow,z:.045});
  const palm=new THREE.Group();palm.position.set(0,-.78,0);elbow.add(palm);
  card(H,`${id}-hand-${side}`,ellipse(.16,.18,0,0),base(skin,P=>poly(P,[[-.11,.03],[-.03,.07],[.05,.06],[.11,.01],[.1,-.02],[-.04,.02]],'#c68e70')),{parent:palm,z:.05,ppu:140});
  const hand=new THREE.Object3D();hand.position.set(0,-.78,0);elbow.add(hand);arms[side]={shoulder,elbow,palm,hand};
 }
 const legs=[];
 for(const side of [-1,1]){
  const hip=new THREE.Group();hip.position.set(side*.29,1.34,-.1);root.add(hip);
  card(H,`${id}-thigh-${side}`,rect(.35,.62).map(([x,y])=>[x,y-.62]),base(d.trousers,P=>layerRect(P,.07,-.6,.035,.55,'#89918b')),{parent:hip});
  const knee=new THREE.Group();knee.position.y=-.6;hip.add(knee);
  card(H,`${id}-shin-${side}`,rect(.32,.57).map(([x,y])=>[x,y-.57]),base(d.trousers,P=>layerRect(P,.06,-.55,.035,.5,'#89918b')),{parent:knee,z:.01});
  card(H,`${id}-shoe-${side}`,ellipse(.22,.105,.03,-.61),base('#4b4940',P=>layerRect(P,-.13,-.57,.29,.035,'#b7ac8c')),{parent:knee,z:.11});legs.push({hip,knee});
 }
 group.scale.setScalar(d.height/3.8);
 function rotation(v){const y=v.clone().normalize().negate(),f=new THREE.Vector3(0,.35,1),x=new THREE.Vector3().crossVectors(y,f).normalize(),z=new THREE.Vector3().crossVectors(x,y).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}
 function setPose(name='stand',t=0){
  const p=poseAt(name,t);root.position.y=p.seat;root.rotation.z=p.lean;head.rotation.z=p.nod;
  for(const [key,f]of Object.entries(faces))f.visible=key===p.expression;
  for(const {hip,knee}of legs){hip.rotation.x=p.seat? -Math.PI/2:0;knee.rotation.x=p.seat?Math.PI/2:0}
  for(const side of [-1,1]){const a=arms[side],target=new THREE.Vector3(...(side===1?p.right:p.left)).sub(a.shoulder.position);const r=solveArm(target.toArray(),side),e=new THREE.Vector3(...r.elbow),v=new THREE.Vector3(...r.end);a.shoulder.quaternion.copy(rotation(e));a.elbow.quaternion.copy(a.shoulder.quaternion).invert().multiply(rotation(v.sub(e)));a.palm.quaternion.copy(a.shoulder.quaternion).multiply(a.elbow.quaternion).invert()}
  group.updateMatrixWorld(true);return p;
 }
 setPose();return {id,group,root,head,arms,faces,setPose,hand(side=1){group.updateMatrixWorld(true);return arms[side].hand.getWorldPosition(new THREE.Vector3())}};
}
