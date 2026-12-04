// Film-local Etta variant and room artwork; shared paper and layered-rig helpers.
import * as THREE from 'three';
import {makeCard,paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {shade} from 'papercraft/lib/paperkit-2d.js';
import {ellipse,createPaperTools} from '/runtime/assets/paper.mjs';
import {createLayeredRig} from '/runtime/characters/layered-rig.mjs';
export function buildAssets(H){
 const P=createPaperTools({THREE,makeCard,paperTextures,shade},H,{seed:13203,texture:{color:'#FFF4DE',seed:13203,size:256,unitsPerTile:3,normalStrength:.16,fibres:.10,mottle:.003},thickness:.025,edgeWidth:.004,pxPerUnit:80,normalScale:.04,tone:.005,labelColor:'#FFF1D7',labelInk:'#3D4F4A'});
 const {card,panel,box,foldedSides}=P,root=new THREE.Group();H.scene.add(root);
 const group=(parent,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;};
 const round=(p,rx,ry,c,x=0,y=0,z=0,paint=null)=>card(p,ellipse(rx,ry),c,x,y,z,paint);
 function padded(p,pts,c,depth=.14){const g=group(p);card(g,pts,shade(c,-.1),0,0,-depth/2);foldedSides(g,pts,depth/2,-depth/2,shade(c,-.08));card(g,pts,c,0,0,depth/2);return g;}
 const capsule=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h*.82],[w*.3,h],[-w*.3,h],[-w/2,h*.82]];
 function person(id,skin,coat,hair,bob){
  const g=group(root);g.name=id;
  const body=group(g,0,.70,0),torso=padded(body,[[-.34,0],[.34,0],[.38,.48],[.23,.77],[-.23,.77],[-.38,.48]],coat,.28);
  panel(body,.085,.66,shade(coat,.23),0,.06,.16);
  for(let i=0;i<3;i++)round(body,.029,.029,'#EFD9AC',.025,.18+i*.17,.19);
  for(const side of [-1,1])panel(body,.17,.16,shade(coat,-.11),side*.21,.12,.18);
  const head=group(g,0,1.96,0);padded(head,ellipse(.44,.49),skin,.26);
  for(const side of [-1,1])round(head,.08,.10,skin,side*.44,-.02,0);
  card(head,[[-.47,-.08],[-.51,.30],[-.29,.57],[.08,.62],[.39,.46],[.49,.11],[.37,.22],[.13,.33],[-.04,.20],[-.25,.31],[-.39,.05]],hair,0,0,.16,Q=>{Q.layer([[-.35,.34],[-.12,.49],[.15,.46],[.03,.37],[-.12,.38]],shade(hair,.22),{depth:.035});});
  if(bob)for(const side of [-1,1]){const h=card(head,[[-.10,0],[.1,0],[.17,.58],[-.04,.69],[-.19,.48]],hair,side*.43,-.31,.03);h.rotation.z=side*-.12;}
  else for(let i=0;i<5;i++)round(head,.13,.11,shade(hair,i%2?.1:-.06),-.35+i*.16,.46+Math.sin(i)*.06,.18);
  const eyes=[],brows=[];
  for(const side of [-1,1]){
   round(head,.11,.125,'#FFF3DD',side*.17,.02,.155);
   const socket=group(head,side*.17,.02,.18),eye=group(socket);round(eye,.045,.073,'#354B49',0,0,.01);round(eye,.014,.02,'#FFF9E5',.015,.025,.02);eyes.push(eye);
   brows.push(panel(head,.18,.027,hair,side*.18,.21,.18));
   round(head,.09,.045,'#DF9D82',side*.31,-.15,.17);
  }
  const mouth=card(head,[[-.12,.025],[0,-.015],[.12,.025],[.09,-.025],[0,-.055],[-.09,-.025]],'#704E46',0,-.22,.18);
  const questioningMouth=panel(head,.13,.023,'#704E46',0,-.24,.18);
  const nose=round(head,.05,.055,shade(skin,-.12),0,-.10,.21);
  const arms={},legs=[],lower=[],feet=[];
  for(const side of [-1,1]){
   const upper=group(g),fore=group(g),hand=group(g);
   padded(upper,capsule(.23,.55),coat,.17);padded(fore,capsule(.18,.52),skin,.15);round(hand,.12,.12,skin,0,0,.02);
   arms[side]={upper,fore,hand,shoulder:new THREE.Vector3(side*.33,1.48,.02)};
   const up=group(g),lo=group(g),foot=group(g);padded(up,capsule(.22,.45),'#5D7374',.18);padded(lo,capsule(.20,.45),'#516667',.16);
   padded(foot,[[-.15,0],[.23,0],[.24,.10],[.12,.18],[-.12,.17],[-.17,.08]],'#96714E',.28);panel(foot,.37,.04,'#D7BB86',.03,.015,.16);
   legs.push(up);lower.push(lo);feet.push(foot);
  }
  const rig=createLayeredRig(THREE,{arms,head,eyes,brows,mouth,questioningMouth,legs},{upperLength:.55,foreLength:.52,minReach:.04,maxReach:1.065,handOffset:0,eyeTravel:.035,browAngle:.2,mouthAngle:.1,smileThreshold:.3,defaultPose:{left:[-.4,1,.1],right:[.4,1,.1],headYaw:0,headTilt:0,gaze:0,concern:0,smile:.4,stride:0}});
  function link(node,A,B){node.position.copy(A);node.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());}
  function pose(s){
   g.position.set(...s.position);g.rotation.y=s.yaw;g.updateMatrixWorld(true);body.position.y=.70-s.crouch;head.position.y=1.96-s.crouch;
   for(const side of [-1,1])arms[side].shoulder.y=1.48-s.crouch;
   const local=p=>g.worldToLocal(new THREE.Vector3(...p));
   rig.pose({...s.face,left:local(s.hands.left).toArray(),right:local(s.hands.right).toArray()});head.rotation.x=s.headPitch;
   feet.forEach((foot,i)=>{const p=local(s.feet[i]);foot.position.copy(p);const ankle=p.clone().add(new THREE.Vector3(0,.14,0)),hip=new THREE.Vector3((i?1:-1)*.18,.76-s.crouch,0),delta=hip.clone().sub(ankle),d=delta.length();
    if(d>.90)throw new Error(id+' leg reach '+d);
    const knee=hip.clone().add(ankle).multiplyScalar(.5),axis=delta.clone().normalize(),forward=new THREE.Vector3(0,0,1);forward.addScaledVector(axis,-forward.dot(axis)).normalize();knee.addScaledVector(forward,Math.sqrt(Math.max(0,.45**2-d*d/4)));link(legs[i],knee,hip);link(lower[i],ankle,knee);
   });
  }
  return {g,head,eyes,arms,feet,legs,lower,pose,rig};
 }
 const etta=person('Etta','#DDB58F','#B391AA','#795740',false);
 const flat=(parent,points,c,x=0,y=0,z=0,paint=null)=>{const n=card(parent,points,c,x,y,z,paint);n.rotation.x=-Math.PI/2;return n;};
 const rect=(parent,w,d,c,x,y,z)=>flat(parent,[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]],c,x,y,z);
 H.printGround(({g,W,H,ppu,X,Z,line,rnd})=>{g.fillStyle='#E6CBA6';g.fillRect(0,0,W,H);for(let z=-9;z<10;z+=.7){line([[-12,z],[12,z]],.023,'#C5A880');for(let x=-10;x<11;x+=2.5)line([[x+(Math.round(z*10)%2)*.55,z],[x+(Math.round(z*10)%2)*.55,z+.7]],.018,'#CFB28C');}for(let i=0;i<80;i++){g.fillStyle='#D9BB93';g.fillRect(X(-10+rnd()*20),Z(-9+rnd()*18),.3*ppu,.008*ppu);}},{ppu:45,seed:13203});
 const rug=flat(root,[[-4,-2.1],[-3.8,-2.35],[4.1,-2.30],[4.3,-2.03],[4.15,2.2],[3.9,2.35],[-3.9,2.28],[-4.15,2.02]],'#DDDCC5',0,.025,0);
 rect(root,7.6,3.9,'#C0C3AD',0,.031,0);rect(root,7.3,3.6,'#E8E0C5',0,.037,0);
 for(const side of [-1,1])for(let i=0;i<17;i++)rect(root,.055,.22,'#B78F72',-3.5+i*.43,.041,side*1.93);
 // Room furnishings surround the action without covering the blue route.
 const table=group(root,-.7,0,-2.5);box(table,2.5,.12,1.1,'#C39266',0,1.35,0);
 for(const x of [-1,1])for(const z of [-.4,.4])box(table,.13,1.35,.13,'#A67C58',x,0,z);
 for(let i=0;i<3;i++)box(table,.65,.09,.44,['#A46E66','#7F9E9A','#D2B46E'][i],.35+i*.04,1.49+i*.1,0);
 const bed=group(root,-4.0,0,-2.8);box(bed,1.7,.30,2.3,'#A28670',0,.12,0);box(bed,1.7,.15,2.4,'#DDD3B6',0,.45,0);
 for(let i=0;i<5;i++)box(bed,.34,.06,1.5,i%2?'#C2B3A3':'#B3BCC0',-.68+i*.34,.61,.28);
 box(bed,1.3,.15,.55,'#F3E6CA',0,.65,-.75);panel(bed,1.8,1.3,'#A28C73',0,.12,-1.25);
 const shelf=group(root,4.7,0,-2.8);box(shelf,2.1,.16,.75,'#B88F67',0,.05,0);box(shelf,2.1,.12,.75,'#C7A179',0,1.0,0);
 for(const x of [-1,1])box(shelf,.12,1.8,.70,'#BC946F',x,0,0);
 for(let i=0;i<8;i++){const h=.48+(i%3)*.14;box(shelf,.17,h,.47,['#8EA6AA','#BC887B','#C8B677','#A9AD86'][i%4],-.78+i*.22,.18,0);panel(shelf,.13,.04,'#EFDDB8',-.78+i*.22,.18+h*.7,.25);}
 const window=group(root,.25,.2,-4.4);panel(window,3.1,2.7,'#C9B393',0,0,0);panel(window,2.7,2.35,'#CCD9CE',0,.15,.03);
 for(const x of [-.7,.7])panel(window,.06,2.35,'#F1DFC2',x,.15,.07);
 panel(window,2.7,.08,'#F1DFC2',0,1.32,.08);
 for(const side of [-1,1])for(let i=0;i<3;i++)card(window,[[-.18,0],[.18,0],[.25,2.7],[-.25,2.7]],i%2?'#C49D94':'#D4B3A3',side*(1.32+i*.20),0,.13+i*.02);
 // The open book is a literal source object, not a decorative title card.
 const book=group(root,2.4,.06,-.15);
 box(book,3.05,.07,2.5,'#A27A5D',0,0,0);rect(book,2.95,2.4,'#F5E9CE',0,.09,0);
 for(let i=0;i<3;i++)rect(book,2.94-i*.025,2.39-i*.025,'#E8DABB',0,.074+i*.006,0);
 const ocean=group(root);rect(ocean,2.5,2.10,'#77B8C1',2.55,.165,-.15);
 for(let i=0;i<6;i++)flat(ocean,[[-.50,0],[-.35,.055],[-.08,.02],[.2,.07],[.48,.02],[.50,-.05],[-.50,-.05]],i%2?'#98CCD0':'#5DA8B8',1.8+(i%3)*.65,.168,-.85+Math.floor(i/3)*1.12);
 ocean.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material]){m.transparent=true;m.opacity=.72;m.depthWrite=false;}});
 const cliffs=group(root,3.45,.17,-.95);for(let i=0;i<3;i++)flat(cliffs,[[-.3,-.1],[.35,-.1],[.4,.22],[.05,.36],[-.25,.2]],['#C5BD9E','#D8CCAB','#EBDBB9'][i],i*.05,.004*i,i*.12);
 const waves=[];
 for(let i=0;i<5;i++){const hinge=group(root,1.7+(i%3)*.68,.18,-.70+Math.floor(i/3)*.82);const shape=card(hinge,[[-.40,0],[-.25,.12],[-.12,.02],[.05,.14],[.25,.04],[.42,.12],[.43,0]],i%2?'#62A7B8':'#A7D4D2');shape.rotation.x=-Math.PI/2;waves.push({hinge,shape});}
 const ship=group(root,2.85,.19,-.67);const shipCard=group(ship);card(shipCard,[[-.30,.08],[.34,.08],[.22,-.06],[-.2,-.06]],'#AC7759');
 panel(shipCard,.025,.43,'#8A705A',0,.08,.005);card(shipCard,[[.025,.45],[.025,.13],[.28,.13]],'#EAD7AB',0,0,.012);card(shipCard,[[-.025,.38],[-.23,.13],[-.025,.13]],'#F4E8C8',0,0,.014);shipCard.rotation.x=-Math.PI/2;
 const sock=group(root);flat(sock,[[-2.95,-.68],[-1.65,-.68],[-1.65,.68],[-2.65,.68],[-2.85,.46],[-3.14,.40],[-3.24,.06],[-2.95,-.1]],'#F5EBD6',0,.095,0);
 rect(sock,1.24,.84,'#6088AB',-2.27,.115,.20);
 for(let i=0;i<10;i++)rect(sock,.028,.82,'#88A8BC',-2.82+i*.12,.12,.20);
 const thread=flat(sock,[[-.14,0],[0,.06],[.11,.02],[.16,.10],[.14,.12],[.09,.04],[0,.08],[-.15,.03]],'#DCD4BE',-2.77,.127,-.03);
 const ribbon=group(root),ribbonStrip=panel(ribbon,.30,1.4,'#C26759');ribbonStrip.rotation.x=-Math.PI/2;
 for(const x of [-.10,.10]){const trim=panel(ribbon,.022,1.4,'#E6A18B',x,.006,0);trim.rotation.x=-Math.PI/2;}
 const scarf=group(root),scarfSegments=[];
 for(let i=0;i<12;i++){const seg=group(scarf);const n=panel(seg,.42,1,'#557EA7');n.rotation.x=-Math.PI/2;
  for(const x of [-.15,.15]){const stitch=panel(seg,.028,1,'#A0BDCD',x,.007,0);stitch.rotation.x=-Math.PI/2;}scarfSegments.push(seg);}
 const wet=Array.from({length:9},(_,i)=>{const n=flat(root,ellipse(.045,.025),'#365F80',-1.12+i*.19,.154,.20);return n;});
 // A single persistent whale. Contiguous narrow card pieces receive wool/paint colour by actual world position.
 const whale=group(root),whaleBody=group(whale);whaleBody.rotation.x=-Math.PI/2;
 const outline=[[-.35,-.065],[-.22,-.14],[.05,-.13],[.28,-.08],[.35,.015],[.28,.105],[.10,.15],[-.12,.12],[-.31,.055]];
 const clip=(poly,x,keepRight)=>{const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ia=keepRight?a[0]>=x:a[0]<=x,ib=keepRight?b[0]>=x:b[0]<=x;if(ia)out.push(a);if(ia!==ib){const u=(x-a[0])/(b[0]-a[0]);out.push([x,a[1]+u*(b[1]-a[1])]);}}return out;};
 card(whaleBody,outline,'#426D91',0,0,.004);
 const slices=[];
 for(let i=0;i<10;i++){const lo=-.35+i*.07,hi=lo+.07,pts=clip(clip(outline,lo,true),hi,false);if(pts.length>=3){
  const shape=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),n=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshLambertMaterial({color:'#426D91',side:THREE.DoubleSide}));
  n.position.z=.021;whaleBody.add(n);slices.push({node:n,x:(lo+hi)/2});}}
 const belly=card(whaleBody,[[-.22,-.08],[.02,-.08],[.22,-.045],[.14,-.10],[-.08,-.115]],'#9FBECD',0,0,.026);
 const tail=group(whaleBody,-.34,0,.01);card(tail,[[-.03,0],[-.18,.13],[-.18,.02],[-.12,-.01],[-.19,-.11],[-.07,-.07],[.02,0]],'#476F94');
 const fin=group(whaleBody,-.04,-.06,.03);card(fin,[[0,0],[-.11,-.17],[.05,-.11],[.12,0]],'#759CB6');
 const eye=round(whaleBody,.027,.032,'#263F55',.22,.035,.04);round(whaleBody,.009,.011,'#F9F1DE',.228,.044,.047);
 for(const [id,n]of Object.entries({Etta:etta.g,'whale-one':whale,scarf,sock,'picture-book':book,'painted-ocean':ocean,'red-ribbon':ribbon}))n.userData.instanceId=id;
 return {THREE,root,etta,scarf,scarfSegments,sock,ribbon,book,ocean,waves,ship,shipCard,whale,whaleBody,slices,tail,fin,eye,wet};
}
