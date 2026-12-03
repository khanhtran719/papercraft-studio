// Absolute authored clock. EXP-AV01 is experimental, noncanonical, and not gate evidence.
import {clamp,lerp,mix,add,ease,world,keyedPath} from '../../runtime/animation/math.mjs';
export const FPS=30;
export const DURATION_SECONDS=68;
export const TOTAL_FRAMES=FPS*DURATION_SECONDS;
export const PROFILE_HASH='7bc1632bc9ba66115067a677b68099d1b1d6ad8190ba8559ed166c2c9ea77178';
export const INTENSITY=1.25;
export const BEATS=[['A1',0,4],['A2',4,8],['A3',8,14],['A4',14,19],['A5',19,26],['A6',26,30],['A7',30,35],['A8',35,43],['A9',43,49],['A10',49,68]].map(([id,a,b])=>({id,start_frame:a*FPS,end_frame:b*FPS}));
export const SHOTS=[['AV01-S01',0,8],['AV01-S02',8,19],['AV01-S03',19,30],['AV01-S04',30,40],['AV01-BITE',40,43],['AV01-S05',43,49],['AV01-S06',49,68]].map(([id,a,b])=>({id,start_frame:a*FPS,end_frame:b*FPS}));
const trial=(start,total)=>({start_frame:start,total_frames:total,shots:SHOTS.filter(s=>s.end_frame>start&&s.start_frame<start+total).map(s=>({...s,start_frame:Math.max(0,s.start_frame-start),end_frame:Math.min(total,s.end_frame-start)}))});
export const TRIALS={mt1:trial(900,240),mt2:trial(1200,240)};
const V=(x,y,z)=>[x,y,z], w=(p,y,v)=>world(p,y,v);
const arc=(a,b,p,lift=.28)=>{const v=mix(a,b,p);v[1]+=lift*Math.sin(Math.PI*p);return v;};
const shellSlots={'cup-1':[-.72,1.455,.48],'cup-2':[-.32,1.455,.54],plate:[.58,1.455,.35],jug:[.36,1.455,-.38],basket:[0,1.455,0],'cloth-yellow':[0,1.425,0]};
export const GRIPS={basket:[0,.83,0],'cup-1':[0,.13,.12],'cup-2':[0,.13,.12],plate:[.36,.025,.12],jug:[0,.13,.12],stool:[0,.8,.24],'cloth-yellow':[-.95,0,.65]};
export const UNLOAD=[
 {id:'basket',start:51,end:53,to:[-1.2,.015,.85]},
 {id:'cup-1',start:54,end:56,to:[-.85,.015,1.2]},
 {id:'cup-2',start:56.4,end:58.4,to:[-.4,.015,1.2]},
 {id:'plate',start:59,end:61,to:[.12,.015,1.2]},
 {id:'jug',start:61.6,end:63.6,to:[.72,.015,1.2]},
 {id:'cloth-yellow',start:64.2,end:67.2,to:[-.2,.04,2.6]}
];
function turtleRoot(t){
 let position=keyedPath(t,[[0,[.65,0,0]],[4.5,[.65,0,0]],[6.8,[-.23,0,-.33]],[8.5,[-.23,0,-.33]],[10.5,[-.65,0,-.7]],[11.5,[-.65,0,-.7]],[13.5,[0,0,0]],[14,[0,0,0]],[15.5,[-.65,0,-1]],[17.4,[.4,0,-1.4]],[19,[.4,0,-1.4]],[20,[.65,0,0]],[26,[.65,0,0]]]);
 if(t>20&&t<25.6){const a=ease(t,20,25.6)*Math.PI*2;position=[-.8+1.45*Math.cos(a),0,-1.45*Math.sin(a)];}
 if(t>=25.6)position=[.65,0,0];
 const yaw=-Math.PI*2*ease(t,33,42.5)+.4*ease(t,53,54.2);
 return {position,yaw};
}
function cloverRoot(t){
 let position=keyedPath(t,[[0,[-.85,0,.4]],[4,[-.85,0,.4]],[5.8,[-1.55,0,.4]],[8,[-1.55,0,.4]],[10.5,[-2.2,0,-.3]],[11.5,[-2.2,0,-.3]],[13.5,[-1.55,0,.4]],[14,[-1.55,0,.4]],[15.5,[-2.4,0,-.9]],[16.5,[-1.2,0,-2.1]],[18.7,[-.8,0,.4]],[25.5,[-.8,0,.4]],[26.3,[.2,0,1.4]],[27.1,[1.1,0,.8]],[28.3,[1.1,0,.8]],[29.5,[.2,0,1.6]],[31,[-.85,0,.7]],[35,[-.85,0,.7]],[39,[-.4,0,1.35]],[42,[-.9,0,.6]],[44,[-.9,0,.6]],[45.5,[-2.15,0,.65]],[49,[-2.15,0,.65]]]);
 const yaw=.8+Math.PI*2*ease(t,20,25.6)-.8*ease(t,25.6,26.3)*(1-ease(t,29.5,31));
 return {position,yaw};
}
// Stance anchors are sampled once per authored step, never integrated from previous frames.
function feetAt(t,rootAt,offsets,intervals,lift,stepDuration=.8){
 const interval=intervals.find(([a,b])=>t>=a&&t<=b)||[...intervals].reverse().find(([,b])=>t>b);
 if(!interval){const r=rootAt(0);return offsets.map(p=>w(r.position,r.yaw,p));}
 const tt=Math.min(t,interval[1]);
 return offsets.map((p,i)=>{if(tt>=interval[1]){const r=rootAt(interval[1]);return w(r.position,r.yaw,p);}
  const delayed=interval[0]+i*.13;if(tt<=delayed){const r=rootAt(interval[0]);return w(r.position,r.yaw,p);}
  const count=Math.max(1,Math.ceil((interval[1]-delayed)/stepDuration)),period=(interval[1]-delayed)/count,clock=tt-delayed,n=Math.floor(clock/period),u=(clock-n*period)/period;
  const a=n===0?interval[0]:delayed+n*period,b=Math.min(interval[1],delayed+(n+1)*period),ra=rootAt(a),rb=rootAt(b);
  const A=w(ra.position,ra.yaw,p),B=w(rb.position,rb.yaw,p),v=arc(A,B,ease(u,.35,1),lift);return v;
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
const turtleRuns=[[4.5,6.8],[8.5,10.5],[11.5,13.5],[14,17.4],[19,25.6],[33,42.5],[53,54.2]];
const cloverRuns=[[4,5.8],[8,10.5],[11.5,13.5],[14,18.7],[20,25.6],[25.6,31],[35,42],[44,45.5],[49.8,67.2]];
function carryingRoot(t){
 const cr=cloverRoot(t);
 for(const u of UNLOAD)if(t>=u.start-1.2){
  const r=turtleRoot(u.start),from=w(r.position,r.yaw,shellSlots[u.id]);
  const p=t<u.start?{position:w(turtleRoot(t).position,turtleRoot(t).yaw,shellSlots[u.id]),yaw:turtleRoot(t).yaw}:t<u.end?{position:arc(from,u.to,ease(t,u.start,u.end),u.id==='cloth-yellow'?.5:.32),yaw:lerp(r.yaw,0,ease(t,u.start,u.end))}:{position:u.to,yaw:0};
  const grip=w(p.position,p.yaw,GRIPS[u.id]);
  cr.position=mix(cr.position,[grip[0]-.45,0,grip[2]+.32],ease(t,u.start-1.2,u.start));cr.yaw=.8;
 }
 return cr;
}
export function evaluate(inputFrame){
 if(!Number.isFinite(inputFrame))throw new TypeError('frame must be finite');
 const frame=Math.round(clamp(inputFrame,0,TOTAL_FRAMES-1)),t=frame/FPS;
 const beat=BEATS.find(b=>frame>=b.start_frame&&frame<b.end_frame).id;
 const tr=turtleRoot(t),cr=carryingRoot(t),props={};
 for(const [id,local]of Object.entries(shellSlots))props[id]={position:w(tr.position,tr.yaw,local),yaw:tr.yaw,owner:id==='cloth-yellow'?'tortoise.shell':'cloth-yellow',support:'tortoise.shell'};
 const face={headYaw:0,headTilt:0,gaze:0,concern:beat==='A4'?.95:beat==='A3'||beat==='A5'?.65:.1,smile:beat==='A6'?.6:.1,stride:0};
 let crouch=.55*ease(t,44.1,45.5)*(1-ease(t,48,49)),ears=ease(t,49.2,50.4)*(1-ease(t,51,51.8)),headPitch=.38*ease(t,43.6,44.6)*(1-ease(t,47,48));
 face.headTilt=.05*INTENSITY*Math.sin(t*2)*((t>19&&t<26)?1:0)-.12*ease(t,43.4,44.2)*(1-ease(t,48,49));
 face.headYaw=t<4?.38:t>=43.4?lerp(.05,.18,ease(t,43.4,44.2)):((t>=20&&t<26)?-.55*Math.sin((t-20)*2):.05);
 face.gaze=t<4?.65:t>=43.4&&t<49?lerp(.2,.85,ease(t,43.4,44.1)):.2;
 face.smile=Math.max(face.smile,.65*ease(t,46.7,47.5));
 if(t>=28&&t<29.5)headPitch=.1*INTENSITY*Math.sin((t-28)/1.5*Math.PI);
 let left=w(cr.position,cr.yaw,[-.65,1.12,.25]),right=w(cr.position,cr.yaw,[.65,1.12,.25]);
 const behind=ease(t,19,19.8)*(1-ease(t,26,27));
 let basketBase=w(cr.position,cr.yaw,[-.65,.29,lerp(.25,-.65,behind)]);
 if(t<27.5){const start=w(cloverRoot(26).position,cloverRoot(26).yaw,[-.65,.29,-.65]);basketBase=t>=26?arc(start,props.basket.position,ease(t,26,27.5),.3):basketBase;
  props.basket={position:basketBase,yaw:lerp(cr.yaw,tr.yaw,ease(t,26,27.5)),owner:'clover.left',support:'clover.left'};left=w(basketBase,props.basket.yaw,GRIPS.basket);
  if(t>=26){const shoulder=w(cr.position,cr.yaw,[-.46,1.79,.04]),delta=left.map((v,i)=>v-shoulder[i]),length=Math.hypot(...delta);if(length>1.025){const reachable=shoulder.map((v,i)=>v+delta[i]/length*1.025);props.basket.position=props.basket.position.map((v,i)=>v+reachable[i]-left[i]);left=reachable;}}
 }else if(t<28)left=mix(w(props.basket.position,tr.yaw,GRIPS.basket),left,ease(t,27.5,28));
 if(t<3.5){const daisy=w(tr.position,tr.yaw,[-.45,2.0,.4]);right=mix(right,daisy,ease(t,0,.8)*(1-ease(t,2.6,3.5)));}
 const stoolHome=[-1.95,.015,.15],stoolAway=[-2.6,.015,-.55];props.stool={position:stoolHome,yaw:0,owner:'ground',support:'ground'};
 for(const [start,end,a,b]of [[8.7,10.5,stoolHome,stoolAway],[11.7,13.5,stoolAway,stoolHome]]){
  if(t>=start&&t<=end){props.stool={position:arc(a,b,ease(t,start,end),.36),yaw:0,owner:'clover.right',support:'clover.right'};right=add(props.stool.position,GRIPS.stool);crouch=.4;}
  else if(t>end&&t<11.7)props.stool.position=stoolAway;
  if(t>=start-.4&&t<start)right=mix(right,add(a,GRIPS.stool),ease(t,start-.4,start));
  crouch=Math.max(crouch,.4*ease(t,start-.4,start)*(1-ease(t,end,end+.4)));
 }
 if(t>=28&&t<30){left=w(cr.position,cr.yaw,[.25,1.5,.37]);right=w(cr.position,cr.yaw,[-.25,1.45,.4]);}
 if(t>=34.5&&t<43){const target=w(tr.position,tr.yaw,shellSlots.plate);right=mix(right,add(target,[-.18,.15,.12]),ease(t,34.5,35.3));}
 // Leaf: one instance; tip motion is an adaptation interpretation, not a new story fact.
 const tip=ease(t,40.4,41.8),bite=t>=42;
 let leafAngle=tip*Math.PI/2,leafBase=w(props.basket.position,props.basket.yaw,[-.33,.60,.12]);
 let mouthLocal=[lerp(-1.82,-1.25,ease(t,30.4,32)),lerp(.685,1.75,ease(t,30,32.4)),.365];
 if(t>=33)mouthLocal=[lerp(-1.25,-.83,ease(t,40.4,42)),lerp(1.75,2.055,ease(t,40.4,42)),.12];
 if(t>=42){mouthLocal=mix([-.83,2.055,.12],[-1.82,.685,.365],ease(t,42,44));leafAngle=lerp(Math.PI/2,0,ease(t,42,43.7));}
 const mouth=w(tr.position,tr.yaw,mouthLocal);
 if(bite){const offset=w([0,0,0],tr.yaw,[-.5*Math.sin(leafAngle),.5*Math.cos(leafAngle),0]);leafBase=mouth.map((v,i)=>v-offset[i]);}
 props['loose-leaf']={position:leafBase,yaw:bite?tr.yaw:props.basket.yaw,rotation_z:leafAngle,owner:bite?'tortoise.mouth':'basket',support:bite?'tortoise.mouth':'basket'};
 let activeTransfer=null,lastCarryPosition=cr.position.slice(),lastCrouch=crouch;
 for(const u of UNLOAD){
  const r=turtleRoot(u.start),from=w(r.position,r.yaw,shellSlots[u.id]);
  if(t>=u.start&&t<u.end){const p=ease(t,u.start,u.end);props[u.id]={position:arc(from,u.to,p,u.id==='cloth-yellow'?.5:.32),yaw:lerp(r.yaw,0,p),owner:'clover.right',support:'clover.right'};activeTransfer=u;}
  if(t>=u.end)props[u.id]={position:u.to.slice(),yaw:0,owner:'ground',support:'ground'};
  if(t>=u.start-.55){
   const prop=props[u.id],grip=w(prop.position,prop.yaw,GRIPS[u.id]);
   // Move the actor with the carry, then lower through knees before placing.
   const target=[grip[0]-.45,0,grip[2]+.32],blend=ease(t,u.start-.55,u.start);
   // The root follows carryingRoot(), also sampled by the planted-foot gait.
   crouch=lerp(lastCrouch,.67*(1-ease(grip[1],.2,1.05)),blend);
   right=mix(w(cr.position,cr.yaw,[.65,1.12-crouch,.25]),grip,blend*(1-ease(t,u.end,u.end+.35)));
   left=w(cr.position,cr.yaw,[-.55,1.12-crouch,.2]);lastCarryPosition=cr.position.slice();lastCrouch=crouch;
  }
 }
 // An unsuccessful sandwich reach stops at the rig's physical reach, leaving a visible gap.
 if(t>=34.5&&t<43){const shoulder=w(cr.position,cr.yaw,[.46,1.79-crouch,.04]),delta=right.map((v,i)=>v-shoulder[i]),length=Math.hypot(...delta);if(length>1.02)right=shoulder.map((v,i)=>v+delta[i]/length*1.02);}
 const cfeet=feetAt(t,carryingRoot,[[-.29,0,.05],[.29,0,.05]],cloverRuns,.10,.4);
 const gait=crawlFeet(t),tfeet=gait.map(p=>p.position);
 const footTouch=ease(t,43,43.4)*(1-ease(t,43.7,44.2));tfeet[1]=mix(tfeet[1],add(cfeet[1],[.03,.26,0]),footTouch);
 const camera=(t>=40&&t<43)?{pos:[1,4.6,8],target:[.15,1.65,0],fov:34}:beat==='A9'?{pos:[1,4.3,12],target:[-.7,1.8,.2],fov:31}:{pos:[1,5.5,13],target:[-.4,1.7,0],fov:31};
 const contact=[];
 for(const [id,p]of Object.entries(props))if(p.owner.startsWith('clover.'))contact.push({prop:id,hand:p.owner.split('.')[1],kind:'grip'});
 if(bite)contact.push({prop:'loose-leaf',actor:'tortoise',kind:'bite'});
 if(footTouch>.99)contact.push({actor:'tortoise',target:'clover.foot.right',kind:'gentle-foot-contact'});
 return {frame,time_seconds:t,beat,shot:SHOTS.find(s=>frame>=s.start_frame&&frame<s.end_frame).id,camera,
  clover:{...cr,crouch,ears,headPitch,gazeY:t>=43.4&&t<47?-.055*ease(t,43.4,44.1):0,face,hands:{left,right},feet:cfeet,knowledge:t<43.4?'table-mystery':'tortoise-revealed',blink:ease(t,6.85,6.95)*(1-ease(t,7.02,7.15)),squint:beat==='A4'?.55:0},
  tortoise:{...tr,feet:tfeet,feetYaw:gait.map(p=>p.yaw),head:mouthLocal.map((v,i)=>v-[-.30,-.105,.245][i]),mouth,squint:beat==='A4'?.55:0,jaw:bite?.025*(1+Math.sin((t-42)*11))*INTENSITY:.20*ease(t,41.1,41.65)*(1-ease(t,41.9,42))},props,
  action:{id:beat,intent:{A1:'daisy / lettuce',A2:'step-back / follow',A3:'move stool / return',A4:'circle / stop / narrow eyes',A5:'hide basket / turn / follow',A6:'place basket / false success',A7:'stretch / slow turn',A8:'reach / chase / leaf tip / bite',A9:'foot touch / gaze down / crouch / recognition',A10:'ears cover face / unload in order'}[beat],contacts:contact,active_transfer:activeTransfer?.id||null,leaf_tip:tip,bite,cloth_unfold:ease(t,65.2,67.2)},profile:{hash:PROFILE_HASH,intensity:INTENSITY,camera_max_speed:1.5}};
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
for(const [time,type]of [[40.5,'leaf-rustle'],[42.1,'leaf-bite'],[42.55,'lettuce-crunch'],[43.4,'foot-touch']])SOUND_EVENTS.push({id:type,time,time_seconds:time,frame:Math.round(time*FPS),type});
SOUND_EVENTS.sort((a,b)=>a.frame-b.frame);
