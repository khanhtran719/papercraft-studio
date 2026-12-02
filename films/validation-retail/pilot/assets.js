import * as THREE from 'three';
import {makeCard,paperMaterial,paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {shade} from 'papercraft/lib/paperkit-2d.js';
export const C={cream:'#E6D2AE',ink:'#3B3630',an:'#A65A3F',huyen:'#63816C',blue:'#8DAFBD',gold:'#D7A54A',skin:'#C99068',pale:'#E7B38D',teal:'#3D6665',wall:'#D3C5A8'};
const rect=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]];
const ellipse=(rx,ry,cy=0,n=32)=>Array.from({length:n},(_,i)=>[rx*Math.cos(i/n*Math.PI*2),cy+ry*Math.sin(i/n*Math.PI*2)]);
export function buildAssets(H){
 Object.assign(H.paper,paperTextures(H.renderer,{color:'#F7F1E6',seed:1807,unitsPerTile:4,normalStrength:.25,fibres:.18,mottle:.006}));
 const root=new THREE.Group();H.scene.add(root);let serial=1807;const mats=new Map();
 const mat=(c)=>{if(!mats.has(c))mats.set(c,paperMaterial({color:c,map:H.paper.map,normalMap:H.paper.normalMap,normalScale:.22}));return mats.get(c)};
 function card(parent,pts,color,x=0,y=0,z=0,paint=null,holes=null,back='mirror'){
  const o=makeCard(pts,{paper:H.paper,thickness:.045,edgeWidth:.007,pxPerUnit:90,seed:serial++,folds:[],contact:null,back,backRes:1,holes,paint:P=>{P.fill(color);if(paint)paint(P);},tone:.007});
  for(const m of o.material)m.normalScale?.setScalar(.08);
  o.position.set(x,y,z);parent.add(o);return o;
 }
 function panel(parent,w,h,c,x,y,z){return card(parent,rect(w,h),c,x,y,z)}
 // Film-local folded side strips connect front/rear sheets instead of leaving a hollow profile.
 function foldedSides(parent,outline,front,back,color){
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length];
   const up=new THREE.Vector3(b[0]-a[0],b[1]-a[1],0),length=up.length();up.normalize();
   const right=new THREE.Vector3(0,0,1),normal=right.clone().cross(up);
   const strip=card(parent,rect(front-back,length),color,a[0],a[1],(front+back)/2);
   strip.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right,up,normal));
  }
 }
 function box(parent,w,h,d,c,x,y,z){
  // Six thin paper panels; open interior construction, no solid plastic bevel.
  const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
  panel(g,w,h,c,0,0,d/2);panel(g,w,h,shade(c,-.06),0,0,-d/2).rotation.y=Math.PI;
  for(const side of [-1,1]){const p=panel(g,d,h,shade(c,-.1),side*w/2,0,0);p.rotation.y=side*Math.PI/2;}
  const top=panel(g,w,d,shade(c,.06),0,h,d/2);top.rotation.x=-Math.PI/2;return g;
 }
 function label(parent,txt,w,h,x,y,z,c=C.cream,ink=C.ink){return card(parent,rect(w,h),c,x,y,z,P=>{P.draw(g=>{g.save();g.scale(1,-1);g.fillStyle=ink;g.font=`600 ${h*.48}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,-h*.52,w*.9);g.restore()})});}
 function pouch(parent,x,y,z,size=1,c='#537F98'){
  const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(size);parent.add(g);
  card(g,[[-.29,0],[.29,0],[.32,.18],[.25,.75],[-.22,.75],[-.34,.16]],c,0,0,0,P=>{
   P.layer([[-.29,.13],[.29,.13],[.23,.53],[-.24,.53]],'#E7E4CC',{depth:.18});
   P.layer(ellipse(.13,.13,.35),'#59896F',{depth:.12});
   P.draw(g=>{g.fillStyle=C.cream;g.fillRect(-.21,.67,.42,.035);g.fillStyle=C.ink;g.fillRect(-.12,.16,.24,.027)});
  });return g;
 }
 function character(id,color,hair,skin){
  const g=new THREE.Group();g.name=id;root.add(g);
  const torso=new THREE.Group();g.add(torso);
  const coat=[[-.48,1.42],[.48,1.42],[.52,2.46],[.32,2.69],[-.28,2.69],[-.53,2.42]];
  const coatBack=P=>{
   P.fill(color);
   P.layer([[-.47,2.42],[.47,2.42],[.3,2.62],[-.28,2.62]],shade(color,-.12),{depth:.18});
   P.layer([[-.06,1.48],[.035,1.48],[.035,2.38],[-.03,2.38]],shade(color,.13),{depth:.12});
   P.layer([[-.43,1.45],[.43,1.45],[.43,1.52],[-.43,1.52]],shade(color,-.16),{depth:.1});
  };
  const coatFront=card(torso,coat,color,0,0,0,P=>{
   P.layer([[-.45,1.48],[-.18,1.48],[-.22,2.56],[-.4,2.45]],shade(color,-.19),{depth:.25});
   P.layer([[.03,1.46],[.12,1.46],[.10,2.54],[.03,2.54]],shade(color,.18),{depth:.15});
   P.layer([[.15,2.05],[.36,2.05],[.36,2.28],[.15,2.28]],shade(color,.12),{depth:.16});
   P.layer([[-.27,2.64],[0,2.42],[.03,2.64]],C.cream,{depth:.2});
   P.layer([[.04,2.64],[.25,2.62],[.12,2.4]],shade(C.cream,-.1),{depth:.2});
   P.draw(ctx=>{ctx.fillStyle=C.cream;for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(.07,1.7+i*.2,.022,0,7);ctx.fill()}});
  },null,coatBack);
  coatFront.name=id+'-coat-front';
  const rearCoat=card(torso,coat,color,0,0,-.22,coatBack,null,coatBack);rearCoat.name=id+'-coat-back';
  foldedSides(torso,coat,-.026,-.194,shade(color,-.08));
  // separated layers keep silhouette legible; every character uses this one rig.
  const legs=[];
  for(const s of [-1,1]){
   const leg=new THREE.Group();leg.position.set(s*.22,1.48,-.035);g.add(leg);
   card(leg,[[-.18,0],[.17,0],[.14,-1.32],[-.16,-1.32]],id==='customer'?'#565C70':'#485351');
   const legSide=card(leg,[[.055,-.06],[.23,-.06],[.21,-1.31],[.055,-1.31]],id==='customer'?'#565C70':'#485351');legSide.rotation.y=Math.PI/2;
   card(leg,[[-.19,-1.3],[.17,-1.3],[.26,-1.43],[-.23,-1.43]],id==='customer'?'#A9815B':C.ink,0,0,.06);
   if(id==='customer')panel(leg,.34,.07,'#E0C196',0,-1.34,.10);
   legs.push(leg);
  }
  const neck=panel(torso,.28,.36,skin,0,2.51,.02);
  const head=new THREE.Group();head.position.set(0,2.88,.08);torso.add(head);
  const backHair=P=>{
   P.fill(C.ink);
   P.layer([[-.33,.22],[-.25,.44],[.04,.53],[.30,.38],[.36,.13],[.2,.28],[-.06,.36]],'#59514A',{depth:.12});
   if(hair==='short')P.layer([[-.2,-.39],[.2,-.39],[.14,-.55],[-.15,-.55]],skin,{depth:.1});
   else P.layer([[-.32,-.34],[-.24,.12],[-.17,-.27],[.24,-.32],[.32,-.46],[-.33,-.47]],'#4C443D',{depth:.1});
  };
  const headOutline=ellipse(hair==='short'?.49:.54,hair==='short'?.57:.61,.02,20);
  const rearHead=card(head,headOutline,C.ink,0,0,-.26,backHair,null,backHair);rearHead.name=id+'-head-back';
  foldedSides(head,headOutline,-.026,-.234,C.ink);
  card(head,ellipse(.49,.57,.02),skin,0,0,0,P=>{
   P.layer([[-.45,-.12],[-.3,-.38],[.05,-.5],[-.2,-.5],[-.43,-.35]],shade(skin,-.14),{depth:.15});
   P.layer(ellipse(.13,.055,-.13),'#C88873',{depth:.04,alpha:.5});
  },null,backHair);
  for(const s of [-1,1])card(head,ellipse(.11,.16),skin,s*.47,-.01,-.01);
  if(hair==='short')card(head,[[-.5,.1],[-.5,.46],[-.25,.64],[.22,.62],[.48,.4],[.46,.14],[.22,.32],[-.08,.25],[-.32,.35]],C.ink,0,0,.075,P=>P.layer([[-.4,.42],[-.2,.53],[.21,.52],[.35,.4],[-.05,.43]],'#59514A',{depth:.1}));
  else card(head,[[-.52,-.1],[-.52,.44],[-.32,.62],[.2,.63],[.52,.4],[.5,-.16],[.34,.12],[.24,.38],[-.08,.22],[-.34,.28],[-.39,-.12]],C.ink,0,0,.075);
  if(hair==='tied')card(head,ellipse(.25,.24),C.ink,.48,.35,-.31);
  const eyes=[],brows=[];
  for(const s of [-1,1]){
   const eye=new THREE.Group();eye.position.set(s*.19,.055,.105);head.add(eye);
   card(eye,ellipse(.085,.06),C.cream);
   const pupil=card(eye,ellipse(.034,.046),C.ink,0,0,.035);eyes.push(pupil);
   const brow=card(head,[[-.09,0],[.09,0],[.08,.035],[-.08,.045]],C.ink,s*.19,.19,.13);brows.push(brow);
  }
  card(head,[[.01,.06],[.09,-.09],[.0,-.115]],shade(skin,-.18),0,0,.14);
  const mouth=card(head,[[-.13,0],[0,-.042],[.12,.015],[.09,-.035],[0,-.08],[-.1,-.047]],'#774B3C',.03,-.25,.115);
  // Two authored mouth silhouettes, exchanged as paper replacement poses (no scale morph).
  const questioningMouth=card(head,[[-.12,-.035],[-.03,.018],[.08,.025],[.13,.0],[.08,-.012],[-.025,-.015]],'#774B3C',.03,-.25,.117);
  const arms={};
  for(const s of [-1,1]){
   const shoulder=new THREE.Vector3(s*.47,2.42,.035), upper=new THREE.Group(),fore=new THREE.Group();g.add(upper,fore);
   card(upper,[[-.15,0],[.15,0],[.12,.72],[-.12,.72]],color,0,0,0);
   card(fore,[[-.11,0],[.11,0],[.1,.69],[-.1,.69]],id==='customer'?color:skin);
   const hand=card(g,ellipse(.135,.17),skin,0,0,.15);
   arms[s]={shoulder,upper,fore,hand};
  }
  function arm(s,target){
   const a=arms[s],A=a.shoulder.clone(),B=new THREE.Vector3(...target),dir=B.clone().sub(A);
   const d=Math.min(1.405,Math.max(.05,dir.length()));dir.normalize();B.copy(A).addScaledVector(dir,d);
   const along=(.72**2-.69**2+d*d)/(2*d),height=Math.sqrt(Math.max(0,.72**2-along*along));
   let bend=new THREE.Vector3(dir.y,-dir.x,0).normalize().multiplyScalar(s*Math.sign(dir.y||1));
   const E=A.clone().addScaledVector(dir,along).addScaledVector(bend,height);
   for(const [node,from,to] of [[a.upper,A,E],[a.fore,E,B]]){node.position.copy(from);node.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.clone().sub(from).normalize());}
   a.hand.position.copy(B);a.hand.position.z+=.06;return B;
  }
  function pose({left=[-.6,1.22,.15],right=[.62,1.23,.15],headYaw=0,headTilt=0,gaze=0,concern=0,smile=1,stride=0}={}){
   arm(-1,left);arm(1,right);head.rotation.set(0,headYaw,headTilt);
   eyes.forEach(e=>e.position.x=gaze*.035);brows[0].rotation.z=-concern*.24;brows[1].rotation.z=concern*.24;
   mouth.visible=smile>=.5;questioningMouth.visible=smile<.5;
   mouth.rotation.z=0;questioningMouth.rotation.z=concern*.08;legs[0].rotation.x=stride;legs[1].rotation.x=-stride;
  }
  pose();return {id,g,head,torso,arms,pose,arm,eyes,brows,mouth,questioningMouth,rearHead,rearCoat};
 }
 const characters={an:character('an',C.an,'short',C.skin),customer:character('customer',C.blue,'tied',C.pale),huyen:character('huyen',C.huyen,'bob',C.pale),clerk:character('clerk','#B4A77E','short',C.skin)};
 const environment=new THREE.Group();environment.name='shop4';root.add(environment);
 // Continuous floor and folded shop walls, doorway physically open at left.
 const floor=panel(environment,120,100,'#465C71',0,.015,40);floor.rotation.x=-Math.PI/2;
 const shopFloor=panel(environment,17.6,10,'#CCBEA4',0,.045,3.6);shopFloor.rotation.x=-Math.PI/2;
 for(let x=-7.5;x<=7.5;x+=1.5){const line=panel(environment,.008,9,'#C0B49E',x,.074,3);line.rotation.x=-Math.PI/2;}
 for(let z=-6;z<=3;z+=1.5){const line=panel(environment,17.6,.008,'#C0B49E',0,.074,z);line.rotation.x=-Math.PI/2;}
 panel(environment,80,24,'#273D58',0,0,-15);
 panel(environment,17.6,7,'#C0B49C',0,0,-5.3);
 // Quiet neighboring facades and warm fixtures make the evening visible in the wide.
 for(const x of [-12.5,12.5]){
  box(environment,6,8,1.6,'#435C72',x,0,-4.4);
  panel(environment,2.7,3.8,'#32485D',x,0,-3.52);
  label(environment,'',1.1,1.4,x-1.5,5.1,-3.5,'#BDAB7C');
  label(environment,'',1.1,1.4,x+1.5,5.1,-3.5,'#586B7D');
 }
 panel(environment,20,.28,C.teal,0,4.8,-5.18);panel(environment,20,.18,C.gold,0,4.56,-5.1);
 for(const x of [-8.8,8.8])box(environment,.24,5.6,.4,C.teal,x,0,1.5);
 label(environment,'HÀNG NHÀ',5.7,.85,0,4.96,-5.03,C.teal,C.cream);
 label(environment,'ĐỒ DÙNG QUEN · NGAY GẦN NHÀ',6,.32,0,4.5,-5.01,C.wall,C.ink);
 for(const x of [-4.7,0,4.7]){
  box(environment,1.25,.10,.35,'#E6D3A6',x,5.0,-1.0);
  H.lamp(x,4.7,.2,1.1,10);
 }
 H.lamp(-5.1,4.2,3.5,1.0,8);
 const shelves=[];
 for(let k=0;k<3;k++){
  const x=-4.6+k*4.5,g=new THREE.Group();g.position.set(x,0,-4.25);environment.add(g);shelves.push(g);
  panel(g,3.85,4.05,'#B1A38D',0,0,-.4);
  for(const side of [-1,1])box(g,.12,4.2,1.1,C.teal,side*1.97,0,.08);
  for(let row=0;row<4;row++){
   const y=.3+row*.95;box(g,3.85,.1,1.15,C.cream,0,y,0);label(g,row===2?'ĐỒ GIẶT':'HÀNG GIA DỤNG',1.5,.13,0,y-.02,.63,'#D7C8A4');
   for(let j=0;j<6;j++){
    if(k===2&&row===2&&j>=2&&j<=4)continue;
    const x0=-1.55+j*.59;
    if(row===2)pouch(g,x0,y+.12,.12,.94,j%2?'#608A94':'#547A8C');
    else {const colors=['#BA7853','#8A9D81','#C7A65F','#8FA6AC'];const b=box(g,.34,.55+(j%3)*.09,.28,colors[(j+row+k)%4],x0,y+.12,.1);label(b,'NHÀ',.26,.17,0,.2,.16);}
   }
  }
 }
 const counter=box(environment,4.5,1.65,1.1,C.teal,0,0,.3);box(counter,4.7,.10,1.25,C.cream,0,1.65,0);
 label(counter,'CẢM ƠN BẠN GHÉ NHÀ',2.7,.36,0,.67,.57,C.teal,C.cream);
 const till=box(environment,.65,.36,.5,C.ink,-1.4,1.76,.22);label(till,'0',.47,.23,0,.25,.26,'#779794',C.cream);
 const bag=new THREE.Group();bag.name='bag';root.add(bag);
 box(bag,.72,.7,.30,'#C3A175',0,-.96,0);
 for(const z of [-.13,.16])card(bag,[[-.26,-.26],[.26,-.26],[.26,.08],[.17,.2],[-.17,.2],[-.26,.08]],'#8F714E',0,0,z,null,[[[-.16,-.26],[-.16,.04],[-.09,.1],[.09,.1],[.16,.04],[.16,-.26]]]);
 label(bag,'NHÀ',.4,.2,0,-.73,.18,'#C3A175',C.teal);
 const detergent=pouch(root,-3.0,2.33,-4.1,1.0);detergent.name='detergent';
 const phone=new THREE.Group();phone.name='phone';root.add(phone);
 panel(phone,.23,.42,C.ink,0,-.21,0);label(phone,'THU',.19,.28,0,-.14,.035,'#7F9C9E',C.cream);
 // Door is an open framed leaf, not a solid plane hiding actors.
 const door=new THREE.Group();door.position.set(-6,0,2.8);environment.add(door);
 for(const x of [-1.15,1.15])box(door,.09,4.4,.10,C.teal,x,0,0);
 box(door,2.4,.1,.10,C.teal,0,4.4,0);label(door,'MỞ CỬA',1.0,.28,0,3.6,.07,C.gold);
 const leaf=new THREE.Group();leaf.position.set(-1.15,0,0);leaf.rotation.y=-.6;door.add(leaf);
 for(const x of [0,2.25])box(leaf,.07,4.25,.08,C.teal,x,0,0);
 box(leaf,2.25,.07,.08,C.teal,1.12,4.25,0);box(leaf,.04,.45,.15,C.gold,2.05,1.7,.06);
 // Street visible through the open frontage, with the old shop sign across it.
 const street=new THREE.Group();root.add(street);
 const road=panel(street,13,26,'#667B88',-16,.0,13);road.rotation.x=-Math.PI/2;
 for(let k=0;k<4;k++){box(street,3.4,6.2,1.8,k%2?'#728C96':'#9EA7A2',-22,0,-10+k*4.2);for(let j=0;j<3;j++)label(street,'',.65,.8,-21.0,1.0+j*1.6,-9.5+k*4.2,'#CEB481');}
 label(street,'HÀNG NHÀ',3,.65,-20.9,3.1,1.3,C.teal,C.cream).rotation.y=Math.PI/2;
 const plants=[];
 for(const [x,z] of [[-7,3.8],[7.3,2.2]]){
  const pot=box(environment,.6,.65,.6,'#B47F5A',x,0,z);for(let i=0;i<7;i++){const l=card(pot,ellipse(.18,.63,.6),'#6A896F',Math.sin(i*2.4)*.24,.42,Math.cos(i*2.4)*.2);l.rotation.z=Math.sin(i*2.4)*.55;plants.push(l)}
 }
 return {root,characters,environment,shelves,counter,bag,detergent,phone,door,leaf,plants,card,panel,label,pouch,box};
}
