/* Storyboard R1, static key poses only. Art derived from revision 5: articulated static silhouettes, facial acting and folded tortoise shell.
   Static art study only. No action clock, capture motion, or production asset promotion.
   Target: rounded fictional ear-bearing Clover, four-foot tortoise, garden picnic.
   A: curved layered cards / warm pear, butter yellow, sage / low frontal camera.
   B: folded miniature volumes / cream, coral, petrol / elevated three-quarter camera.
   Both: matte stock, 0.025-unit edges, seeded printed layers, 1600x900, no sound.
   Geometry is disposable study art; shell/load/contact/cloth performance NOT verified. */
import * as THREE from 'three';
import {makeCard,paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {shade} from 'papercraft/lib/paperkit-2d.js';
import {createHarness} from '/vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js';
import {ellipse,createPaperTools} from '/runtime/assets/paper.mjs';
import {applyCamera} from '/runtime/camera/shot.mjs';
const q=new URLSearchParams(location.search), toy=q.get('direction')==='B', faces=q.get('mode')==='poses', turtleSheet=q.get('mode')==='tortoise';
const book=await (await fetch('./storyboard.json')).json();
const board=book.panels.find(p=>p.id===q.get('panel'))||book.panels[0];
const preReveal=Number(board.beat_id.slice(1))<9;
const C=toy?{ground:'#DBD6C3',fur:'#A2B8BA',accent:'#CD795B',ink:'#253D45',leaf:'#699280',cloth:'#E8C563',cream:'#F2E7C9',shell:'#947052'}:{ground:'#E5E8C8',fur:'#D2A16B',accent:'#728E86',ink:'#354C43',leaf:'#69935E',cloth:'#F0CF66',cream:'#FFF1D3',shell:'#9D7954'};
document.querySelector('#title').textContent=faces?(toy?'C2 / Folded-ribbon ears':'C1 / Leaf-fold ears'):(toy?'B / Miniature Toy Theatre':'A / Playful Paper Storybook');
document.querySelector('#caption').textContent=faces?'Fictional species candidate. Eye, brow, mouth and ear variations; static silhouettes only.':(toy?'Folded forms, stronger depth and a calm stage. Props read as small handmade objects.':'Soft paper layers, open faces and clear silhouettes. Yellow cloth and green lettuce carry the visual hierarchy.');
for(const c of [C.fur,C.accent,C.cloth,C.leaf,C.cream,C.ink]){const s=document.createElement('span');s.style.background=c;document.querySelector('#swatches').append(s)}
if(faces)document.querySelector('#labels').innerHTML='<span>ATTENTIVE</span><span>CONFUSED</span><span>SURPRISED</span><span>RECOGNITION / EARS FOLD</span>';
const H=createHarness({ground:C.ground,stock:'#F8F5EC',autoOpen:false,roam:true,heroHeight:3.2,bounds:{x0:-15,x1:15,z0:-12,z1:16},view:{pitch:24,dist:22,target:[0,1.6,0],fov:34},light:{key:'#FFF5DE',keyIntensity:1.45,keyDir:[-1.3,1.7,1.1],fill:'#D2E0D8',fillIntensity:.55,sky:'#E1E7CD',skyIntensity:.6,ground:C.ground,leak:'#7B9B87',shadowExtent:15,mapSize:2048,softness:.3,maxPenumbra:.5},lens:{exposure:1.05,tint:[1,1,1],contrast:1.02,saturation:1,focusBand:.72,ramp:.6,maxBlur:2.3,depthWeight:.5,ao:.22,aoRadius:.4,aoBias:.03,hazeAmount:0,grain:.002,shadowTint:'#788E7D',edgeLine:.008,vignette:.035}});
H.camera.near=.1;H.camera.updateProjectionMatrix();
const P=createPaperTools({THREE,makeCard:(pts,opts)=>makeCard(pts,{...opts,effects:.55}),paperTextures,shade},H,{seed:13201,texture:{color:'#FFF5E0',seed:13201,size:256,unitsPerTile:3,normalStrength:.18,fibres:.12,mottle:.003},thickness:.026,edgeWidth:.004,pxPerUnit:100,normalScale:.04,tone:.005,labelColor:C.cream,labelInk:C.ink});
const {card,panel,box,foldedSides}=P;const root=new THREE.Group();H.scene.add(root);
function group(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;}
function round(parent,rx,ry,color,x,y,z,detail){return card(parent,ellipse(rx,ry),color,x,y,z,detail);}
function leaf(parent,x,y,z,size=.35,tilt=0){const l=card(parent,[[0,0],[-.5,.38],[-.46,.75],[0,1],[.48,.72],[.5,.38]],C.leaf,x,y,z,Q=>Q.layer([[-.025,.1],[.025,.1],[.025,.82],[-.025,.82]],'#C3CD91',{depth:.08}));l.scale.setScalar(size);l.rotation.z=tilt;return l;}

// Static character sculpture/poses only: no animation controller or production rig.
function padded(parent,pts,color,x,y,z,depth=.16,paint=null){
 const g=group(parent,x,y,z);card(g,pts,shade(color,-.12),0,0,-depth/2);
 foldedSides(g,pts,depth/2,-depth/2,shade(color,-.08));card(g,pts,color,0,0,depth/2,paint);return g;
}
function capsule(w,h){return [[-w*.5,h*.22],[-w*.45,h*.12],[-w*.2,h*.04],[w*.2,h*.04],[w*.45,h*.12],[w*.5,h*.22],[w*.5,h*.8],[w*.4,h*.94],[w*.15,h],[-w*.15,h],[-w*.4,h*.94],[-w*.5,h*.8]];}
function clover(parent,x,y,z,expression=0,headOnly=false){
 const g=group(parent,x,y,z);g.name='clover-candidate-'+(toy?'C2':'C1');
 const h=group(g,0,headOnly?0:2.45,.06);h.name='head';h.rotation.z=expression===1?-.13:expression===3?.08:-.035;
 const headOutline=toy?[[-.57,-.48],[-.73,-.12],[-.67,.39],[-.39,.64],[.38,.65],[.69,.37],[.72,-.15],[.54,-.5],[.07,-.63],[-.2,-.61]]:[[-.54,-.46],[-.7,-.16],[-.73,.16],[-.58,.45],[-.29,.63],[.16,.66],[.49,.52],[.68,.26],[.69,-.11],[.55,-.43],[.16,-.61],[-.22,-.58]];
 padded(h,headOutline,C.fur,0,0,0,.3,Q=>{
  Q.layer([[-.51,-.13],[-.37,-.02],[-.14,-.03],[0,-.12],[.16,-.03],[.39,-.04],[.51,-.18],[.4,-.4],[.14,-.5],[-.17,-.48],[-.42,-.36]],C.cream,{depth:.13});
  for(const a of [-1,1])Q.layer(ellipse(.14,.075).map(([u,v])=>[u+a*.45,v-.18]),'#D99B7A',{depth:.02});
  Q.layer([[-.22,.48],[-.05,.58],[.14,.51],[.07,.39]],shade(C.fur,.17),{depth:.035});
 });
 for(const side of [-1,1]){
  const ear=group(h,side*.43,.48,expression===3?.29:-.055);ear.name=side<0?'ear-left':'ear-right';
  if(expression===3){
   ear.rotation.z=-side*.52; // Fold inward across the eye line, not beside the cheeks.
   const pts=toy?[[-.2,.05],[.22,.02],[.24,-.5],[.1,-.98],[-.12,-.92],[-.2,-.43]]:[[-.2,.03],[.19,.04],[.23,-.38],[.17,-.72],[.02,-1.04],[-.15,-.81],[-.23,-.41]];
   padded(ear,pts,C.fur,0,0,0,.045,Q=>{Q.layer(pts.map(([a,b])=>[a*.57,b*.87-.03]),'#DCA28B',{depth:.065});Q.layer([[-.18,0],[.18,0],[.17,-.09],[-.17,-.09]],shade(C.fur,.2),{depth:.08});});
  }else{
   ear.rotation.z=side*(expression===2?.45:toy?.38:.26)+(side<0?-.08:.035);
   const pts=toy?[[-.18,0],[-.25,.59],[-.2,1.08],[.03,1.27],[.23,1.06],[.26,.66],[.18,.03]]:[[0,0],[-.22,.3],[-.27,.7],[-.13,1.1],[.06,1.23],[.25,.99],[.25,.58],[.18,.2]];
   padded(ear,pts,C.fur,0,0,0,.08,Q=>{Q.layer(pts.map(([a,b])=>[a*.58,b*.83+.07]),'#DDA48F',{depth:.065});Q.layer([[-.12,.94],[.06,1.16],[.18,1],[-.01,1.01]],shade(C.fur,.18),{depth:.035});});
  }
  const eye=group(h,side*.25,.10,.175),ey=expression===2?.18:.145;
  round(eye,.155,ey,C.cream,0,0,0);round(eye,.086,.104,shade(C.ink,.25),.018,expression===1?.015:0,.021);
  round(eye,.052,.077,C.ink,.023,expression===1?.02:0,.034);round(eye,.022,.025,'#FFF8DD',.043,.038,.048);
  const brow=card(h,[[-.145,0],[-.07,.045],[.045,.05],[.145,.015],[.13,-.025],[.035,.013],[-.065,.008],[-.14,-.035]],C.ink,side*.25,expression===2?.41:expression===1?(side<0?.42:.30):.32,.19);
  brow.rotation.z=expression===1?(side<0?-.14:.035):expression===2?side*.13:side*.04;
 }
 card(h,[[-.09,.025],[-.06,.07],[.065,.07],[.1,.02],[.035,-.055],[-.025,-.055]],C.ink,0,-.17,.245);
 if(expression===2)round(h,.105,.14,C.ink,0,-.4,.205);
 else if(expression===1)card(h,[[-.11,-.025],[-.04,.008],[.055,.012],[.12,-.005],[.105,-.038],[.015,-.025],[-.07,-.048]],C.ink,0,-.38,.215);
 else card(h,[[-.17,.03],[-.085,-.035],[.05,-.045],[.18,.025],[.12,-.065],[.03,-.09],[-.08,-.07]],C.ink,0,-.36,.215);
 if(!headOnly){
  const pelvis=group(g,0,0,0);pelvis.name='body';
  for(const side of [-1,1]){
   const leg=group(pelvis,side*.29,.05,side<0?.05:-.02);leg.name='clover-leg';leg.rotation.z=side*.07;
   padded(leg,capsule(.31,.72),shade(C.accent,-.17),0,0,0,.28,Q=>Q.layer([[-.13,.5],[.13,.5],[.13,.56],[-.13,.56]],shade(C.accent,.1),{depth:.03}));
   const shoe=[[-.23,.07],[-.25,.18],[-.16,.29],[.08,.31],[.26,.24],[.32,.13],[.25,.045],[-.07,.02]];
   padded(leg,shoe,C.fur,side*.025,0,.17,.36,Q=>Q.layer([[-.19,.09],[.24,.07],[.28,.12],[-.2,.15]],shade(C.fur,-.12),{depth:.025}));
  }
  const bodyPts=[[-.39,.65],[-.55,.84],[-.57,1.16],[-.5,1.55],[-.34,1.91],[-.18,2.02],[.22,2.01],[.42,1.82],[.54,1.44],[.58,1.07],[.52,.8],[.33,.65]];
  const torso=padded(pelvis,bodyPts,C.accent,0,0,0,.32,Q=>{
   Q.layer([[-.29,1.89],[-.16,1.99],[.15,1.99],[.31,1.86],[.16,1.66],[-.13,1.67]],C.cream,{depth:.06});
   Q.layer([[-.37,.89],[.37,.89],[.33,1.59],[-.31,1.59]],shade(C.accent,.14),{depth:.1});
   for(const side of [-1,1]){Q.layer([[side*.28-.065,1.31],[side*.28+.065,1.31],[side*.29+.065,1.88],[side*.29-.065,1.88]],shade(C.accent,-.1),{depth:.06});Q.layer(ellipse(.055,.055,1.44).map(([a,b])=>[a+side*.28,b]),C.cloth,{depth:.06});}
   Q.layer([[-.23,1.03],[-.18,.94],[.17,.94],[.23,1.03],[.23,1.3],[-.23,1.3]],shade(C.accent,-.08),{depth:.085});
   for(let i=0;i<6;i++)Q.layer([[-.19+i*.07,1.03],[-.155+i*.07,1.03],[-.155+i*.07,1.05],[-.19+i*.07,1.05]],'#C8D6BA',{depth:.005});
  });torso.name='torso';
  for(const side of [-1,1]){
   const shoulder=group(g,side*.46,1.79,.04);shoulder.name=side<0?'left-arm':'right-arm';
   const bend=expression===1?(side===1?1.05:-.18):expression===2?side*.9:expression===3?-side*.14:-side*.16;
   shoulder.rotation.z=bend;
   padded(shoulder,capsule(.31,.55),C.accent,0,-.52,0,.25);
   const fore=group(shoulder,0,-.43,.09);fore.rotation.z=expression===1&&side===1?-.7:side*.12;
   padded(fore,capsule(.24,.39),C.fur,0,-.36,0,.21);
   panel(fore,.28,.095,shade(C.accent,.16),0,-.045,.125);
   const paw=round(fore,.17,.18,C.fur,.015,-.36,.15,Q=>{Q.layer(ellipse(.085,.055,-.02),'#DCB18B',{depth:.035});});
  }
 }
 g.userData.expression=expression;g.userData.staticPoseOnly=true;return g;
}

function daisy(parent,x,y,z,size=1){const g=group(parent,x,y,z);g.scale.setScalar(size);panel(g,.055,.75,C.leaf,0,0,0);for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const petal=round(g,.11,.2,C.cream,Math.cos(a)*.17,.85+Math.sin(a)*.17,.03);petal.rotation.z=a-Math.PI/2;}round(g,.11,.11,C.cloth,0,.85,.055);return g;}
function basket(parent,x,y,z){const g=group(parent,x,y,z);box(g,.8,.5,.6,'#B98959',0,0,0);card(g,[[-.44,0],[-.42,.6],[-.23,.87],[.23,.87],[.42,.6],[.44,0],[.34,0],[.32,.56],[.17,.74],[-.17,.74],[-.32,.56],[-.34,0]],'#926942',0,.12,0);for(let i=0;i<7;i++)panel(g,.045,.45,'#D6B376',-.34+i*.113,.04,.317);for(let i=0;i<4;i++)panel(g,.76,.025,i%2?'#9D744D':'#C79B61',0,.1+i*.095,.325);panel(g,.86,.075,'#D6B376',0,.45,.328);for(let i=0;i<4;i++)leaf(g,-.2+i*.14,.38,.1,.52,(i-1.5)*.3);return g;}

function paperCup(parent,x,y,z){
 const g=group(parent,x,y,z),r=.135,n=10;
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const p=panel(g,2*r*Math.sin(Math.PI/n),.27,i%3?C.cream:'#E5DAB8',Math.sin(a)*r*Math.cos(Math.PI/n),0,Math.cos(a)*r*Math.cos(Math.PI/n));p.rotation.y=a;}
 const opening=round(g,.123,.123,'#AFA582',0,.275,0);opening.rotation.x=-Math.PI/2;
 const rim=card(g,ellipse(.14,.14),C.cream,0,.28,0,null,[ellipse(.118,.118)]);rim.rotation.x=-Math.PI/2;
 card(g,ellipse(.085,.1),C.cream,.18,.155,.01,null,[ellipse(.048,.065)]);
 panel(g,.14,.045,C.accent,0,.1,.137);return g;
}


// A small folded-shell construction local to this art study; not a general rig.
function foldPanel(parent,worldPts,color,paint=null){
 const a=new THREE.Vector3(...worldPts[0]),b=new THREE.Vector3(...worldPts[1]),c=new THREE.Vector3(...worldPts[2]);
 const u=b.clone().sub(a).normalize(),n=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),v=n.clone().cross(u);
 const pts=worldPts.map(p=>{const d=new THREE.Vector3(...p).sub(a);return [d.dot(u),d.dot(v)];});
 const o=card(parent,pts,color,0,0,0,paint);o.position.copy(a);o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u,v,n));return o;
}
function tortoise(parent,x,y,z,cloth=true){
 const g=group(parent,x,y,z);g.name='tortoise-study';g.userData.feet=4;
 // Four short, rounded paper limbs, with visible toe marks and separate rear/front pairs.
 for(const a of [-1,1])for(const b of [-1,1]){
  const f=group(g,a*.8,.02,b*.57);f.name='tortoise-foot';f.userData.tortoiseFoot=true;f.rotation.z=-a*.12;
  const pts=[[-.19,.1],[-.18,.36],[-.12,.58],[.16,.55],[.21,.31],[.26,.12],[.16,.03],[-.09,.015]];
  padded(f,pts,shade(C.leaf,-.04),0,0,0,.3,Q=>{Q.layer([[-.11,.34],[.12,.32],[.14,.44],[-.1,.46]],shade(C.leaf,.14),{depth:.04});for(let i=0;i<3;i++)Q.layer(ellipse(.035,.05,.085).map(([a,b])=>[a-.08+i*.085,b]),'#D9D0A0',{depth:.035});});
 }
 const rings=[[.48,1.04,.676],[.70,1.16,.754],[1.02,1.08,.702],[1.24,.88,.572],[1.39,.50,.325]],N=16;
 for(let k=0;k<rings.length-1;k++)for(let i=0;i<N;i++){
  const a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2,lo=rings[k],hi=rings[k+1];
  const pts=[[Math.cos(a)*lo[1],lo[0],Math.sin(a)*lo[2]],[Math.cos(b)*lo[1],lo[0],Math.sin(b)*lo[2]],[Math.cos(b)*hi[1],hi[0],Math.sin(b)*hi[2]],[Math.cos(a)*hi[1],hi[0],Math.sin(a)*hi[2]]];
  foldPanel(g,pts,k===0?'#A99463':i%3===0?'#8C9561':i%3===1?'#A7A369':'#979660');
 }
 const top=round(g,.50,.325,'#A4A36A',0,1.395,0,Q=>{
  for(const [x,y,r] of [[-.28,0,.15],[0,0,.19],[.28,0,.15],[-.15,.18,.12],[.15,.18,.12],[-.15,-.18,.12],[.15,-.18,.12]])Q.layer(Array.from({length:6},(_,i)=>[x+Math.cos(i*Math.PI/3)*r,y+Math.sin(i*Math.PI/3)*r*.82]),'#838B57',{depth:.06});
 });top.rotation.x=-Math.PI/2;
 const neck=group(g,-1.02,.69,.06);neck.name='tortoise-neck';padded(neck,[[-.58,-.1],[-.6,.1],[-.18,.2],[.24,.1],[.21,-.16],[-.18,-.2]],C.leaf,0,0,0,.32);
 const head=group(g,-1.52,.79,.12);head.name='tortoise-head';head.rotation.z=.04;
 padded(head,[[-.43,-.11],[-.48,.08],[-.36,.3],[-.1,.38],[.23,.31],[.37,.14],[.32,-.14],[.11,-.24],[-.21,-.23]],C.leaf,0,0,0,.43,Q=>{Q.layer([[-.34,-.09],[-.09,-.17],[.24,-.1],[.19,-.22],[-.12,-.25],[-.35,-.19]],'#B5BC7B',{depth:.08});Q.layer(ellipse(.1,.065,-.03).map(([a,b])=>[a+.14,b]),'#A2AE74',{depth:.035});});
 for(const side of [-1,1]){const z=side*.235;round(head,.13,.15,C.cream,-.03,.15,z);round(head,.057,.09,C.ink,-.06,.15,z+side*.025);round(head,.018,.025,C.cream,-.048,.18,z+side*.038);}
 round(head,.023,.02,C.ink,-.37,.055,.23);card(head,[[-.25,0],[-.08,-.04],[.12,-.025],[.22,.035],[.18,-.015],[.09,-.06],[-.08,-.065]],C.ink,-.05,-.105,.245);
 const tail=padded(g,[[0,0],[.38,.08],[.06,.16]],C.leaf,1.02,.53,-.08,.06);
 if(cloth){
  const fabric=group(g);fabric.name='cloth';
  const cargo=group(g);cargo.name='picnic';
  const corner=[[-1.08,.05],[1.08,.05],[1.08,1.48],[-1.08,1.48]];
  const topcloth=card(fabric,corner,C.cloth,0,1.425,.74,Q=>{for(let i=0;i<8;i++)Q.layer([[-1.05+i*.29,0],[-1.025+i*.29,0],[-1.025+i*.29,1.48],[-1.05+i*.29,1.48]],'#F6E3A9',{depth:.008});for(let i=0;i<5;i++)Q.layer([[-1.08,i*.32],[1.08,i*.32],[1.08,i*.32+.024],[-1.08,i*.32+.024]],'#E8BB58',{depth:.008});});topcloth.rotation.x=-Math.PI/2;
  // Front valance drapes in visible paper folds instead of a vertical rectangular skirt.
  for(let i=0;i<6;i++){
   const x0=-1.08+i*.36,x1=x0+.36,low=(preReveal?.28:.89)+(.06*Math.cos(i*1.4));
   foldPanel(fabric,[[x0,1.425,.74],[x1,1.425,.74],[x1-.015,low,.82],[x0+.015,low-.055,.83]],i%2?shade(C.cloth,-.035):C.cloth);
  }
  for(const side of [-1,1])foldPanel(fabric,[[side*1.08,1.425,.74],[side*1.08,1.425,-.74],[side*1.15,preReveal?.38:.99,-.67],[side*1.19,preReveal?.29:.9,.7]],shade(C.cloth,-.04));
  for(const x of [-.63,-.17])paperCup(cargo,x,1.455,.40);
  const plate=round(cargo,.43,.29,C.cream,.45,1.45,.44);plate.rotation.x=-Math.PI/2;
  for(const dx of [-.12,.12])card(cargo,[[0,0],[.26,0],[0,.23]],'#D2A362',.32+dx,1.49,.47);
  const jug=box(cargo,.34,.48,.28,'#638D9D',.51,1.43,-.25);card(jug,ellipse(.11,.17),'#7CA5AF',.22,.26,0,null,[ellipse(.065,.11)]);card(jug,[[0,0],[.15,.12],[.15,.2],[-.03,.17]],'#7CA5AF',-.15,.3,.02);daisy(jug,0,.4,.16,.7);daisy(jug,.12,.44,0,.6);
 }
 return g;
}

// Static set dressing: broad layered silhouettes rather than rows of repeated ovals.
function organic(rx,ry,phase=0,n=48){return Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,r=1+.055*Math.sin(a*5+phase)+.035*Math.sin(a*3-phase);return [Math.cos(a)*rx*r,Math.sin(a)*ry*r];});}
function paintedCrown(parent,x,y,z,rx,ry,color,seed=0){
 return card(parent,organic(rx,ry,seed),color,x,y,z,Q=>{
  Q.layer(organic(rx*.8,ry*.76,seed+.4).map(([a,b])=>[a-rx*.12,b+ry*.08]),shade(color,.1),{depth:.12});
  for(let i=0;i<14;i++){const a=i*2.399+seed,rr=.24+.53*((i*7%13)/13),px=Math.cos(a)*rx*rr,py=Math.sin(a)*ry*rr;
   const motif=[[0,-ry*.13],[-rx*.09,-ry*.035],[-rx*.08,ry*.06],[0,ry*.16],[rx*.075,ry*.055],[rx*.09,-ry*.035]].map(([u,v])=>[px+u*Math.cos(a)-v*Math.sin(a),py+u*Math.sin(a)+v*Math.cos(a)]);
   Q.layer(motif,i%4===0?'#D1D494':i%3===0?shade(color,-.12):shade(color,.26),{depth:.04});
  }
 });
}
function tree(parent,x,z,height,color,seed=0){
 const g=group(parent,x,0,z);g.rotation.y=toy?.24:.1;
 const trunk=[[-.23,0],[.23,0],[.17,height*.42],[.6,height*.68],[.47,height*.73],[.05,height*.49],[-.05,height*.8],[-.25,height*.81],[-.2,height*.5],[-.52,height*.66],[-.64,height*.59],[-.22,height*.36]];
 card(g,trunk,'#B18A62',0,0,0,Q=>{Q.layer([[-.11,.2],[-.03,.2],[-.04,height*.55],[-.12,height*.55]],'#D6B88B',{depth:.05});for(let i=0;i<4;i++)Q.layer(ellipse(.035,.12,.45+i*.46).map(([a,b])=>[a+.08,b]),'#8D7453',{depth:.025});});
 const trunkSide=card(g,trunk,'#987B57',0,0,-.035);trunkSide.rotation.y=Math.PI/2;
 paintedCrown(g,0,height*.77,-.07,height*.34,height*.32,shade(color,-.12),seed);
 paintedCrown(g,-height*.15,height*.77,.11,height*.27,height*.25,color,seed+1);
 paintedCrown(g,height*.19,height*.84,.24,height*.25,height*.23,shade(color,.09),seed+2);
 if(toy){const cross=paintedCrown(g,0,height*.79,-.1,height*.3,height*.28,shade(color,-.1),seed+3);cross.rotation.y=Math.PI/2;}
}
function shrub(parent,x,z,size,color,seed=0){const g=group(parent,x,0,z);g.rotation.y=toy?.16:0;paintedCrown(g,0,size*.42,0,size*.8,size*.46,color,seed);paintedCrown(g,-size*.27,size*.45,.12,size*.48,size*.36,shade(color,.13),seed+1);return g;}
function tuft(parent,x,z,s=1,color=C.leaf){const g=group(parent,x,.015,z);g.scale.setScalar(s);for(let i=0;i<3;i++){const a=(i-1)*.45,l=card(g,[[0,0],[-.1,.23],[-.08,.5],[.04,.7],[.14,.46],[.1,.18]],i===1?shade(color,.18):color,(i-1)*.12,0,i*.018,Q=>Q.layer([[-.015,.1],[.015,.1],[.025,.51],[-.005,.48]],'#C1CF9A',{depth:.03}));l.rotation.z=-a;}return g;}
function flowerCluster(parent,x,z,s=1,coral=false){const g=group(parent,x,0,z);g.scale.setScalar(s);for(let i=0;i<3;i++){const f=daisy(g,(i-1)*.28,0,i%2*.16,.55+i*.11);if(coral){f.children.slice(1,-1).forEach(o=>{o.visible=false;});for(let k=0;k<5;k++){const a=k/5*Math.PI*2;round(f,.13,.15,'#D99583',Math.cos(a)*.16,.85+Math.sin(a)*.16,.06);}}}tuft(g,.2,-.1,.7);return g;}
function groundStone(x,z,s=1){const g=group(root,x,.02,z);g.scale.setScalar(s);const pts=[[-.45,0],[-.42,.22],[-.18,.39],[.23,.36],[.5,.16],[.4,0]];card(g,pts,'#ADB6A0',0,0,.18,Q=>{Q.layer([[-.33,.16],[-.13,.31],[.22,.28],[.36,.16]],'#D3D5BA',{depth:.05});});foldedSides(g,pts,.18,-.2,'#8F9E86');}
function environment(){
 // A real receiving ground is essential: r1 had only the background and one path card.
 const sheet=H.printGround(({g,W,H,ppu,X,Z,rnd,line})=>{
  g.fillStyle='#D9DFB8';g.fillRect(0,0,W,H);
  for(let i=0;i<75;i++){const x=-14+rnd()*28,z=-12+rnd()*28;g.fillStyle=['#D4DBB1','#C4D2A4','#E2E5C4'][i%3];g.beginPath();g.ellipse(X(x),Z(z),(1+rnd()*2)*ppu,(.5+rnd())*ppu,0,0,Math.PI*2);g.fill();}
  const path=[[-12,4.6],[-7,3],[-4,1.9],[-.3,1.6],[3.6,-.9],[4,-3.7],[1.2,-6.6],[-1,-10]];
  line(path,2.1,'#B5BC91');line(path,1.92,'#E4D2AA');line(path,1.64,'#EADBB9');
  for(let i=0;i<260;i++){const x=-11+rnd()*22,z=-9+rnd()*18;g.fillStyle=i%3?'#AEBD88':'#DEE3B9';g.beginPath();g.ellipse(X(x),Z(z),(.025+rnd()*.06)*ppu,.025*ppu,rnd()*3,0,Math.PI*2);g.fill();}
 },{ppu:40,seed:13202});sheet.material.normalScale?.setScalar(.12);
 // Back ring, midground trunks and side canopies establish a sheltered picnic clearing.
 for(const [x,z,h,col,k] of [[-8,-7,6.7,'#A4B984',0],[-4.7,-7.7,4.8,'#B1BF8A',2],[-1,-9,5.3,'#A5B789',3],[2.4,-8,5.5,'#7C9F75',4],[6.1,-6.3,6.3,'#8DA76E',6],[8.5,-2.5,6.5,'#63886A',7],[-6.7,-1.8,6.2,'#83A064',9]])tree(root,x,z,h,col,k);
 for(const [x,z,size,c,k] of [[-7,-4,2.1,'#7F9E6C',0],[-3.5,-5,1.7,'#94AD73',2],[.1,-5.7,1.5,'#A4B77D',4],[3.8,-4.7,1.4,'#88A776',5],[6.5,-2.3,1.9,'#6D926D',7],[-5.2,1.5,1.4,'#7A9B63',8],[5.8,1.4,1.4,'#7B9D64',10]])shrub(root,x,z,size,c,k);
 // Low fences live behind the action. B uses a stronger miniature construction.
 for(let i=0;i<8;i++){const x=-3.6+i*.95;const p=card(root,[[-.09,0],[.09,0],[.09,.9],[0,1.06],[-.09,.9]],'#C4AB80',x,.02,-3.3);if(toy)box(root,.14,.92,.14,'#B89C73',x,.01,-3.38);}
 for(const y of [.38,.72]){const rail=panel(root,7.1,.09,'#D9C39B',-.25,y,-3.22);}
 // Foreground framing: deliberately uneven, cropped clusters, leaving face/food unobstructed.
 shrub(root,-6.9,4.3,2.2,'#4F7E63',13);shrub(root,6.4,4.1,2.4,'#567F62',15);
 for(const [x,z,s,c] of [[-5,2.2,1.15,true],[-4.5,-1,.8,false],[-2.6,-3,.7,false],[4,-2,.9,true],[5,.9,1,false],[-5.2,4.7,1.3,false],[4.8,4.6,1.25,true]])flowerCluster(root,x,z,s,c);
 for(const [x,z,s] of [[-3.7,.3,.5],[-4.3,2.3,.7],[3.9,1.7,.55],[4.4,2.6,.7],[-1.9,-2.4,.55],[2.8,-2.1,.5]]){tuft(root,x,z,s);groundStone(x+.3,z+.15,s*.65);}
 // Small plant details stay outside the central action corridor.
 for(const [x,z] of [[-5.7,3.6],[-5.2,3.8],[5.1,3.3]]){const stem=group(root,x,0,z);leaf(stem,0,0,0,.9,-.5);leaf(stem,.3,0,.1,1.1,.3);}
}

// Independent still poses for editorial planning. No time interpolation or motion controller.
environment();
const c=clover(root,-1.85,0,.9,board.expression),t=tortoise(root,1.15,0,0,true);
const b=basket(root,-2.5,.7,1.15),s=group(root,-.9,0,-1.3);
box(s,.65,.1,.55,C.accent,0,.7,0);
for(const u of [-1,1])for(const v of [-1,1])box(s,.1,.7,.1,'#B79B73',u*.23,0,v*.18);
c.rotation.y=.18;
const ch=c.getObjectByName('head'),lh=c.getObjectByName('left-arm'),rh=c.getObjectByName('right-arm');
const th=t.getObjectByName('tortoise-head'),neck=t.getObjectByName('tortoise-neck'),fabric=t.getObjectByName('cloth'),cargo=t.getObjectByName('picnic');
function heldBasket(){b.position.set(c.position.x-.65,.70,c.position.z+.15);}
function reach(){rh.rotation.z=1.5;ch.rotation.z=-.10;ch.rotation.y=.35;}
function movePair(dx){c.position.x+=dx;t.position.x+=dx;heldBasket();}
switch(board.pose){
 case 'head':c.position.set(.25,0,1.45);ch.rotation.y=.65;ch.rotation.z=-.16;rh.rotation.z=2.18;heldBasket();b.position.x=c.position.x-.1;break;
 case 'bump':c.position.set(-1.1,0,1.06);ch.rotation.y=.35;heldBasket();break;
 case 'out':movePair(-1.05);s.position.set(c.position.x+.95,.7,1.15);reach();break;
 case 'back':movePair(.35);s.position.set(c.position.x+.95,.7,1.15);reach();break;
 case 'stop':ch.rotation.y=.35;ch.rotation.z=-.07;break;
 case 'circle':c.position.set(-1.35,0,.7);c.rotation.y=-.7;ch.rotation.y=.75;b.position.set(-.5,.85,-.15);t.position.set(1.5,0,-.35);break;
 case 'satisfied':lh.rotation.z=1.35;rh.rotation.z=-1.35;lh.position.z=.32;rh.position.z=.42;rh.position.y=1.7;ch.rotation.z=.10;break;
 case 'stretch':th.position.y=1.25;th.position.x=-1.18;neck.rotation.z=-.45;reach();break;
 case 'chase':t.rotation.y=.5;c.position.set(-1.3,0,1.5);reach();break;
 case 'bite':c.position.set(-2.8,0,1.2);reach();th.position.y=.95;break;
 case 'touch':c.position.set(-.22,0,1.0);ch.rotation.x=.4;break;
 case 'reveal':c.position.set(-1.65,0,1.25);ch.position.y=1.96;ch.rotation.y=.5;ch.rotation.x=.22;lh.position.y=1.25;rh.position.y=1.25;c.getObjectByName('torso').position.y=-.45;break;
 case 'ears':c.position.set(-1.65,0,1.25);break;
 case 'basketdown':c.position.set(-1.8,0,1.45);ch.rotation.x=.24;lh.rotation.z=-.5;break;
 case 'unload':case 'clear':c.position.set(-2.5,0,.9);ch.rotation.x=.18;break;
}
if(board.basket_owner==='shell')b.position.set(t.position.x,1.445,t.position.z-.05);
if(board.basket_owner==='grass')b.position.set(-1.25,.025,1.75);
if(board.leaf_owner==='mouth')leaf(th,-.36,-.08,.27,.68,Math.PI+.25);
if(board.picnic_owner==='grass'){
 root.attach(cargo);cargo.position.set(1.0,-1.415,2.05);
}
if(board.cloth==='grass'){
 fabric.visible=false;
 const flat=card(root,[[-.95,0],[.95,0],[1.05,1.35],[-1,1.4]],C.cloth,-2.9,.025,2.7,Q=>{
  for(let i=0;i<6;i++)Q.layer([[-.93+i*.35,0],[-.9+i*.35,0],[-.9+i*.35,1.35],[-.93+i*.35,1.35]],'#F6E3A9',{depth:.008});
 });flat.rotation.x=-Math.PI/2;
}
const wide={pos:[-2.4,5.9,13.4],target:[0,1.55,.1],fov:30};
const camera=board.pose==='bite'?{pos:[-.3,3.3,7.4],target:[.3,1.25,.2],fov:29}:board.pose==='touch'?{pos:[-1.5,2.5,8],target:[.3,.6,.7],fov:30}:board.pose==='reveal'?{pos:[-2.2,3.8,10.3],target:[0,1.4,.3],fov:30}:wide;
H.setCameraController((time,dt,ctx)=>applyCamera(ctx,camera));H.start();window.__papercraft.restart();window.__papercraft.step(0);
root.updateMatrixWorld(true);H.camera.updateMatrixWorld(true);
document.querySelector('#eyebrow').textContent=`${board.id} / ${board.beat_id} / ${board.shot_id} · STORYBOARD ĐỀ XUẤT`;
document.querySelector('#title').textContent=board.title;
document.querySelector('#action').innerHTML=`<b>${board.action}</b><br>${board.information}`;
const overlays=[];
function project(x,y,z){const v=new THREE.Vector3(x,y,z).project(H.camera);return[(v.x+1)*640,(1-v.y)*360];}
function callout(text,point,x,y){const [px,py]=project(...point);overlays.push(`<line x1="${x+60}" y1="${y+25}" x2="${px}" y2="${py}" stroke="#705944" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#tip)"/>`);const tag=document.createElement('div');tag.className='tag';tag.textContent=text;tag.style.left=(x/12.8)+'%';tag.style.top=(y/7.2)+'%';document.querySelector('#notes').append(tag);}
function flow(path){overlays.push(`<path d="${path}" fill="none" stroke="#B56C45" stroke-width="3" stroke-dasharray="9 6" marker-end="url(#tip)"/>`);}
const hp=th.getWorldPosition(new THREE.Vector3());
if(board.pose==='head'){callout('Nhìn hoa', [c.position.x+.1,2.75,c.position.z],860,145);callout('Mũi → rau',hp.toArray(),270,380);}
if(board.pose==='bump')callout('Cốc → bụng · cần thử contact',[.52,1.58,.5],850,250);
if(['out','back'].includes(board.pose))flow(board.pose==='out'?'M 740 540 Q 520 580 330 540':'M 330 540 Q 520 580 740 540');
if(board.pose==='stop')callout('Cue mắt chỉ audience',hp.toArray(),800,360);
if(board.pose==='circle'){callout('Giỏ sau lưng',b.position.toArray(),275,220);flow('M 500 540 C 880 590 920 360 730 345');}
if(board.pose==='satisfied')callout('Giỏ ở giữa · dừng',b.position.toArray(),820,210);
if(board.pose==='stretch'){callout('Vẫn chưa chạm rau',hp.toArray(),270,230);flow('M 870 530 Q 1010 420 890 360');}
if(board.pose==='chase'){flow('M 740 540 Q 1000 450 850 330');callout('1 cốc → 2 đĩa → 3 hoa',[1.15,1.5,.4],230,210);}
if(board.pose==='bite'){callout('Lá rời mép giỏ',b.position.toArray(),865,180);callout('Bắt mép lá',hp.toArray(),230,360);flow('M 690 240 Q 480 260 390 420');}
if(board.pose==='touch')callout('Không giẫm đau',[.2,.16,.78],830,200);
if(board.pose==='reveal')callout('Đầu + 4 chân cùng thân',[1.1,.5,.2],850,250);
if(board.pose==='basketdown')callout('Giỏ xuống cỏ trước',b.position.toArray(),250,390);
if(board.pose==='unload')callout('Khăn vẫn trên mai',[1.15,1.42,0],850,220);
if(board.pose==='clear')callout('Khăn xuống cuối',[-2.9,.05,2.1],820,380);
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 1280 720');svg.innerHTML='<defs><marker id="tip" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="#B56C45"/></marker></defs>'+overlays.join('');document.querySelector('#notes').prepend(svg);
let meshes=0,finite=true,feet=0;root.traverse(o=>{if(o.userData.tortoiseFoot)feet++;if(o.isMesh){meshes++;const a=o.geometry.attributes.position?.array;if(a)for(const n of a)if(!Number.isFinite(n))finite=false;}});
window.__kidsStudy={ready:true,panel:board.id,beat:board.beat_id,shot:board.shot_id,meshes,finite_vertices:finite,tortoise_feet:feet,three_revision:THREE.REVISION,camera,scope:'STATIC_STORYBOARD_R1_ONLY',authored_owners:{basket:board.basket_owner,leaf:board.leaf_owner,picnic:board.picnic_owner,cloth:board.cloth},contact_verified:false};
