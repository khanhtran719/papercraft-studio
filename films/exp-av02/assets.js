// Original film-local Em/Kit/garden artwork; shared paper and layered-rig helpers.
import * as THREE from 'three';
import {makeCard,paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {shade} from 'papercraft/lib/paperkit-2d.js';
import {ellipse,createPaperTools} from '/runtime/assets/paper.mjs';
import {createLayeredRig} from '/runtime/characters/layered-rig.mjs';
export function buildAssets(H){
 const P=createPaperTools({THREE,makeCard,paperTextures,shade},H,{seed:13202,texture:{color:'#FFF4DE',seed:13202,size:256,unitsPerTile:3,normalStrength:.16,fibres:.10,mottle:.003},thickness:.025,edgeWidth:.004,pxPerUnit:80,normalScale:.04,tone:.005,labelColor:'#FFF1D7',labelInk:'#3D4F4A'});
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
 const em=person('Em','#DDAE89','#709C95','#845A43',true),kit=person('Kit','#B7805E','#D4AD63','#3E4E49',false);
 // Garden rings extend beyond every planned camera, with the clearing for gesture.
 H.printGround(({g,W,H,ppu,X,Z,rnd,line})=>{g.fillStyle='#DDE1BF';g.fillRect(0,0,W,H);for(let i=0;i<180;i++){g.fillStyle=i%3?'#CCD5A8':'#E7DFC1';g.beginPath();g.ellipse(X(-10+rnd()*20),Z(-9+rnd()*18),(.08+rnd()*.35)*ppu,.06*ppu,0,0,Math.PI*2);g.fill();}line([[-8,2.9],[-4,2],[0,1.9],[3,-1],[5,-5]],1.8,'#C6BA91');line([[-8,2.9],[-4,2],[0,1.9],[3,-1],[5,-5]],1.58,'#E6D7B6');},{ppu:40,seed:13202});
 function crown(parent,x,y,z,rx,ry,c){return round(parent,rx,ry,c,x,y,z,Q=>{for(let i=0;i<10;i++){const a=i*2.4;Q.layer(ellipse(rx*.13,ry*.19).map(([u,v])=>[u+Math.cos(a)*rx*.6,v+Math.sin(a)*ry*.58]),i%3?shade(c,.16):'#CCD3A0',{depth:.04});}});}
 for(const [x,z,h,c]of [[-6,-4,4.9,'#92AB7A'],[-3.7,-5,4.5,'#AAB88D'],[.2,-6,4.8,'#8FA982'],[3.6,-4.5,5.1,'#719672'],[6,-2,5.5,'#7F9B70']]){
  const tr=group(root,x,0,z);box(tr,.20,h*.7,.15,'#B1946A',0,0,0);crown(tr,-.35,h*.72,.06,h*.25,h*.31,c);crown(tr,.42,h*.82,.20,h*.22,h*.25,shade(c,.12));const cross=crown(tr,0,h*.76,-.03,h*.28,h*.30,shade(c,-.08));cross.rotation.y=Math.PI/2;
 }
 for(let i=0;i<10;i++){const x=-4.3+i*.85;box(root,.10,.85,.12,'#BDA57E',x,0,-2.6);}
 for(const y of [.3,.64])panel(root,8.0,.09,'#D2BE99',-.4,y,-2.5);
 for(const [x,z,c]of [[-4.7,1.6,'#70956D'],[4.9,1.1,'#6D936F'],[-5.5,3.7,'#527D65'],[5.3,3.8,'#5E8669'],[-2.8,-2,'#9CAD79'],[2.9,-1.6,'#9EB686']]){
  crown(root,x,.45,z,1.0,.65,c);crown(root,x+.42,.36,z+.12,.65,.48,shade(c,.10));
  for(let i=0;i<3;i++){panel(root,.04,.45,'#839B69',x-.3+i*.3,0,z+.3);round(root,.14,.13,i%2?'#D08A73':'#EDCC83',x-.3+i*.3,.48,z+.3);round(root,.055,.055,'#FFF1CF',x-.3+i*.3,.48,z+.34);}
 }
 // Soil mound is layered paper, cave is an arch opening, twig bridge spans it.
 for(let i=0;i<4;i++)card(root,[[-1.35,0],[-1.1,.26],[-.55,.70],[.3,.83],[1.0,.43],[1.3,0]],['#A58E62','#B3996C','#C1A777','#D2B68A'][i],-.15,.01,-1.7+i*.22);
 const cave=group(root,-1.85,.03,-.72);card(cave,[[-.55,0],[.55,0],[.48,.45],[.22,.62],[-.2,.62],[-.49,.40]],'#8A7859',0,0,-.14);
 card(cave,[[-.57,0],[-.49,.43],[-.2,.65],[.22,.65],[.51,.43],[.58,0],[.38,0],[.32,.29],[.12,.43],[-.13,.43],[-.32,.29],[-.36,0]],'#BBA273',0,0,.02);
 for(let i=0;i<5;i++){const twig=box(cave,.12,.06,.46,'#8F7756',-.35+i*.17,.59,0);twig.rotation.z=(i-2)*.025;}
 const tray=group(root);const deck=panel(tray,.65,1,'#9AB5B2',0,0,0);deck.name='tray-deck';
 for(const side of [-1,1])box(tray,.045,1,.10,'#BACCC2',side*.34,0,.025);
 const wet=panel(tray,.035,1,'#729EAE',0,0,.018);wet.name='wet-line';
 const towel=group(root);const towelCard=panel(towel,.65,.50,'#EED7A0',0,0,.25);towelCard.rotation.x=-Math.PI/2;
 for(const x of [-.23,0,.23]){const stripe=panel(towel,.035,.50,'#C98168',x,.007,.25);stripe.rotation.x=-Math.PI/2;}
 const snow=group(root);const ice=round(snow,.22,.14,'#B6D4D9',0,.015,0);ice.rotation.x=-Math.PI/2;
 const snowCap=group(snow);padded(snowCap,[[-.25,0],[-.28,.1],[-.17,.27],[.04,.31],[.23,.21],[.27,.06],[.18,0]],'#F0F2E5',.30);
 const cone=group(root);padded(cone,ellipse(.15,.23,.2),'#916D49',.18);
 for(let row=0;row<4;row++)for(let col=0;col<3;col++)card(cone,[[0,0],[-.055,.05],[0,.09],[.06,.05]],row%2?'#BA9561':'#C3A16C',-.10+col*.10,.035+row*.08,.12+col*.006);
 for(const [id,o]of Object.entries({Em:em.g,Kit:kit.g,tray,towel,'snow-remnant':snow,'pine-cone':cone,cave,garden:root}))o.userData.instanceId=id;
 return {THREE,root,em,kit,tray,deck,wet,towel,snow,snowCap,ice,cone};
}
