// Absolute authored clock. EXP-AV01 is experimental, noncanonical, and not gate evidence.
import {clamp,lerp,mix,add,ease,world,keyedPath} from '../../runtime/animation/math.mjs';
export const FPS=30;
export const DURATION_SECONDS=49; // Absolute endpoint; the pilot captures only [30,49).
export const TOTAL_FRAMES=FPS*DURATION_SECONDS;
export const PROFILE_HASH='7bc1632bc9ba66115067a677b68099d1b1d6ad8190ba8559ed166c2c9ea77178';
export const INTENSITY=1.25;
export const BEATS=[['A7',30,35],['A8',35,43],['A9',43,49]].map(([id,a,b])=>({id,start_frame:a*FPS,end_frame:b*FPS}));
export const SHOTS=[{id:'AV01-PILOT',start_frame:900,end_frame:1470}];
const trial=(start,total)=>({start_frame:start,total_frames:total,shots:SHOTS.filter(s=>s.end_frame>start&&s.start_frame<start+total).map(s=>({...s,start_frame:Math.max(0,s.start_frame-start),end_frame:Math.min(total,s.end_frame-start)}))});
export const TRIALS={pilot:trial(900,570)};
const V=(x,y,z)=>[x,y,z], w=(p,y,v)=>world(p,y,v);
const arc=(a,b,p,lift=.28)=>{const v=mix(a,b,p);v[1]+=lift*Math.sin(Math.PI*p);return v;};
const shellSlots={'cup-1':[-.72,1.455,.48],'cup-2':[-.32,1.455,.54],plate:[.58,1.455,.35],jug:[.36,1.455,-.38],basket:[0,1.455,0],'cloth-yellow':[0,1.425,0]};
export const GRIPS={basket:[0,.83,0],'cup-1':[0,.13,.12],'cup-2':[0,.13,.12],plate:[.36,.025,.12],jug:[0,.13,.12],stool:[0,.8,.24],'cloth-yellow':[-.95,0,.65]};
function turtleRoot(t){
 return {position:[.65,0,0],yaw:-Math.PI*2*ease(t,33,42.5)};
}
function cloverRoot(t){
 // Short forward steps continue around the near edge; stop before the foot trigger.
 const position=keyedPath(t,[[30,[-2.60,0,0]],[35,[-2.60,0,0]],
  [37,[-2.50,0,.15]],[38,[-2.50,0,.15]],[39.3,[-2.35,0,.55]],
  [40,[-2.35,0,.55]],[41.8,[-2.15,0,1.0]],[49,[-2.15,0,1.0]]]);
 return {position,yaw:.6};
}
// Stance anchors are sampled once per authored step, never integrated from previous frames.
function feetAt(t,rootAt,offsets,intervals,lift,stepDuration=.8){
 const interval=intervals.find(([a,b])=>t>=a&&t<=b)||[...intervals].reverse().find(([,b])=>t>b);
 if(!interval){const r=rootAt(t);return offsets.map(p=>w(r.position,r.yaw,p));}
 const [start,end]=interval,cycle=1.1,swing=.38;
 return offsets.map((offset,i)=>{
  const first=rootAt(start);let A=w(first.position,first.yaw,offset);
  for(let begin=start+i*cycle/2;begin<end;begin+=cycle){
   const finish=Math.min(end,begin+swing),r=rootAt(Math.min(end,begin+cycle)),B=w(r.position,r.yaw,offset);
   if(t<begin)return A;
   if(t<finish)return arc(A,B,ease(t,begin,finish),.065);
   A=B;
  }
  return A;
 });
}
// A crawl: four independent swing windows, with all other feet planted in world space.
// The short first/last step settles at the range boundary; no integrated state.
function crawlFeet(t){
 const offsets=[[-.8,0,-.57],[-.8,0,.57],[.8,0,-.57],[.8,0,.57]],start=33,end=42.5,cycle=.8,order=[0,2,3,1];
 return offsets.map((offset,i)=>{
  let A=w(turtleRoot(start).position,turtleRoot(start).yaw,offset),yaw=turtleRoot(start).yaw;
  if(t<start)return {position:w(turtleRoot(t).position,turtleRoot(t).yaw,offset),yaw:turtleRoot(t).yaw};
  for(let begin=start+order[i]*cycle/4;begin<end;begin+=cycle){
   const finish=Math.min(end,begin+cycle*.20),r=turtleRoot(Math.min(end,begin+cycle)),B=w(r.position,r.yaw,offset);
   if(t<begin)return {position:A,yaw};
   if(t<finish)return {position:arc(A,B,ease(t,begin,finish),.09),yaw:lerp(yaw,r.yaw,ease(t,begin,finish))};
   A=B;yaw=r.yaw;
  }
  return {position:A,yaw};
 });
}
const cloverRuns=[[35,37],[38,39.3],[40,41.8]];
export function evaluate(inputFrame){
 if(!Number.isFinite(inputFrame))throw new TypeError('frame must be finite');
 const frame=Math.round(clamp(inputFrame,900,TOTAL_FRAMES-1)),t=frame/FPS;
 const beat=BEATS.find(b=>frame>=b.start_frame&&frame<b.end_frame).id;
 const tr=turtleRoot(t),cr=cloverRoot(t),props={};
 for(const [id,local]of Object.entries(shellSlots))props[id]={position:w(tr.position,tr.yaw,local),yaw:tr.yaw,owner:id==='cloth-yellow'?'tortoise.shell':'cloth-yellow',support:'tortoise.shell'};
 const face={headYaw:0,headTilt:0,gaze:0,concern:.1,smile:.1,stride:0};
 let crouch=.55*ease(t,44.1,45.5),ears=0,headPitch=.38*ease(t,43.6,44.6)*(1-ease(t,47,48));
 face.headTilt=.05*INTENSITY*Math.sin(t*2)*((t>19&&t<26)?1:0)-.12*ease(t,43.4,44.2)*(1-ease(t,48,49));
 face.headYaw=t<4?.38:t>=43.4?lerp(.05,.18,ease(t,43.4,44.2)):((t>=20&&t<26)?-.55*Math.sin((t-20)*2):.05);
 face.gaze=t<4?.65:t>=43.4&&t<49?lerp(.2,.85,ease(t,43.4,44.1)):.2;
 face.smile=Math.max(face.smile,.65*ease(t,46.7,47.5));
 let left=w(cr.position,cr.yaw,[-.58,1.05-crouch,.26]),right=w(cr.position,cr.yaw,[.58,1.08-crouch,.28]);
 props.stool={position:[-1.95,.015,.15],yaw:0,owner:'ground',support:'ground'};
 if(t>=34.5&&t<43){const target=w(tr.position,tr.yaw,shellSlots.plate);right=mix(right,add(target,[-.18,.15,.12]),ease(t,34.5,35.3));}
 // Leaf: one instance; tip motion is an adaptation interpretation, not a new story fact.
 const tip=ease(t,40.4,41.95),bite=t>=42;
 // One loose leaf tips out, slides over the rim and drops into a below-cloth catch.
 const catchAngle=2.65,catchBase=[-1.55,.96,.80];
 let leafAngle=tip*catchAngle;
 let leafLocal=mix([-.33,2.055,.12],catchBase,tip);
 let leafBase=w(tr.position,tr.yaw,leafLocal);
 const caughtTip=catchBase; // The mouth catches the stem; the blade hangs clear below it.
 let mouthLocal=[lerp(-1.82,-1.25,ease(t,30.4,32)),lerp(.685,1.75,ease(t,30,32.4)),.365];
 if(t>=33)mouthLocal=mix([-1.25,1.75,.12],caughtTip,ease(t,39,41.90));
 if(t>=42){mouthLocal=mix(caughtTip,[-1.55,.685,.80],ease(t,42.4,43));leafAngle=lerp(catchAngle,Math.PI,ease(t,42.4,43.2));}
 const mouth=w(tr.position,tr.yaw,mouthLocal);
 if(bite)leafBase=mouth.slice();
 props['loose-leaf']={position:leafBase,yaw:bite?tr.yaw:props.basket.yaw,rotation_z:leafAngle,owner:bite?'tortoise.mouth':'basket',support:bite?'tortoise.mouth':'basket'};
 // An unsuccessful sandwich reach stops at the rig's physical reach, leaving a visible gap.
 if(t>=34.5&&t<43){const shoulder=w(cr.position,cr.yaw,[.46,1.79-crouch,.04]),delta=right.map((v,i)=>v-shoulder[i]),length=Math.hypot(...delta);if(length>1.02)right=shoulder.map((v,i)=>v+delta[i]/length*1.02);}
 const cfeet=feetAt(t,cloverRoot,[[-.29,0,.05],[.29,0,.05]],cloverRuns,.10,.4);
 if(t>=29.5&&t<49)cfeet[1][0]+=.25;
 const gait=crawlFeet(t),tfeet=gait.map(p=>p.position);
 const footTouch=ease(t,43,43.4)*(1-ease(t,43.7,44.2));tfeet[1]=mix(tfeet[1],add(cfeet[1],[.27,.08,.08]),footTouch);
 const camera={pos:[.4,4.4,11],target:[-.85,1.8,.3],fov:32};
 const contact=[];
 for(const [id,p]of Object.entries(props))if(p.owner.startsWith('clover.'))contact.push({prop:id,hand:p.owner.split('.')[1],kind:'grip'});
 if(bite)contact.push({prop:'loose-leaf',actor:'tortoise',kind:'bite'});
 if(footTouch>.99)contact.push({actor:'tortoise',target:'clover.foot.right',kind:'gentle-foot-contact'});
 return {frame,time_seconds:t,beat,shot:SHOTS.find(s=>frame>=s.start_frame&&frame<s.end_frame).id,camera,
  clover:{...cr,crouch,ears,headPitch,gazeY:t>=43.4&&t<47?-.055*ease(t,43.4,44.1):0,face,hands:{left,right},feet:cfeet,knowledge:t<43.4?'table-mystery':'tortoise-revealed',blink:ease(t,6.85,6.95)*(1-ease(t,7.02,7.15)),squint:beat==='A4'?.55:0},
  tortoise:{...tr,feet:tfeet,feetYaw:gait.map(p=>p.yaw),head:mouthLocal.map((v,i)=>v-[-.30,-.105,.245][i]),mouth,squint:beat==='A4'?.55:0,jaw:bite?.025*(1+Math.sin((t-42)*11))*INTENSITY:.20*ease(t,41.1,41.65)*(1-ease(t,41.9,42))},props,
  action:{id:beat,intent:{A7:'stretch / slow turn',A8:'reach / chase / leaf tip / bite',A9:'foot touch / gaze down / crouch / recognition'}[beat],contacts:contact,active_transfer:null,leaf_tip:tip,bite,cloth_unfold:0},profile:{hash:PROFILE_HASH,intensity:INTENSITY,camera_max_speed:1.5}};
}

// Sparse sounds follow actual authored foot landings; crunch follows visible bite.
export const SOUND_EVENTS=[];
let lastStep=-Infinity;
for(let f=901;f<1276;f++){
 const before=evaluate(f-1).tortoise.feet,after=evaluate(f).tortoise.feet;
 if(after.some((p,i)=>before[i][1]>.0001&&p[1]<=.0001)&&f/FPS-lastStep>.43){
  lastStep=f/FPS;SOUND_EVENTS.push({id:'step-'+f,time:lastStep,time_seconds:lastStep,frame:f,type:'tortoise-step'});
 }
}
let lastCloverStep=-Infinity;
for(let f=1051;f<1255;f++){
 const before=evaluate(f-1).clover.feet,after=evaluate(f).clover.feet;
 if(after.some((p,i)=>before[i][1]>.0001&&p[1]<=.0001)&&f/FPS-lastCloverStep>.43){
  lastCloverStep=f/FPS;SOUND_EVENTS.push({id:'clover-step-'+f,time:lastCloverStep,time_seconds:lastCloverStep,frame:f,type:'clover-step'});
 }
}
for(const [time,type]of [[40.5,'leaf-rustle'],[42.1,'leaf-bite'],[42.55,'lettuce-crunch'],[43.4,'foot-touch']])SOUND_EVENTS.push({id:type,time,time_seconds:time,frame:Math.round(time*FPS),type});
SOUND_EVENTS.sort((a,b)=>a.frame-b.frame);
