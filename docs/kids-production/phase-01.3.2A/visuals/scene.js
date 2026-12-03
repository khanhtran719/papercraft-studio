/* Static art study only. No action clock, capture motion, or production asset promotion.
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
const H=createHarness({ground:C.ground,stock:'#F6EEDC',autoOpen:false,roam:true,heroHeight:3.2,bounds:{x0:-15,x1:15,z0:-12,z1:16},view:{pitch:24,dist:22,target:[0,1.6,0],fov:34},light:{key:'#FFE9C7',keyIntensity:1.5,keyDir:[-1,1.4,.9],fill:'#D2E0D8',fillIntensity:.7,sky:'#E1E7CD',skyIntensity:.6,ground:C.ground,leak:'#7B9B87',shadowExtent:15,mapSize:2048,softness:.3,maxPenumbra:.5},lens:{exposure:1.05,tint:[1,1,1],contrast:1.02,saturation:1,focusBand:.88,ramp:.6,maxBlur:1.5,depthWeight:.3,ao:.22,aoRadius:.4,aoBias:.03,hazeAmount:0,grain:.002,shadowTint:'#788E7D',edgeLine:.025,vignette:.025}});
H.camera.near=.1;H.camera.updateProjectionMatrix();
const P=createPaperTools({THREE,makeCard,paperTextures,shade},H,{seed:13201,texture:{color:'#FFF5E0',seed:13201,size:256,unitsPerTile:3,normalStrength:.18,fibres:.22,mottle:.007},thickness:.026,edgeWidth:.008,pxPerUnit:100,normalScale:.08,tone:.008,labelColor:C.cream,labelInk:C.ink});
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
  const b=panel(h,.22,.035,C.ink,s*.235,expression===2?.34:.24,.075);b.rotation.z=expression===1?s*.35:expression===2?s*.13:0;
 }
 round(h,.11,.08,C.ink,0,-.16,.09);
 if(expression===2)round(h,.09,.115,C.ink,0,-.4,.08);
 else{const mouth=card(h,[[-.15,0],[0,-.055],[.15,0],[.11,-.06],[0,-.09],[-.11,-.06]],C.ink,0,-.34,.08);mouth.rotation.z=expression===1?.22:0;}
 if(!headOnly){
  const torso=toy?[[-.46,.6],[.46,.6],[.53,1.75],[.34,1.9],[-.34,1.9],[-.53,1.75]]:[[-.58,.55],[.58,.55],[.62,1.03],[.34,1.91],[-.32,1.91],[-.62,1.03]];
  card(g,torso,C.accent,0,0,-.1);foldedSides(g,torso,.035,-.08,shade(C.accent,-.12));card(g,torso,C.accent,0,0,.06,Q=>{Q.layer([[-.27,.85],[.3,.85],[.25,1.45],[-.25,1.45]],shade(C.accent,.18),{depth:.12});Q.layer(ellipse(.095,.1,1.2),C.cloth,{depth:.13});});
  for(const s of [-1,1]){box(g,.25,.55,.27,C.fur,s*.28,.06,0);round(g,.24,.13,C.fur,s*.28,.13,.18);const arm=group(g,s*.46,1.63,.08);arm.rotation.z=-s*.18;panel(arm,.25,.68,C.accent,0,-.63,0);round(arm,.19,.23,C.fur,0,-.74,.025);}
 }
 return g;
}
function daisy(parent,x,y,z,size=1){const g=group(parent,x,y,z);g.scale.setScalar(size);panel(g,.055,.75,C.leaf,0,0,0);for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const petal=round(g,.11,.2,C.cream,Math.cos(a)*.17,.85+Math.sin(a)*.17,.03);petal.rotation.z=a-Math.PI/2;}round(g,.11,.11,C.cloth,0,.85,.055);return g;}
function basket(parent,x,y,z){const g=group(parent,x,y,z);box(g,.8,.5,.6,'#B98959',0,0,0);card(g,[[-.44,0],[-.42,.6],[-.23,.87],[.23,.87],[.42,.6],[.44,0],[.34,0],[.32,.56],[.17,.74],[-.17,.74],[-.32,.56],[-.34,0]],'#926942',0,.12,0);for(let i=0;i<5;i++)panel(g,.06,.45,'#D6B376',-.32+i*.16,.04,.317);for(let i=0;i<4;i++)leaf(g,-.2+i*.14,.38,.1,.52,(i-1.5)*.3);return g;}
function tortoise(parent,x,y,z,cloth=true){
 const g=group(parent,x,y,z);g.name='tortoise-study';g.userData.feet=4;
 for(const a of [-1,1])for(const b of [-1,1]){const foot=group(g,a*.71,.05,b*.48);foot.name='foot';box(foot,.3,.42,.3,C.leaf,0,0,0);round(foot,.21,.13,C.leaf,0,.08,.18);}
 // Layered shell and folded top are static shape candidates, not a load-tested rig.
 const shell=[[-1.0,.42],[-1.02,.72],[-.8,1.14],[-.35,1.42],[.35,1.42],[.8,1.14],[1.02,.72],[1,.42]];
 card(g,shell,C.shell,0,0,-.6);foldedSides(g,shell,.61,-.59,shade(C.shell,-.12));card(g,shell,C.shell,0,0,.63,Q=>{Q.layer([[-.7,.54],[-.7,.94],[0,1.23],[.7,.94],[.7,.54]],'#BA9561',{depth:.2});Q.layer([[-.31,.62],[-.37,1],[0,1.15],[.37,1],[.31,.62]],'#8F8054',{depth:.16});});
 const head=group(g,-1.15,.7,.34);round(head,.43,.32,C.leaf,0,0,0);round(head,.12,.13,C.cream,-.1,.09,.05);round(head,.05,.07,C.ink,-.11,.09,.08);round(head,.035,.035,C.ink,-.34,-.01,.06);panel(head,.15,.02,C.ink,-.26,-.14,.06);
 if(cloth){
  const top=panel(g,2.25,1.5,C.cloth,0,1.47,.76);top.rotation.x=-Math.PI/2;
  card(g,[[-1.13,0],[-1.1,-.57],[-.78,-.49],[-.4,-.66],[0,-.48],[.4,-.64],[.82,-.48],[1.13,-.56],[1.13,0]],C.cloth,0,1.45,.79,Q=>Q.layer([[-1.02,-.05],[1.02,-.05],[1.02,-.11],[-1.02,-.11]],'#E4B34E',{depth:.09}));
  for(const x of [-.6,-.17]){box(g,.23,.27,.22,C.cream,x,1.49,.43);round(g,.06,.08,C.accent,x+.13,1.65,.56);}
  const plate=round(g,.43,.29,C.cream,.45,1.5,.5);plate.rotation.x=-Math.PI/2;
  for(const dx of [-.12,.12])card(g,[[0,0],[.26,0],[0,.23]],'#D2A362',.32+dx,1.54,.51);
  const jug=box(g,.34,.48,.28,'#638D9D',.51,1.49,-.25);daisy(jug,0,.4,.16,.7);daisy(jug,.12,.44,0,.6);
 }
 return g;
}
function environment(){
 const path=card(root,[[-10,-3],[-4,-1],[0,.4],[4,2],[10,2.8],[10,4.4],[3,3.7],[-1,2],[-5,.5],[-10,-1]],'#D9C8A4',0,.025,0);path.rotation.x=-Math.PI/2;
 for(const [x,z,h] of [[-5,-3,2.8],[-3,-4,2.1],[.2,-4.8,2.4],[3.3,-4.3,3.1],[5.3,-2.6,2.4],[-5.6,3,1.3],[4.9,3.2,1.8]]){
  const g=group(root,x,0,z);round(g,1.25,h/2,C.leaf,0,h/2,0,Q=>{Q.layer(ellipse(.83,h*.32,h*.04),shade(C.leaf,.13),{depth:.18});for(let i=0;i<5;i++)Q.layer(ellipse(.13,.17,h*.12+(i%2)*.22).map(([a,b])=>[a+(i-2)*.25,b]),C.cloth,{depth:.08});});
  if(toy){const r=round(g,1.0,h*.43,shade(C.leaf,-.12),0,h*.43,-.08);r.rotation.y=Math.PI/2;}
  for(let i=0;i<2;i++)daisy(root,x+.7+i*.3,.01,z+.7,.65+i*.2);
 }
 if(toy){for(let i=0;i<9;i++)box(root,.12,.85,.15,'#A38B6E',-4+i,.02,-2.5);box(root,8.5,.11,.1,'#C3AA87',0,.7,-2.5);}
}
if(faces){for(let i=0;i<4;i++){const h=clover(root,(i-1.5)*3.0,1.55,0,i,true);h.scale.setScalar(1.2);}}
else{environment();const c=clover(root,-2.1,0,.8,1);c.rotation.y=.12;tortoise(root,1.35,0,.25,true);basket(root,-2.85,.55,1.1);const stool=group(root,-.7,0,-1.2);box(stool,.65,.1,.55,C.accent,0,.7,0);for(const s of [-1,1])for(const t of [-1,1])box(stool,.1,.7,.1,'#B79B73',s*.23,0,t*.18);}
const camera=faces?{pos:[0,3.2,18],target:[0,2.1,0],fov:32}:toy?{pos:[7.5,7.2,15],target:[0,1.4,0],fov:33}:{pos:[2.3,5.2,17],target:[0,1.45,0],fov:33};
H.setCameraController((t,dt,ctx)=>applyCamera(ctx,camera));H.start();window.__papercraft.restart();window.__papercraft.step(0);
let meshes=0,finite=true;root.traverse(o=>{if(o.isMesh){meshes++;const a=o.geometry.attributes.position?.array;if(a)for(const n of a)if(!Number.isFinite(n))finite=false;}});
window.__kidsStudy={ready:true,direction:toy?'B':'A',mode:faces?'faces':'scene',meshes,finite_vertices:finite,three_revision:THREE.REVISION,tortoise_feet:faces?null:4,scope:'STATIC_ART_STUDY_ONLY',camera};
