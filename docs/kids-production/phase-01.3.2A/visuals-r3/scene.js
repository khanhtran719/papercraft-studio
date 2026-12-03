/* Revision 3: refined plant silhouettes, picnic detail and closer composition.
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
const q=new URLSearchParams(location.search), toy=q.get('direction')==='B', faces=q.get('mode')==='faces';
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
function clover(parent,x,y,z,expression=0,headOnly=false){
 const g=group(parent,x,y,z);g.name='clover-candidate-'+(toy?'C2':'C1');const h=group(g,0,headOnly?0:2.25,.08);
 const headOutline=toy?[[-.65,-.35],[-.68,.25],[-.45,.55],[.45,.55],[.68,.25],[.65,-.35],[.4,-.6],[-.4,-.6]]:ellipse(.66,.62);
 card(h,headOutline,C.fur,0,0,-.16);foldedSides(h,headOutline,.005,-.14,shade(C.fur,-.12));
 card(h,headOutline,C.fur,0,0,0,Q=>{Q.layer(ellipse(.47,.34,-.18),C.cream,{depth:.12});Q.layer(ellipse(.1,.055,-.14),'#D9987F',{depth:.05});});
 for(const s of [-1,1]){
  const ear=group(h,s*.46,.3,-.055);ear.rotation.z=expression===3?s*1.32:s*(toy?.56:.24);
  const outline=toy?[[-.15,-.02],[-.25,.7],[-.12,1.1],[.15,1.14],[.28,.87],[.19,.05]]:[[0,0],[-.22,.4],[-.18,1.14],[0,1.4],[.2,1.14],[.23,.4]];
  card(ear,outline,C.fur,0,0,0,Q=>Q.layer(outline.map(([a,b])=>[a*.55,b*.8+.08]),'#DEA390',{depth:.1}));
  const eye=group(h,s*.235,.07,.05);round(eye,.13,expression===2?.155:.105,C.cream,0,0,0);
  round(eye,.054,.07,C.ink,expression===1?s*.02:.025,expression===2?.018:0,.031);
  round(eye,.016,.02,C.cream,.036,.035,.042);
  const b=panel(h,.22,.035,C.ink,s*.235,expression===2?.34:.24,.075);b.rotation.z=expression===1?(s<0?-.08:.22):expression===2?s*.13:0;
 }
 round(h,.11,.08,C.ink,0,-.16,.09);
 if(expression===2)round(h,.09,.115,C.ink,0,-.4,.08);
 else{const mouth=card(h,[[-.15,0],[0,-.055],[.15,0],[.11,-.06],[0,-.09],[-.11,-.06]],C.ink,0,-.34,.08);mouth.rotation.z=expression===1?.22:0;}
 if(!headOnly){
  const torso=toy?[[-.46,.6],[.46,.6],[.53,1.75],[.34,1.9],[-.34,1.9],[-.53,1.75]]:[[-.58,.55],[.58,.55],[.62,1.03],[.34,1.91],[-.32,1.91],[-.62,1.03]];
  card(g,torso,C.accent,0,0,-.1);foldedSides(g,torso,.035,-.08,shade(C.accent,-.12));card(g,torso,C.accent,0,0,.06,Q=>{Q.layer([[-.27,.85],[.3,.85],[.25,1.45],[-.25,1.45]],shade(C.accent,.18),{depth:.12});Q.layer(ellipse(.075,.08,1.2),C.cloth,{depth:.13});Q.layer([[-.2,.9],[.2,.9],[.2,1.14],[-.2,1.14]],shade(C.accent,-.1),{depth:.08});for(let i=0;i<5;i++)Q.layer([[-.18+i*.08,.94],[-.15+i*.08,.94],[-.15+i*.08,.96],[-.18+i*.08,.96]],C.cream,{depth:.015});});
  for(const s of [-1,1]){box(g,.25,.55,.27,C.fur,s*.28,.06,0);round(g,.24,.13,C.fur,s*.28,.13,.18);const arm=group(g,s*.46,1.63,.08);arm.name=s<0?'left-arm':'right-arm';arm.rotation.z=-s*.18;panel(arm,.25,.68,C.accent,0,-.63,0);round(arm,.19,.23,C.fur,0,-.74,.025);}
 }
 return g;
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

function tortoise(parent,x,y,z,cloth=true){
 const g=group(parent,x,y,z);g.name='tortoise-study';g.userData.feet=4;
 for(const a of [-1,1])for(const b of [-1,1]){const foot=group(g,a*.71,.05,b*.48);foot.name='foot';box(foot,.3,.42,.3,C.leaf,0,0,0);round(foot,.21,.13,C.leaf,0,.08,.18);}
 // Layered shell and folded top are static shape candidates, not a load-tested rig.
 const shell=[[-1.0,.42],[-1.02,.72],[-.8,1.14],[-.35,1.42],[.35,1.42],[.8,1.14],[1.02,.72],[1,.42]];
 card(g,shell,C.shell,0,0,-.6);foldedSides(g,shell,.61,-.59,shade(C.shell,-.12));card(g,shell,C.shell,0,0,.63,Q=>{Q.layer([[-.7,.54],[-.7,.94],[0,1.23],[.7,.94],[.7,.54]],'#BA9561',{depth:.2});Q.layer([[-.31,.62],[-.37,1],[0,1.15],[.37,1],[.31,.62]],'#8F8054',{depth:.16});});
 const head=group(g,-1.15,.7,.34);round(head,.43,.32,C.leaf,0,0,0);round(head,.12,.13,C.cream,-.1,.09,.05);round(head,.05,.07,C.ink,-.11,.09,.08);round(head,.035,.035,C.ink,-.34,-.01,.06);panel(head,.15,.02,C.ink,-.26,-.14,.06);
 if(cloth){
  const top=card(g,[[-1.125,0],[1.125,0],[1.125,1.5],[-1.125,1.5]],C.cloth,0,1.47,.76,Q=>{for(let i=0;i<8;i++)Q.layer([[-1.125+i*.29,0],[-1.09+i*.29,0],[-1.09+i*.29,1.5],[-1.125+i*.29,1.5]],'#F5DEA0',{depth:.005});for(let i=0;i<5;i++)Q.layer([[-1.125,i*.31],[1.125,i*.31],[1.125,i*.31+.025],[-1.125,i*.31+.025]],'#E8BA56',{depth:.005});});top.rotation.x=-Math.PI/2;
  card(g,[[-1.13,0],[-1.1,-.57],[-.78,-.49],[-.4,-.66],[0,-.48],[.4,-.64],[.82,-.48],[1.13,-.56],[1.13,0]],C.cloth,0,1.45,.79,Q=>{Q.layer([[-1.02,-.05],[1.02,-.05],[1.02,-.11],[-1.02,-.11]],'#E4B34E',{depth:.05});for(let i=0;i<8;i++)Q.layer([[-1.05+i*.29,-.14],[-1.02+i*.29,-.14],[-1.02+i*.29,-.43],[-1.05+i*.29,-.43]],'#F5DEA0',{depth:.008});for(let i=0;i<16;i++)Q.layer([[-1+i*.13,-.43],[-.95+i*.13,-.43],[-.95+i*.13,-.445],[-1+i*.13,-.445]],'#FFF0BC',{depth:.006});});
  for(const x of [-.63,-.17])paperCup(g,x,1.49,.43);
  const plate=round(g,.43,.29,C.cream,.45,1.5,.5);plate.rotation.x=-Math.PI/2;
  for(const dx of [-.12,.12])card(g,[[0,0],[.26,0],[0,.23]],'#D2A362',.32+dx,1.54,.51);
  const jug=box(g,.34,.48,.28,'#638D9D',.51,1.49,-.25);card(jug,ellipse(.11,.17),'#7CA5AF',.22,.26,0,null,[ellipse(.065,.11)]);card(jug,[[0,0],[.15,.12],[.15,.2],[-.03,.17]],'#7CA5AF',-.15,.3,.02);daisy(jug,0,.4,.16,.7);daisy(jug,.12,.44,0,.6);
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

if(faces){for(let i=0;i<4;i++){const h=clover(root,(i-1.5)*3.0,1.55,0,i,true);h.scale.setScalar(1.2);}}
else{environment();const c=clover(root,-1.85,0,.8,0);c.rotation.y=.18;c.children[0].rotation.z=-.06;tortoise(root,1.35,0,.25,true);basket(root,-2.5,.34,1.14);const stool=group(root,-.7,0,-1.2);box(stool,.65,.1,.55,C.accent,0,.7,0);for(const s of [-1,1])for(const t of [-1,1])box(stool,.1,.7,.1,'#B79B73',s*.23,0,t*.18);}
const camera=faces?{pos:[0,3.2,18],target:[0,2.1,0],fov:32}:toy?{pos:[6.5,7.2,15],target:[0,1.5,0],fov:31}:{pos:[2.3,6.5,15.1],target:[0,1.55,0],fov:30};
H.setCameraController((t,dt,ctx)=>applyCamera(ctx,camera));H.start();window.__papercraft.restart();window.__papercraft.step(0);
let meshes=0,finite=true;root.traverse(o=>{if(o.isMesh){meshes++;const a=o.geometry.attributes.position?.array;if(a)for(const n of a)if(!Number.isFinite(n))finite=false;}});
window.__kidsStudy={ready:true,direction:toy?'B':'A',mode:faces?'faces':'scene',meshes,finite_vertices:finite,three_revision:THREE.REVISION,tortoise_feet:faces?null:4,scope:'STATIC_ART_REVISION_3_ONLY',camera};
