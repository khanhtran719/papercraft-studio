// EXP-AV01 experimental adaptation of visuals-r5 A/C1; no canonical/art acceptance.
import * as THREE from 'three';
import {makeCard,paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {shade} from 'papercraft/lib/paperkit-2d.js';
import {ellipse,createPaperTools} from '/runtime/assets/paper.mjs';
import {createLayeredRig} from '/runtime/characters/layered-rig.mjs';
import {createRegistry} from '/runtime/assets/registry.mjs';
export function buildAssets(H,profile,manifest){
 const v=profile.values;
 if(v.visual.style!=='Playful Paper Storybook'||v.technical.fps!==30)throw new Error('AV01 profile mismatch');
 const toy=false;
 const C={ground:'#E5E8C8',fur:'#D2A16B',accent:v.color.palette[1],coral:v.color.palette[2],ink:'#354C43',leaf:'#69935E',cloth:v.color.palette[0],cream:'#FFF1D3',shell:'#9D7954'};
 const P=createPaperTools({THREE,makeCard:(pts,opts)=>makeCard(pts,{...opts,effects:.55}),paperTextures,shade},H,{seed:13201,texture:{color:'#FFF5E0',seed:13201,size:256,unitsPerTile:3,normalStrength:.18,fibres:.12,mottle:.003},thickness:.026,edgeWidth:.004,pxPerUnit:80,normalScale:.04,tone:.005,labelColor:C.cream,labelInk:C.ink});
 const {card,panel,box,foldedSides}=P;const root=new THREE.Group();H.scene.add(root);
function group(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;}
function round(parent,rx,ry,color,x,y,z,detail){return card(parent,ellipse(rx,ry),color,x,y,z,detail);}
function leaf(parent,x,y,z,size=.35,tilt=0){const l=card(parent,[[0,0],[-.5,.38],[-.46,.75],[0,1],[.48,.72],[.5,.38]],(size===.65?'#B5CE6A':C.leaf),x,y,z,Q=>Q.layer([[-.025,.1],[.025,.1],[.025,.82],[-.025,.82]],'#C3CD91',{depth:.08}));l.scale.setScalar(size);l.rotation.z=tilt;return l;}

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
  padded(pelvis,bodyPts,C.accent,0,0,0,.32,Q=>{
   Q.layer([[-.29,1.89],[-.16,1.99],[.15,1.99],[.31,1.86],[.16,1.66],[-.13,1.67]],C.cream,{depth:.06});
   Q.layer([[-.37,.89],[.37,.89],[.33,1.59],[-.31,1.59]],shade(C.accent,.14),{depth:.1});
   for(const side of [-1,1]){Q.layer([[side*.28-.065,1.31],[side*.28+.065,1.31],[side*.29+.065,1.88],[side*.29-.065,1.88]],shade(C.accent,-.1),{depth:.06});Q.layer(ellipse(.055,.055,1.44).map(([a,b])=>[a+side*.28,b]),C.cloth,{depth:.06});}
   Q.layer([[-.23,1.03],[-.18,.94],[.17,.94],[.23,1.03],[.23,1.3],[-.23,1.3]],shade(C.accent,-.08),{depth:.085});
   for(let i=0;i<6;i++)Q.layer([[-.19+i*.07,1.03],[-.155+i*.07,1.03],[-.155+i*.07,1.05],[-.19+i*.07,1.05]],'#C8D6BA',{depth:.005});
  });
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
function basket(parent,x,y,z){const g=group(parent,x,y,z);box(g,.8,.5,.6,'#B98959',0,0,0);card(g,[[-.44,0],[-.42,.6],[-.23,.87],[.23,.87],[.42,.6],[.44,0],[.34,0],[.32,.56],[.17,.74],[-.17,.74],[-.32,.56],[-.34,0]],'#926942',0,.12,0);for(let i=0;i<7;i++)panel(g,.045,.45,'#D6B376',-.34+i*.113,.04,.317);for(let i=0;i<4;i++)panel(g,.76,.025,i%2?'#9D744D':'#C79B61',0,.1+i*.095,.325);panel(g,.86,.075,'#D6B376',0,.45,.328);for(let i=0;i<4;i++)leaf(g,-.2+i*.14,.38,.1,.52,(i-1.5)*.3).name='lettuce-bunch-'+i;return g;}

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
 const g=group(parent,x,y,z);g.name='tortoise';g.userData.feet=4;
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
 const neck=group(g,-1.02,.69,.06);neck.name='neck';padded(neck,[[-.58,-.1],[-.6,.1],[-.18,.2],[.24,.1],[.21,-.16],[-.18,-.2]],C.leaf,0,0,0,.32);
 const head=group(g,-1.52,.79,.12);head.name='head';head.rotation.z=.04;
 padded(head,[[-.43,-.11],[-.48,.08],[-.36,.3],[-.1,.38],[.23,.31],[.37,.14],[.32,-.14],[.11,-.24],[-.21,-.23]],C.leaf,0,0,0,.43,Q=>{Q.layer([[-.34,-.09],[-.09,-.17],[.24,-.1],[.19,-.22],[-.12,-.25],[-.35,-.19]],'#B5BC7B',{depth:.08});Q.layer(ellipse(.1,.065,-.03).map(([a,b])=>[a+.14,b]),'#A2AE74',{depth:.035});});
 for(const side of [-1,1]){const z=side*.235;round(head,.13,.15,C.cream,-.03,.15,z);round(head,.057,.09,C.ink,-.06,.15,z+side*.025);round(head,.018,.025,C.cream,-.048,.18,z+side*.038);}
 round(head,.023,.02,C.ink,-.37,.055,.23);card(head,[[-.25,0],[-.08,-.04],[.12,-.025],[.22,.035],[.18,-.015],[.09,-.06],[-.08,-.065]],C.ink,-.05,-.105,.245);
 const tail=padded(g,[[0,0],[.38,.08],[.06,.16]],C.leaf,1.02,.53,-.08,.06);
 if(cloth){
  const corner=[[-1.08,.05],[1.08,.05],[1.08,1.48],[-1.08,1.48]];
  const topcloth=card(g,corner,C.cloth,0,1.425,.74,Q=>{for(let i=0;i<8;i++)Q.layer([[-1.05+i*.29,0],[-1.025+i*.29,0],[-1.025+i*.29,1.48],[-1.05+i*.29,1.48]],'#F6E3A9',{depth:.008});for(let i=0;i<5;i++)Q.layer([[-1.08,i*.32],[1.08,i*.32],[1.08,i*.32+.024],[-1.08,i*.32+.024]],'#E8BB58',{depth:.008});});topcloth.rotation.x=-Math.PI/2;
  // Front valance drapes in visible paper folds instead of a vertical rectangular skirt.
  for(let i=0;i<6;i++){
   const x0=-1.08+i*.36,x1=x0+.36,low=.89+(.06*Math.cos(i*1.4));
   foldPanel(g,[[x0,1.425,.74],[x1,1.425,.74],[x1-.015,low,.82],[x0+.015,low-.055,.83]],i%2?shade(C.cloth,-.035):C.cloth);
  }
  for(const side of [-1,1])foldPanel(g,[[side*1.08,1.425,.74],[side*1.08,1.425,-.74],[side*1.15,.99,-.67],[side*1.19,.9,.7]],shade(C.cloth,-.04));
  for(const x of [-.63,-.17])paperCup(g,x,1.455,.40);
  const plate=round(g,.43,.29,C.cream,.45,1.45,.44);plate.rotation.x=-Math.PI/2;
  for(const dx of [-.12,.12])card(g,[[0,0],[.26,0],[0,.23]],'#D2A362',.32+dx,1.49,.47);
  const jug=box(g,.34,.48,.28,'#638D9D',.51,1.43,-.25);card(jug,ellipse(.11,.17),'#7CA5AF',.22,.26,0,null,[ellipse(.065,.11)]);card(jug,[[0,0],[.15,.12],[.15,.2],[-.03,.17]],'#7CA5AF',-.15,.3,.02);daisy(jug,0,.4,.16,.7);daisy(jug,.12,.44,0,.6);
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
function flowerCluster(parent,x,z,s=1,coral=false){const g=group(parent,x,0,z);g.scale.setScalar(s);for(let i=0;i<3;i++){const f=daisy(g,(i-1)*.28,0,i%2*.16,.55+i*.11);if(coral){f.children.slice(1,-1).forEach(o=>{o.visible=false;});for(let k=0;k<5;k++){const a=k/5*Math.PI*2;round(f,.13,.15,C.coral,Math.cos(a)*.16,.85+Math.sin(a)*.16,.06);}}}tuft(g,.2,-.1,.7);return g;}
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

 const environmentRoot=group(root);const before=new Set(root.children);environment();
 for(const o of [...root.children])if(!before.has(o))environmentRoot.attach(o);
 const registry=createRegistry(manifest.definitions);
 const instantiate=(id,factory)=>registry.instantiate(id,id,'experimental-A-C1',factory).object;
 instantiate('garden',()=>environmentRoot);
 const cl=instantiate('clover',()=>clover(root,0,0,0));
 cl.userData.staticPoseOnly=false;
 const head=cl.getObjectByName('head'),body=cl.getObjectByName('body');
 for(const a of [...cl.children])if(a.name.endsWith('-arm'))cl.remove(a);
 const oldLegs=[...body.children].filter(o=>o.name==='clover-leg');oldLegs.forEach(o=>body.remove(o));
 const arms={};for(const side of [-1,1]){
  const upper=group(cl),fore=group(cl),hand=group(cl);
  padded(upper,capsule(.30,.56),C.accent,0,0,0,.22);
  padded(fore,capsule(.23,.48),C.fur,0,0,0,.20);
  round(hand,.17,.17,C.fur,0,0,0,Q=>Q.layer(ellipse(.08,.05),C.coral,{depth:.02}));
  arms[side]={upper,fore,hand,shoulder:new THREE.Vector3(side*.46,1.79,.04)};
 }
 const eyes=[],brows=[];
 for(const side of [-1,1]){
  const eye=head.children.find(o=>Math.abs(o.position.x-side*.25)<1e-6&&Math.abs(o.position.y-.1)<1e-6);
  const pupil=group(eye);for(const o of [...eye.children].slice(1))if(o!==pupil)pupil.add(o);eyes.push(pupil);
  brows.push(head.children.find(o=>o.isMesh&&Math.abs(o.position.x-side*.25)<1e-6&&Math.abs(o.position.y-.32)<1e-6));
 }
 const mouth=head.children.filter(o=>o.isMesh).at(-1);
 const questioningMouth=card(head,[[-.11,-.025],[-.04,.008],[.055,.012],[.12,-.005],[.105,-.038],[.015,-.025],[-.07,-.048]],C.ink,0,-.38,.22);
 const legs=[],feet=[];
 for(const side of [-1,1]){
  const upper=group(cl),lower=group(cl),foot=group(cl);
  padded(upper,capsule(.31,.5),shade(C.accent,-.08),0,0,0,.23);
  padded(lower,capsule(.27,.5),C.accent,0,0,0,.22);
  padded(foot,[[-.23,0],[-.25,.13],[-.16,.26],[.08,.28],[.26,.21],[.32,.1],[.25,0]],C.fur,0,0,.07,.34);
  foot.name=side<0?'clover-foot-left':'clover-foot-right';feet.push(foot);legs.push(upper);
  foot.userData.lower=lower;foot.userData.side=side;
 }
 const rig=createLayeredRig(THREE,{arms,head,eyes,brows,mouth,questioningMouth,legs},{upperLength:.56,foreLength:.48,minReach:.12,maxReach:1.035,handOffset:0,eyeTravel:.065,browAngle:.22,mouthAngle:.1,smileThreshold:.3,defaultPose:{left:[-.65,1.05,.25],right:[.65,1.05,.25],headYaw:0,headTilt:0,gaze:0,concern:0,smile:.5,stride:0}});
 const turtle=instantiate('tortoise',()=>tortoise(root,0,0,0,false));
 const turtleFeet=turtle.children.filter(o=>o.userData.tortoiseFoot);turtleFeet.forEach((o,i)=>{o.name='tortoise-foot-'+i;o.rotation.z=0;});
 const turtleHead=turtle.getObjectByName('head'),neck=turtle.getObjectByName('neck');
 const turtleShins=turtleFeet.map(()=>{const shin=group(turtle);padded(shin,capsule(.22,1),C.leaf,0,0,0,.16);return shin;});
 const mouthAnchor=group(turtleHead,-.30,-.105,.245);mouthAnchor.name='mouth-contact';
 const props={};
 props.basket=instantiate('basket',()=>basket(root,0,0,0));
 panel(props.basket,.44,.09,'#926942',0,.79,.015); // folded handle bridge at the real grip surface
 props['cup-1']=instantiate('cup-1',()=>paperCup(root,0,0,0));props['cup-2']=instantiate('cup-2',()=>paperCup(root,0,0,0));
 props.plate=instantiate('plate',()=>{const g=group(root);const p=round(g,.43,.29,C.cream,0,.015,0);p.rotation.x=-Math.PI/2;for(const dx of [-.12,.12])card(g,[[0,0],[.26,0],[0,.23]],'#D2A362',dx,.05,0);return g;});
 props.jug=instantiate('jug',()=>{const g=box(root,.34,.48,.28,'#638D9D',0,0,0);card(g,ellipse(.11,.17),'#7CA5AF',.22,.26,0,null,[ellipse(.065,.11)]);const bent=daisy(g,0,.4,.06,.75);bent.rotation.set(.05,0,-.1);bent.name='daisy-straightened';daisy(g,.12,.44,0,.6).name='daisy-second';return g;});
 props.stool=instantiate('stool',()=>{const g=group(root);box(g,.65,.1,.55,C.accent,0,.7,0);for(const x of [-1,1])for(const z of [-1,1])box(g,.1,.7,.1,'#B79B73',x*.23,0,z*.18);return g;});
 const cloth=instantiate('cloth-yellow',()=>group(root));props['cloth-yellow']=cloth;
 const top=panel(cloth,2.16,1.48,C.cloth,0,0,.74);top.rotation.x=-Math.PI/2;
 const hems=[];for(const side of [-1,1]){
  const front=group(cloth,0,0,side*.74);front.rotation.y=side<0?Math.PI:0;
  card(front,[[-1.08,0],[1.08,0],[1.02,-.55],[.45,-.62],[0,-.56],[-.5,-.64],[-1.04,-.56]],C.cloth,0,0,0,Q=>{for(let i=0;i<7;i++)Q.layer([[-1+i*.3,0],[-.97+i*.3,0],[-.97+i*.3,-.54],[-1+i*.3,-.54]],'#F7E7AB',{depth:.01});});hems.push(front);
  const end=group(cloth,side*1.08,0,0);end.rotation.y=side*Math.PI/2;card(end,[[-.74,0],[.74,0],[.68,-.5],[-.68,-.5]],shade(C.cloth,-.04));hems.push(end);
 }
 props['loose-leaf']=instantiate('loose-leaf',()=>leaf(root,0,0,0,.65));
 // Object3D support/grip anchors sit on actual paper surfaces, independent of motion targets.
 for(const hem of hems)hem.userData.hingeYaw=hem.rotation.y;
 const anchors={};for(const [id,o]of Object.entries(props)){
  anchors[id]={base:group(o),grip:group(o,...(id==='basket'?[0,.83,0]:id==='stool'?[0,.8,-.24]:id==='cloth-yellow'?[-.95,0,.65]:id==='loose-leaf'?[0,0,0]:id==='plate'?[.36,.025,.12]:[0,.13,.12]))};
 }
 const shellSurface=group(turtle,0,1.455,0);
 const daisyStem=group(props.jug.getObjectByName('daisy-straightened'),0,.33,0);daisyStem.name='actual-daisy-stem-grip';
 const turtleEyes=turtleHead.children.filter(o=>o.isMesh&&Math.abs(o.position.y-.15)<1e-6);
 const jaw=group(turtleHead,-.30,-.105,.245);card(jaw,[[0,0],[.48,-.04],[.56,.05],[.46,-.12],[.12,-.14]],shade(C.leaf,.12));
 const bunch=group(props.basket);bunch.name='lettuce-bunch';for(const o of [...props.basket.children].filter(o=>o.name.startsWith('lettuce-bunch-')))bunch.attach(o);
 props.plate.children.forEach((o,i)=>o.name=i===0?'plate-surface':'sandwich-'+i);
 function segment(node,a,b){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);node.position.copy(A);node.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());}
 function poseClover(s){
  cl.position.set(...s.position);cl.rotation.y=s.yaw;cl.updateMatrixWorld(true);
  const lean=s.lean||0,cy=Math.cos(lean),sy=Math.sin(lean);
  head.position.set(0,.7+1.75*cy-s.crouch,.06+1.75*sy);
  body.rotation.x=lean;body.position.set(0,.05-s.crouch+.65*(1-cy),-.65*sy);
  for(const side of [-1,1])arms[side].shoulder.set(side*.46,.7+1.09*cy-s.crouch,.04+1.09*sy);
  const local=p=>cl.worldToLocal(new THREE.Vector3(...p)).toArray();
  rig.pose({...s.face,left:local(s.hands.left),right:local(s.hands.right),stride:0});
  head.rotation.x=s.headPitch+lean;for(const e of eyes)e.position.y=s.gazeY;
  for(const side of [-1,1]){const ear=head.getObjectByName(side<0?'ear-left':'ear-right');ear.position.z=-.055+.38*s.ears;ear.rotation.x=s.ears*Math.PI;ear.rotation.z=side*.26-side*.7*s.ears;}
  feet.forEach((foot,i)=>{const p=local(s.feet[i]);foot.position.set(...p);foot.rotation.y=(s.feetYaw?.[i]??s.yaw)-s.yaw;const side=foot.userData.side,hip=[side*.29,.98-s.crouch,0],ankle=[p[0],p[1]+.2,p[2]],A=new THREE.Vector3(...ankle),B=new THREE.Vector3(...hip),delta=B.clone().sub(A),distance=delta.length(),middle=A.clone().add(B).multiplyScalar(.5),bend=Math.sqrt(Math.max(0,.5*.5-distance*distance/4));if(distance>=.999)throw new Error('unreachable Clover leg '+distance);const axis=delta.clone().normalize(),forward=new THREE.Vector3(0,0,1);forward.addScaledVector(axis,-forward.dot(axis));if(forward.lengthSq()<1e-8)forward.set(1,0,0);middle.addScaledVector(forward.normalize(),bend);const knee=middle.toArray();segment(legs[i],knee,hip);segment(foot.userData.lower,ankle,knee);});
 }
 return {daisyStem,root,environment:environmentRoot,registry,C,props,anchors,clover:cl,rig,arms,legs,feet,head,eyes,brows,poseClover,turtle,turtleFeet,turtleShins,turtleHead,turtleEyes,jaw,neck,mouthAnchor,shellSurface,hems,THREE};
}
