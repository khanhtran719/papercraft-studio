// Film-owned artwork: paper construction and layered rig are shared runtime APIs.
import * as THREE from 'three';
import {makeCard,paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {shade} from 'papercraft/lib/paperkit-2d.js';
import {rect,ellipse,createPaperTools} from '/runtime/assets/paper.mjs';
import {createLayeredRig} from '/runtime/characters/layered-rig.mjs';
import {createRegistry} from '/runtime/assets/registry.mjs';
export function buildAssets(H,profile){
 const [cream,ink,vyColor,sage,wall]=profile.color.palette;
 const {card,panel,box,label,foldedSides}=createPaperTools({THREE,makeCard,paperTextures,shade},H,{seed:15015,texture:{color:'#F4EDDC',seed:15015,unitsPerTile:4,normalStrength:.18,fibres:.18,mottle:.006},thickness:.035,edgeWidth:.0045,pxPerUnit:100,normalScale:.065,tone:.006,labelColor:cream,labelInk:ink});
 const root=new THREE.Group();H.scene.add(root);
 function group(parent,name,x=0,y=0,z=0){const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;}
 function character(id,color,skin,hairStyle){
  const g=group(root,id),torso=group(g,id+'-torso');
  const outline=[[-.36,1.58],[.37,1.58],[.42,2.67],[.25,2.88],[-.22,2.88],[-.42,2.67]];
  const rear=P=>{P.fill(color);P.layer([[-.37,2.65],[.36,2.65],[.21,2.82],[-.2,2.82]],shade(color,-.12),{depth:.15});P.layer([[-.035,1.63],[.035,1.63],[.03,2.6],[-.03,2.6]],shade(color,.1),{depth:.08});};
  const front=card(torso,outline,color,0,0,.015,P=>{P.layer([[-.35,1.6],[-.15,1.6],[-.17,2.72],[-.3,2.7]],shade(color,-.15),{depth:.15});P.layer([[-.15,2.85],[0,2.66],[.17,2.85]],id==='thu'?shade(color,.15):cream,{depth:.12});P.layer([[.09,1.65],[.14,1.65],[.14,2.65],[.09,2.65]],shade(color,.18),{depth:.08});P.layer([[.19,2.24],[.33,2.24],[.33,2.42],[.19,2.42]],shade(color,.1),{depth:.13});},null,rear);
  card(torso,outline,color,0,0,-.16,rear,null,rear);foldedSides(torso,outline,-.002,-.145,shade(color,-.07));
  panel(torso,.19,.25,skin,0,2.8,.02);
  const legs=[],knees=[];
  for(const side of [-1,1]){
   const leg=group(g,id+'-leg',side*.18,1.62,-.025);legs.push(leg);
   box(leg,.27,.78,.17,'#464A50',0,-.78,0);
   const knee=group(leg,id+'-knee',0,-.78,0);knees.push(knee);box(knee,.24,.75,.15,'#41464D',0,-.75,0);
   box(knee,.29,.09,.42,'#705B4B',0,-.84,.08);
  }
  const head=group(torso,id+'-head',0,3.18,.025),hair='#423C38';
  const headShape=[[-.27,.15],[-.22,.32],[0,.37],[.23,.3],[.29,.1],[.25,-.2],[.12,-.31],[-.09,-.33],[-.23,-.19]];
  const back=P=>{P.fill(hair);P.layer([[-.23,.16],[-.15,.30],[.1,.31],[.24,.17],[.15,.2],[-.1,.22]],hairStyle==='grey'?'#929083':'#635247',{depth:.12});};
  card(head,headShape,hair,0,0,-.15,back,null,back);foldedSides(head,headShape,-.01,-.135,hair);
  card(head,headShape,skin,0,0,.015,P=>{P.layer([[-.26,.08],[-.2,-.17],[-.07,-.3],[.07,-.3],[-.12,-.14],[-.12,.12]],shade(skin,-.13),{depth:.1});P.layer([[.04,.02],[.10,-.1],[.035,-.12]],shade(skin,-.17),{depth:.08});},null,back);
  const hairOutline=hairStyle==='bob'?[[-.31,-.29],[-.34,.1],[-.25,.34],[.05,.42],[.3,.29],[.34,-.28],[.25,-.24],[.23,.16],[.09,.28],[-.11,.15],[-.23,.12],[-.24,-.3]]:[[-.3,.02],[-.3,.25],[-.11,.43],[.18,.37],[.30,.2],[.27,-.03],[.18,.16],[.03,.22],[-.13,.12],[-.25,.1]];
  card(head,hairOutline,hair,0,0,.065,P=>P.layer([[-.22,.25],[-.1,.34],[.15,.29],[.22,.2],[.05,.26],[-.12,.22]],hairStyle==='grey'?'#929083':'#655044',{depth:.1}));
  if(hairStyle!=='bob')card(head,ellipse(.16,.18),hair,.22,-.08,-.21,back,null,back);
  const eyes=[],brows=[];
  for(const side of [-1,1]){
   const eye=group(head,'eye',side*.12,.015,.087);card(eye,ellipse(.052,.029),cream);eyes.push(card(eye,ellipse(.022,.028),ink,0,0,.025));
   brows.push(card(head,[[-.058,0],[.055,.01],[.05,.029],[-.052,.023]],hair,side*.12,.105,.10));
   card(head,ellipse(.048,.075),skin,side*.275,-.035,-.015);
  }
  const mouth=card(head,[[-.068,0],[0,-.018],[.07,.004],[.03,-.032],[-.04,-.025]],'#81564B',.015,-.18,.095);
  const questioningMouth=card(head,[[-.065,0],[.055,.006],[.057,.021],[-.06,.017]],'#81564B',.015,-.18,.097);
  if(id==='quynh'){
   for(const side of [-1,1])card(head,rect(.14,.10),ink,side*.12,-.036,.13,null,[[[-.055,.018],[-.055,.085],[.055,.085],[.055,.018]]]);panel(head,.08,.015,ink,0,.014,.135);
  }
  const arms={};
  for(const side of [-1,1]){
   const shoulder=new THREE.Vector3(side*.38,2.63,.025),upper=group(g,'upper'),fore=group(g,'fore');
   card(upper,rect(.23,.63),color);card(fore,rect(.17,.62),skin);const hand=card(g,ellipse(.095,.125),skin);arms[side]={shoulder,upper,fore,hand};
  }
  const rig=createLayeredRig(THREE,{arms,head,eyes,brows,mouth,questioningMouth,legs},{upperLength:.63,foreLength:.62,minReach:.03,maxReach:1.245,handOffset:0,eyeTravel:.025,browAngle:.2,mouthAngle:.08,smileThreshold:.6,defaultPose:{left:[-.48,1.47,.12],right:[.48,1.47,.12],headYaw:0,headTilt:0,gaze:0,concern:0,smile:0,stride:0}});
  function pose(p){rig.pose(p);const sit=p.seated||0;legs.forEach((l,i)=>{l.rotation.set(-sit*Math.PI/2+(i? -1:1)*(p.stride||0)*(1-sit),0,0);knees[i].rotation.set(sit*Math.PI/2,0,0);
    if(p.feet){
     const hip=l.position.clone(),end=new THREE.Vector3(...p.feet[i]),dir=end.clone().sub(hip),d=dir.length();
     if(d>1.62||d<.06)throw new Error('unreachable stair foot '+d);
     dir.normalize();const along=(.78*.78-.84*.84+d*d)/(2*d),bend=new THREE.Vector3(0,0,1).addScaledVector(dir,-dir.z).normalize();
     const knee=hip.clone().addScaledVector(dir,along).addScaledVector(bend,Math.sqrt(Math.max(0,.78*.78-along*along)));
     const upQ=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),knee.clone().sub(hip).normalize());
     const lowQ=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),end.clone().sub(knee).normalize());
     l.quaternion.copy(upQ);knees[i].quaternion.copy(upQ.clone().invert().multiply(lowQ));
    }
   });}
  pose({});return {id,g,head,torso,arms,legs,knees,pose,anchor:rig.anchor,footAnchor:i=>knees[i].localToWorld(new THREE.Vector3(0,-.84,0)).toArray()};
 }
 const characters={vy:character('vy',vyColor,'#C99C7D','tied'),quynh:character('quynh','#B59B69','#D5AF91','bob'),thu:character('thu','#74816A','#BA9276','grey'),friend1:character('friend1','#9B7C6D','#C49D82','bob'),friend2:character('friend2','#71868E','#C8A487','tied')};
 const room=group(root,'guestroom'),kitchen=group(root,'kitchen',24,0,0);
 function floor(parent,color){const p=panel(parent,60,60,color,0,.015,30);p.rotation.x=-Math.PI/2;for(let i=-9;i<10;i++){const q=panel(parent,.018,22,shade(color,-.12),i*.75,.04,12);q.rotation.x=-Math.PI/2;}}
 floor(room,'#B6A087');floor(kitchen,'#B9AD96');
 function plant(parent,x,y,z,scale=1){const pot=group(parent,'plant',x,y,z);pot.scale.setScalar(scale);box(pot,.5,.49,.5,'#A97C60',0,0,0);for(let i=0;i<6;i++){const l=card(pot,[[-.08,0],[-.22,.28],[-.14,.57],[0,.68],[.19,.42],[.09,.12]],i%2?'#718872':'#526E5D',Math.cos(i*2.4)*.12,.4,Math.sin(i*2.4)*.12);l.rotation.z=Math.sin(i*2.4)*.65;l.rotation.y=i*.7;}return pot;}
 function windowSet(parent,x,y,z,w=3){box(parent,w+.3,2.65,.2,sage,x,y,z);panel(parent,w,2.35,'#A8B3AA',x,y+.14,z+.12);for(const s of [-1,1])box(parent,.10,2.5,.12,cream,x+s*w/2,y+.09,z+.20);box(parent,w,.10,.12,cream,x,y+1.3,z+.2);box(parent,.08,2.5,.12,cream,x,y+.09,z+.2);for(let i=0;i<3;i++){const tree=card(parent,[[-.4,0],[.4,0],[.3,.6],[0,1.8],[-.3,.65]],['#879C8C','#778B7D','#9BA797'][i],x-1+i*.9,y+.17,z+.15);tree.scale.setScalar(.65+i*.1);}box(parent,w+.7,.12,.48,'#917B62',x,y-.08,z+.13);}
 panel(room,24,8,wall,0,0,-4.8);box(room,.14,8,16,wall,-7,0,2);box(room,.14,8,16,wall,7,0,2);box(room,14,.18,.14,sage,0,.12,-4.62);
 windowSet(room,2.8,1.65,-4.55,3.4);for(const x of [.75,4.75]){const c=panel(room,.65,3.9,'#E3D9C2',x,1.35,-4.23);c.rotation.y=x<2?.12:-.12;}
 // Bed and linen occupy the left/rear layer; room is complete at oblique camera angles.
 box(room,2.5,.7,3.4,'#897665',-3.4,0,-1.9);box(room,2.55,.27,3.45,cream,-3.4,.7,-1.9);box(room,2.58,.06,1.55,sage,-3.4,.98,-.85);box(room,2.6,1.5,.12,'#82745E',-3.4,0,-3.6);box(room,1.7,.22,.65,'#E9E1CD',-3.4,1,-3.03);
 box(room,1.05,1.15,.85,'#A08B6F',-5.35,0,-2.8);plant(room,-5.3,1.16,-2.8,.7);label(room,'PHÒNG 02',1.0,.25,-4.5,3.4,-4.65,wall,ink);
 const curtain=panel(room,.75,4.0,'#DBCFB6',-6.75,.1,1);curtain.rotation.y=Math.PI/2;
 // Door is a hinged folded volume attached once; open doorway is on back-left partition.
 const door=group(room,'door',-5.8,0,1.0);box(door,1.55,3.85,.12,sage,.775,0,0);for(const y of [.5,2.05])panel(door,1.18,1.25,'#829488',.775,y,.074);box(door,.15,.08,.14,'#B29A65',1.37,1.63,.14);
 const jamb=group(room,'door-jamb',-5.8,0,1);for(const x of [-.12,1.7])box(jamb,.14,4.1,.25,cream,x,0,0);box(jamb,1.95,.15,.25,cream,.79,4,0);
 const desk=group(room,'desk',1.6,0,.5);box(desk,2.8,.13,1.3,'#BAA27F',0,1.6,0);for(const a of [-1,1])for(const b of [-1,1])box(desk,.12,1.6,.12,'#776854',a*1.19,0,b*.48);box(desk,2.4,.25,.85,'#A68D6B',0,1.32,-.08);
 const laptop=group(desk,'laptop',0,1.74,0);box(laptop,1.06,.055,.7,'#647372',0,0,0);const lid=group(laptop,'lid',0,.05,.30);lid.rotation.x=.13;card(lid,rect(1.06,.70),'#697B76',0,0,0,null,null,P=>{P.fill('#7B8B82');P.layer(ellipse(.09,.09,.35),cream,{depth:.08});});panel(lid,.93,.58,'#CFD4C5',0,.06,-.04).rotation.y=Math.PI;for(let i=0;i<3;i++)panel(lid,.7,.025,'#889A91',0,.2+i*.11,-.065).rotation.y=Math.PI;
 box(desk,.38,.06,.5,'#8B6E59',.97,1.74,-.1);plant(room,5.8,0,-2,.9);
 function chair(parent,id,color){const g=group(parent,id);box(g,.9,.1,.86,color,0,1.01,0);for(const a of [-1,1])for(const b of [-1,1])box(g,.075,1.02,.075,shade(color,-.1),a*.36,0,b*.33);for(const x of [-.37,.37])box(g,.07,1.25,.075,color,x,1,-.35);box(g,.82,.5,.10,color,0,1.7,-.35);panel(g,.68,.3,shade(color,.13),0,1.8,-.29);return g;}
 const solid=chair(room,'chair-solid','#867A62'),wicker=chair(room,'chair-wicker','#C1A47C');for(const x of [-.26,-.09,.09,.26])panel(wicker,.025,.45,'#E0CC9F',x,1.73,-.28);
 // A service tray and neatly folded towel belong to the adjacent-room job.
 const service=group(room,'service',-4,0,2.8);box(service,1.3,1.25,.8,sage,0,0,0);const towel=box(service,.76,.1,.5,cream,0,1.25,0);
 const phone=group(root,'phone');box(phone,.27,.46,.045,ink,0,-.23,0);panel(phone,.23,.36,'#B7C9B9',0,-.18,.027);
 // Kitchen: stairs, doorway and family table share one spatial layout.
 panel(kitchen,28,8,'#D6C5AB',0,0,-4.6);box(kitchen,.15,8,17,'#C9BBA5',-8,0,2);box(kitchen,.15,8,17,'#C9BBA5',8,0,2);
 windowSet(kitchen,3.5,2,-4.45,3.2);box(kitchen,3.3,1.65,1.2,'#8E9A81',-3.8,0,-3.5);for(const x of [-4.6,-3.2])panel(kitchen,1.23,1.3,'#A0AA93',x,.18,-2.87);
 for(const y of [2.25,3.3]){box(kitchen,3.4,.12,.7,'#A28D71',-3.8,y,-3.6);for(let i=0;i<4;i++)box(kitchen,.25,.3,.23,['#E3DAC6','#B5986F','#9BA38C','#C4B395'][i],-4.95+i*.7,y+.12,-3.4);}
 const table=group(kitchen,'family-table',1.9,0,.5);box(table,3.4,.14,1.7,'#B39C78',0,1.55,0);for(const a of [-1,1])for(const b of [-1,1])box(table,.14,1.55,.14,'#7E6B53',a*1.4,0,b*.65);
 const familyChairs=[chair(kitchen,'thu-chair','#7C8C76'),chair(kitchen,'friend1-chair','#8E846F'),chair(kitchen,'friend2-chair','#8D8677')];familyChairs[0].position.set(.4,0,-.4);familyChairs[1].position.set(2.35,0,-.6);familyChairs[2].position.set(4,0,.3);familyChairs[2].rotation.y=-.5;
 for(const [x,z] of [[1.4,.3],[2.5,.6],[3.25,.3]]){box(kitchen,.28,.25,.25,cream,x,1.69,z);}
 box(kitchen,.56,.48,.52,'#A69E7F',2,1.69,.5);card(kitchen,ellipse(.14,.2),cream,2.33,1.93,.5,null,[[[-.07,-.11],[-.07,.11],[.07,.11],[.07,-.11]]]);
 const cup=group(root,'cup');box(cup,.24,.25,.24,cream,0,0,0);card(cup,rect(.13,.16),cream,.16,.05,0,null,[[[-.04,.03],[-.04,.13],[.04,.13],[.04,.03]]]);
 // Only lower stair flight is seen; fixed treads and open supports, no ramp hiding foot contacts.
 for(let i=0;i<6;i++){box(kitchen,.72,.09,1.3,'#A18E72',-6.2+i*.58,(5-i)*.24,1.8);for(const z of [1.23,2.37])box(kitchen,.07,(5-i)*.24+.08,.07,'#79694F',-6.2+i*.58,0,z);}
 box(kitchen,.17,4.4,.3,sage,-1.7,0,.45);box(kitchen,.17,4.4,.3,sage,-1.7,0,3.8);box(kitchen,.3,.16,3.6,sage,-1.7,4.3,2.13);plant(kitchen,5.8,0,-1.7,1.2);plant(kitchen,-6.6,0,-2,.8);
 label(kitchen,'THÁNG TƯ',1.15,.35,-.6,3.3,-4.42,cream,ink);
 // Domestic work surfaces make the kitchen legible beyond the family table.
 box(kitchen,2.7,1.55,1.15,'#9AA087',5.0,0,-3.6);box(kitchen,2.85,.12,1.2,'#D0C3A8',5.0,1.55,-3.6);
 box(kitchen,.8,.07,.65,'#6D7C74',4.6,1.67,-3.6);box(kitchen,.08,.5,.09,'#9D9D88',4.6,1.7,-3.9);
 for(const x of [4.2,5.0,5.8])box(kitchen,.28,.40,.27,'#B4996F',x,1.7,-3.4);
 box(kitchen,1.5,1.7,.8,'#A18F72',-1.5,0,-1.6);box(kitchen,1.6,.1,.9,cream,-1.5,1.7,-1.6);
 const hanging=panel(kitchen,.55,.85,'#7D8D7B',6.3,2.1,-4.4);panel(kitchen,.55,.08,cream,6.3,2.25,-4.36);
 box(room,1.6,1.35,.11,'#887D68',-1.6,2.8,-4.55);card(room,[[-.7,0],[.7,0],[.7,1.12],[-.7,1.12]],'#D7D6BE',-1.6,2.91,-4.47,P=>{P.layer([[-.7,.1],[-.4,.65],[.0,.28],[.4,.8],[.7,.35],[.7,0],[-.7,0]],'#8C9E8A',{depth:.1});});
 const objectMap={...Object.fromEntries(Object.entries(characters).map(([k,c])=>[k,c.g])),room,kitchen,desk,solid,wicker,door,phone,cup};
 const registry=createRegistry(Object.keys(objectMap).map(id=>({id,version:'1.0.0',kind:characters[id]?'character':['room','kitchen'].includes(id)?'environment':'prop',provenance:{source:'films/bon-phong-mot-can-nha/creative-direction.md',sha256:H.profileSourceHash},coordinates:'Y_UP_RIGHT_HANDED',scale:1,dependencies:[],variants:['pilot-r1'],anchors:characters[id]?{leftShoulder:[-.38,2.63,.025],rightShoulder:[.38,2.63,.025]}:{},material_ref:'n015-paper',geometry_ref:'pilot/assets.js#'+id,compatibility:'papercraft-0.7.0-layered-rig-v1'})));
 for(const [id,obj] of Object.entries(objectMap))registry.instantiate(id,id,'pilot-r1',()=>obj);
 const contactAnchors={
  'wicker-back':()=>wicker.localToWorld(new THREE.Vector3(-.05,2.07,-.28)).toArray(),
  'solid-back-left':()=>solid.localToWorld(new THREE.Vector3(-.33,2.10,-.35)).toArray(),
  'solid-back-right':()=>solid.localToWorld(new THREE.Vector3(.33,2.10,-.35)).toArray(),
  'door-handle':()=>door.localToWorld(new THREE.Vector3(1.37,1.67,.14)).toArray(),
  'cup-handle':()=>cup.localToWorld(new THREE.Vector3(.16,.13,0)).toArray(),
  'phone-grip':()=>phone.getWorldPosition(new THREE.Vector3()).toArray(),
  'desk-left':()=>desk.localToWorld(new THREE.Vector3(-1.4,1.69,.08)).toArray(),
  'desk-right':()=>desk.localToWorld(new THREE.Vector3(1.4,1.69,.08)).toArray()
 };
 return {root,characters,room,kitchen,desk,solid,wicker,door,phone,cup,towel,registry,contactAnchors,card,panel,box,label};
}
