import * as THREE from 'three';
import {makeCard,paperMaterial,paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {shade} from 'papercraft/lib/paperkit-2d.js';
export const C={cream:'#EDE1C8',ink:'#303E48',an:'#557383',huyen:'#74928A',blue:'#95B3BC',gold:'#C99646',skin:'#C89170',pale:'#DEAE89',teal:'#47756F',wall:'#DCD4BC'};
const rect=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]];
const ellipse=(rx,ry,cy=0,n=32)=>Array.from({length:n},(_,i)=>[rx*Math.cos(i/n*Math.PI*2),cy+ry*Math.sin(i/n*Math.PI*2)]);
export function buildAssets(H){
 Object.assign(H.paper,paperTextures(H.renderer,{color:'#F7F1E6',seed:1414,unitsPerTile:4,normalStrength:.25,fibres:.18,mottle:.006}));
 const root=new THREE.Group();H.scene.add(root);let serial=1414;const mats=new Map();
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
   card(leg,[[-.18,0],[.17,0],[.14,-1.32],[-.16,-1.32]],id==='an'?'#565C70':'#485351');
   const legSide=card(leg,[[.055,-.06],[.23,-.06],[.21,-1.31],[.055,-1.31]],id==='an'?'#565C70':'#485351');legSide.rotation.y=Math.PI/2;
   card(leg,[[-.19,-1.3],[.17,-1.3],[.26,-1.43],[-.23,-1.43]],id==='an'?'#A9815B':C.ink,0,0,.06);
   if(id==='an')panel(leg,.34,.07,'#E0C196',0,-1.34,.10);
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
   card(fore,[[-.11,0],[.11,0],[.1,.69],[-.1,.69]],id==='an'?color:skin);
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
  pose();return {id,g,head,torso,arms,pose,arm,eyes,brows,mouth,questioningMouth,rearHead,rearCoat,legs};
 }

 const characters={minh:character('minh',C.an,'short',C.skin),an:character('an',C.gold,'short',C.pale)};
 // Minh's ink glasses and An's loose overshirt identify two different people at every angle.
 for(const s of [-1,1])card(characters.minh.head,[[-.14,-.08],[.14,-.08],[.14,.10],[-.14,.10]],C.ink,s*.19,.045,.155,null,[[[-.105,-.05],[-.105,.07],[.105,.07],[.105,-.05]]]);
 panel(characters.minh.head,.11,.025,C.ink,0,.07,.158);
 const environment=new THREE.Group();root.add(environment);environment.name='office-june';
 const floor=panel(environment,100,100,'#BDAF96',0,.01,50);floor.rotation.x=-Math.PI/2;
 for(let i=-6;i<7;i++){const p=panel(environment,.014,18,'#A99B83',i*1.1,.035,9);p.rotation.x=-Math.PI/2;}
 panel(environment,25,9,C.wall,0,0,-5.1);
 // A real window wall, with folded frames and distant paper facades.
 for(const x of [-5,0,5]){
  box(environment,4.6,4.1,.13,'#8FAAB1',x,1.9,-4.95);
  for(const s of [-1,1])box(environment,.11,4.4,.18,C.cream,x+s*2.32,1.75,-4.78);
  box(environment,4.75,.12,.25,C.cream,x,1.8,-4.74);box(environment,4.75,.12,.2,C.cream,x,5.98,-4.74);
  box(environment,.08,4.1,.12,C.cream,x,1.9,-4.72);
  for(let j=0;j<3;j++){const tower=box(environment,.85,1.5+j*.27,.06,['#9DAFAE','#B8BCAB','#879D9F'][j],x-1.5+j*1.4,1.95,-4.84);for(let k=0;k<3;k++)panel(tower,.4,.15,'#D2C9A6',0,.2+k*.35,.04);}
 }
 // Background workstation and cork board, individual cards grouped with purpose.
 function desk(x,z,w=4.6){const g=new THREE.Group();g.position.set(x,0,z);environment.add(g);box(g,w,.12,1.65,'#C4A77D',0,1.52,0);for(const a of [-1,1])for(const b of [-1,1])box(g,.11,1.52,.11,C.teal,a*(w/2-.22),0,b*.61);return g;}
 const table=desk(.1,1.08,4.7),backdesk=desk(-4.6,-2.7,3.8);
 box(backdesk,1.7,1.05,.08,C.ink,0,1.8,0);panel(backdesk,1.5,.82,'#789593',0,1.91,.05);box(backdesk,.10,.35,.10,C.ink,0,1.55,0);
 box(environment,3.6,2.3,.15,'#AE8E63',5.3,2.4,-3.8);label(environment,'ĐANG LÀM     CHỜ ĐỌC',3.15,.35,5.3,4.25,-3.68,C.cream,C.ink);
 for(let i=0;i<7;i++){const note=panel(environment,.55,.45,['#D7B974','#86A49B','#C99170'][i%3],4.2+(i%3)*.86,2.8+Math.floor(i/3)*.55,-3.65);note.rotation.z=(i%3-1)*.07;}
 const shelf=new THREE.Group();shelf.position.set(-7,0,-2.8);environment.add(shelf);
 for(const x of [-.8,.8])box(shelf,.12,3.7,.65,C.teal,x,0,0);
 for(let row=0;row<3;row++){box(shelf,1.75,.09,.75,C.cream,0,.3+row*1.1,0);for(let j=0;j<4;j++)box(shelf,.23,.6+(j%2)*.17,.43,['#947A66','#7E9A9A','#B79B5A','#C5B9A4'][j],-.55+j*.35,.42+row*1.1,0);}
 // Everyday office details; visible paper edges, no product logos.
 const notebook=box(table,.62,.06,.7,'#A36C4F',-1.55,1.64,-.13);label(notebook,'GHI CHÚ',.48,.17,0,.07,.12,C.cream,C.ink).rotation.x=-Math.PI/2;
 box(table,.08,.04,.55,C.ink,-1.86,1.66,.37);
 const mug=new THREE.Group();mug.position.set(1.75,1.65,1.43);environment.add(mug);box(mug,.28,.38,.28,'#D4C3A0',0,0,0);card(mug,[[-.1,0],[.12,0],[.12,.23],[-.1,.23]],C.cream,.22,.06,0,null,[[[-.055,.05],[-.055,.18],[.065,.18],[.065,.05]]]);
 // Resting chair, guitar bag: atmosphere only, neither replaces the central action.
 box(environment,.8,.09,.8,C.teal,2.4,1.0,-.5);box(environment,.8,1.1,.09,C.teal,2.4,1.0,-.9);for(const x of [2.08,2.72])box(environment,.07,1,.07,C.ink,x,0,-.5);
 const guitar=new THREE.Group();guitar.position.set(-5.5,0,1.0);guitar.rotation.z=.12;environment.add(guitar);
 card(guitar,[[-.32,0],[.32,0],[.45,.4],[.3,.85],[.17,1.1],[.14,2.3],[-.14,2.3],[-.17,1.1],[-.3,.85],[-.45,.4]],'#46565E');panel(guitar,.09,1.7,'#728188',0,.2,.05);
 const plants=[];
 for(const [x,z] of [[6.8,-1.5],[-6.6,2.4]]){const pot=box(environment,.65,.6,.65,'#A57756',x,0,z);for(let i=0;i<5;i++){const l=card(pot,ellipse(.23,.65,.65),'#6C8B70',Math.sin(i*2.4)*.18,.45,Math.cos(i*2.4)*.18);l.rotation.z=Math.sin(i*2.4)*.5;plants.push(l);}}
 // Laptop is one owned prop, with a separately hinged folded lid and actual reverse print.
 const laptop=new THREE.Group();laptop.name='ans-laptop';root.add(laptop);
 box(laptop,1.3,.065,.78,'#677D84',0,0,0);
 const keys=card(laptop,rect(1.14,.48),'#D1D6CB',0,.07,.32,P=>{P.draw(g=>{for(let r=0;r<3;r++)for(let j=0;j<9;j++){g.fillStyle=r===2&&j===4?'#A4BBAF':'#65777C';g.fillRect(-.50+j*.115,.09+r*.115,.075,.065)}})});keys.rotation.x=-Math.PI/2;
 const lid=new THREE.Group();lid.position.set(0,.045,.39);lid.rotation.y=Math.PI;lid.rotation.x=-.1;laptop.add(lid);
 card(lid,rect(1.3,.88),'#526B75',0,0,0,null,null,P=>{P.fill('#647F87');P.layer(ellipse(.16,.13,.44),'#B5C6BE',{depth:.1});});
 const screens={};
 function screen(id,heading,color,rows){screens[id]=card(lid,rect(1.13,.70),'#E2E4D4',0,.09,.045,P=>{P.layer([[-.565,.52],[.565,.52],[.565,.70],[-.565,.70]],color,{depth:.1});P.draw(g=>{g.save();g.scale(1,-1);g.textAlign='left';g.fillStyle='#F5ECD8';g.font='bold .09px sans-serif';g.fillText(heading,-.50,-.58,1.01);g.font='.073px sans-serif';rows.forEach((t,i)=>{g.fillStyle=i===2?color:'#475B63';g.fillText(t,-.48,-(.43-i*.12),.98)});g.restore()});});}
 screen('green','KIỂM TRA: QUA','#568579',['Bản sửa 01 → 02 → 03','Kết quả đã đúng','Nhưng vì sao?']);
 screen('trace','ĐI TỪ ĐẦU VÀO','#557D91',['Dữ liệu → xử lý → kết quả','Giờ học: 19:00','Đặt kiểm tra tại đây']);
 screen('docs','TÀI LIỆU','#AB8248',['Theo dấu thay đổi','Đọc lại điều chưa rõ','Cùng tìm nguyên nhân']);
 screen('open','VIỆC VẪN CHƯA ĐÓNG','#9D704F',['Đã tìm được chỗ kiểm','Cần xử lý nguyên nhân','Tiếp tục từ đây']);
 function setScreen(id){for(const [key,obj] of Object.entries(screens))obj.visible=key===id;}
 setScreen('green');
 return {root,characters,environment,table,laptop,lid,screens,setScreen,plants,card,panel,label,box};
}
