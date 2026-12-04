// AV01 full candidate: one authored absolute clock, no simulation/reset at cuts.
// Direction A / Clover C1 geometry retained. Numeric checks are not AV evidence.
import {clamp,lerp,mix,add,ease,world,keyedPath} from '../../runtime/animation/math.mjs';
export const FPS=30,DURATION_SECONDS=65,TOTAL_FRAMES=1950;
export const PROFILE_HASH='7bc1632bc9ba66115067a677b68099d1b1d6ad8190ba8559ed166c2c9ea77178';
export const INTENSITY=1.25;
export const BEATS=[['A1',0,4],['A2',4,8],['A3',8,14],['A4',14,19],['A5',19,26],['A6',26,30],['A7',30,34],['A8',34,41.9],['A9',41.9,47],['A10',47,65]].map(([id,a,b])=>({id,start_frame:Math.round(a*FPS),end_frame:Math.round(b*FPS)}));
export const SHOTS=[['AV01-FULL-01',0,8],['AV01-FULL-02',8,19],['AV01-FULL-03',19,30],['AV01-FULL-04',30,41.9],['AV01-FULL-05',41.9,47],['AV01-FULL-06',47,65]].map(([id,a,b])=>({id,start_frame:Math.round(a*FPS),end_frame:Math.round(b*FPS)}));
const trial=(start,total)=>({start_frame:start,total_frames:total,shots:SHOTS.filter(s=>s.end_frame>start&&s.start_frame<start+total).map(s=>({...s,start_frame:Math.max(0,s.start_frame-start),end_frame:Math.min(total,s.end_frame-start)}))});
export const TRIALS={full:trial(0,TOTAL_FRAMES),pilot:trial(1170,240)};
const w=world,arc=(a,b,u,h=.18)=>{const p=mix(a,b,u);p[1]+=h*Math.sin(Math.PI*u);return p;};
const scalar=(t,keys)=>keyedPath(t,keys.map(([t,v])=>[t,[v]]))[0];
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const CLOCK=[[30,30],[31.6,32.4],[32,33],[34,35],[39.3,40.4],[40.9,42],[41.9,43],[42.3,43.4],[42.8,44.1],[44.1,45.5],[45.1,47],[46,48],[47,49]];
export function pilotSourceTime(t){if(t<=30)return t;for(let i=1;i<CLOCK.length;i++)if(t<=CLOCK[i][0]){const a=CLOCK[i-1],b=CLOCK[i];return lerp(a[1],b[1],(t-a[0])/(b[0]-a[0]));}return 49+(t-47);}
// Jug moved within the same shell layout to put the actual daisy stem in A1 reach.
// No prop is rearranged later: every shell slot remains invariant until its transfer.
export const SHELL_SLOTS={'cup-1':[-.72,1.455,.48],'cup-2':[-.32,1.455,.54],plate:[.58,1.455,.35],jug:[-.73,1.455,-.18],basket:[0,1.455,0],'cloth-yellow':[0,1.425,0]};
export const GRIPS={basket:[0,.83,0],'cup-1':[0,.13,.12],'cup-2':[0,.13,.12],plate:[.36,.025,.12],jug:[0,.13,.12],stool:[0,.8,-.24],'cloth-yellow':[-.95,0,.65]};
export const UNLOAD=[
 {id:'basket',start:49.4,end:50.9,to:[-1.7,.015,1.3]},
 {id:'cup-1',start:51.9,end:53.4,to:[-.75,.015,2.0]},
 {id:'cup-2',start:54.4,end:55.9,to:[-.25,.015,2.0]},
 {id:'plate',start:56.9,end:58.4,to:[.4,.015,2.0]},
 {id:'jug',start:59.4,end:60.9,to:[1.0,.015,1.8]},
 {id:'cloth-yellow',start:61.9,end:64.2,to:[.8,.04,3.95]}
];
const stoolHome=[-.85,.015,1.65],stoolAway=[-1.45,.015,2.10];
export const STOOL_TRANSFERS=[{start:8.8,end:10.5,from:stoolHome,to:stoolAway},{start:11.8,end:13.5,from:stoolAway,to:stoolHome}];
function turtleRoot(t){
 let position=keyedPath(t,[[0,[.65,0,0]],[4.5,[.65,0,0]],[6.8,[-.47,0,.112]],[9.2,[-.47,0,.112]],[10.8,[-1.07,0,.562]],[12.2,[-1.07,0,.562]],[13.8,[-.47,0,.112]],[14.5,[-.47,0,.112]],[16,[-1.05,0,.5]],[17.9,[-.9,0,1.1]],[19.5,[-.9,0,1.1]],[20.3,[-1.85,0,.9]],[21.5,[-3.1,0,2.8]],[22.7,[-.8,0,5]],[24,[1.4,0,2.8]],[25.4,[.65,0,0]],[64,[.65,0,0]]]);
 if(t>=20.3&&t<=24){const a=scalar(t,[[20.3,Math.atan2(-1.9,-1.05)],[21.5,-Math.PI],[22.7,-Math.PI*1.5],[24,-Math.PI*2]]),r=lerp(Math.hypot(1.05,1.9),2.2,ease(t,20.3,21.5));position=[-.8+r*Math.cos(a),0,2.8+r*Math.sin(a)];}
 let yaw=scalar(t,[[0,0],[19.5,0],[20.3,-Math.atan2(-1.9,-1.05)],[21.5,Math.PI],[22.7,Math.PI*1.5],[24,Math.PI*2],[25.4,Math.PI*2],[30,Math.PI*2]]);
 // Whole-turn angle at 30 is retained numerically, rather than wrapping/resetting.
 if(t>=30)yaw=Math.PI*2-Math.PI*2*ease(pilotSourceTime(t),33,42.5);
 if(t>=50.9){const q=ease(t,50.9,51.8);yaw+=.15*q;position=add(position,[-.4*q,0,.1*q]);}
 return {position,yaw};
}
const initialClover={position:[-1.1,0,.65],yaw:1.2};
function preClover(t){
 const position=keyedPath(t,[[0,initialClover.position],[4,initialClover.position],[5.8,[-1.65,0,1]],[8.8,[-1.65,0,1]],[10.5,[-2.25,0,1.45]],[11.8,[-2.25,0,1.45]],[13.5,[-1.65,0,1]],[14,[-1.65,0,1]],[15.5,[-2,0,2.2]],[17.5,[-.8,0,2.8]],[25.4,[-.8,0,2.8]],[26.9,[1.1,0,1.05]],[29.5,[1.1,0,1.05]],[30.6,[-.8,0,1.65]],[32.5,[-2.6,0,0]],[35,[-2.6,0,0]]]);
 let yaw=scalar(t,[[0,1.2],[7.2,1.2],[8.4,0],[14,0],[15.5,-.2],[17.5,.6],[19,.6],[20,1.4],[21.3,2.6],[22.7,4.1],[24,5.7],[26.9,Math.PI*2-1.2],[29.5,Math.PI*2-1.2],[32.5,Math.PI*2+.6]]);
 return {position,yaw};
}
function pilotClover(t){const source=pilotSourceTime(t);return {position:keyedPath(source,[[33,[-2.6,0,0]],[35,[-2.6,0,0]],[37,[-2.5,0,.15]],[38,[-2.5,0,.15]],[39.3,[-2.35,0,.55]],[40,[-2.35,0,.55]],[41.8,[-2.15,0,1]],[49,[-2.15,0,1]]]),yaw:Math.PI*2+.6};}
function propOnShell(id,t){const r=turtleRoot(t);return {position:w(r.position,r.yaw,SHELL_SLOTS[id]),yaw:r.yaw,owner:id==='cloth-yellow'?'tortoise.shell':'cloth-yellow',support:'tortoise.shell'};}
function unloadingProp(u,t){
 const r=propOnShell(u.id,u.start),q=ease(t,u.start,u.end);
 if(t<u.start)return propOnShell(u.id,t);
 if(t>=u.end)return {position:u.to.slice(),yaw:r.yaw,owner:'ground',support:'ground'};
 return {position:arc(r.position,u.to,q,u.id==='cloth-yellow'?.6:.20),yaw:r.yaw,owner:'clover.right',support:'clover.right'};
}
// Lowering includes a small torso hinge about the pelvis; proportions/limb lengths stay fixed.
function carryPose(grip){
 const down=1-ease(grip[1],.2,1.20),crouch=.65*down,lean=-.50*down,yaw=Math.PI*2+.6;
 const shoulder=w([0,0,0],yaw,[.46,0,.04+1.09*Math.sin(lean)]);
 const offset=mix([.55,0,-.92-.22*pulse(grip[1],1.25,1.45,1.8,2.15)],[shoulder[0]+.035,0,shoulder[2]-.055],down);
 return {position:[grip[0]-offset[0],0,grip[2]-offset[2]],yaw,crouch,lean};
}
const poseMix=(a,b,q)=>({position:mix(a.position,b.position,q),yaw:lerp(a.yaw,b.yaw,q),crouch:lerp(a.crouch,b.crouch,q),lean:lerp(a.lean,b.lean,q)});
function cloverRoot(t){
 if(t<32.5)return {...preClover(t),crouch:0,lean:0};
 if(t<47.8)return {...pilotClover(Math.min(t,47)),crouch:.55*ease(pilotSourceTime(Math.min(t,47)),44.1,45.5),lean:0};
 let prev={...pilotClover(47),crouch:.55,lean:0},prevEnd=47.8;
 for(const u of UNLOAD){
  const at=unloadingProp(u,u.start),start=carryPose(w(at.position,at.yaw,GRIPS[u.id]));
  if(t<u.start){if(u.id==='basket'&&t<48.7)return poseMix(prev,{...start,position:[-.35,0,1.8]},ease(t,prevEnd,48.7));if(u.id==='basket')return poseMix({...start,position:[-.35,0,1.8]},start,ease(t,48.7,u.start));return poseMix(prev,start,ease(t,prevEnd,u.start));}
  const p=unloadingProp(u,Math.min(t,u.end)),carry=carryPose(w(p.position,p.yaw,GRIPS[u.id]));
  if(t<u.end)return carry;
  prev=carry;prevEnd=u.end;
 }
 return prev;
}
// Film-local authored stepping: each sole carries its own world yaw during stance.
// Swing windows are serial; roots are sampled from absolute time, never integrated.
function stepsAt(t,rootAt,offsets,runs,cycle,lift){
 const start=rootAt(0),feet=offsets.map((o,i)=>({position:w(start.position,start.yaw,offsets===tOffsets&&i===1?[-.40,0,.18]:offsets===cOffsets&&i===1?[.29,0,.05]:o),yaw:start.yaw,swing:false}));
 for(const [a,b]of runs){
  const n=Math.max(1,Math.ceil((b-a)/cycle)),period=(b-a)/n,slot=period/offsets.length;
  for(let k=0;k<n;k++)for(let j=0;j<offsets.length;j++){
   const i=offsets.length===4?[0,2,3,1][j]:j,begin=a+k*period+j*slot,end=begin+slot*.88;
   if(t<begin)continue;
   const targetTime=k===n-1?b:Math.min(b,end+period*.45),r=rootAt(targetTime),local=offsets===tOffsets&&i===1?mix([-.40,0,.18],offsets[i],ease(targetTime,23.9,25.4)):offsets===cOffsets&&i===1?mix([.29,0,.05],offsets[i],ease(targetTime,29.5,32.5)):offsets[i],B=w(r.position,r.yaw,local),A=feet[i];
   if(Math.hypot(...A.position.map((v,k)=>v-B[k]))<1e-9&&Math.abs(A.yaw-r.yaw)<1e-9)continue;
   if(t<end){const u=ease(t,begin,end);feet[i]={position:arc(A.position,B,u,lift),yaw:lerp(A.yaw,r.yaw,u),swing:true};}
   else feet[i]={position:B,yaw:r.yaw,swing:false};
  }
 }
 return feet;
}
const cRuns=[[4,5.8],[7.2,8.4],[8.8,10.5],[11.8,13.5],[14,17.5],[19,26.9],[29.5,32.5],[34,35.9],[36.9,38.25],[38.95,40.775],[47.8,64.2]];
const tRuns=[[4.5,6.8],[9.2,10.8],[12.2,13.8],[14.5,17.9],[19.5,25.4],[32,41.4],[50.9,51.8]];
const cOffsets=[[-.29,0,.05],[.4963339,0,.1911606]],tOffsets=[[-.8,0,-.57],[-.8,0,.57],[.8,0,-.57],[.8,0,.57]];
export function daisyStemLocal(t){
 const angle=-.10*(1-ease(t,.9,2.0)),x=0,y=.33*.75,z=0;
 // Flower group rotation Euler(.05,0,angle), scale .75, base [0,.4,.06].
 return add([0,.4,.06],[-y*Math.sin(angle),y*Math.cos(angle)*Math.cos(.05),y*Math.cos(angle)*Math.sin(.05)]);
}
const restHand=(cr,side,crouch,lean=0)=>w(cr.position,cr.yaw,[side*.58,1.08-crouch-.12*(1-Math.cos(lean)),.28+1.09*Math.sin(lean)]);
export function evaluate(inputFrame){
 if(!Number.isFinite(inputFrame))throw new TypeError('frame must be finite');
 const frame=Math.round(clamp(inputFrame,0,TOTAL_FRAMES-1)),t=frame/FPS,source=pilotSourceTime(t);
 const beat=BEATS.find(b=>frame>=b.start_frame&&frame<b.end_frame).id,tr=turtleRoot(t),cr=cloverRoot(t),props={};
 for(const id of Object.keys(SHELL_SLOTS))props[id]=propOnShell(id,t);
 let crouch=cr.crouch,lean=cr.lean,ears=pulse(t,47.1,48.0,48.4,49.2),headPitch=.38*ease(source,43.6,44.6)*(1-ease(source,47,48));
 for(const u of STOOL_TRANSFERS)crouch=Math.max(crouch,.34*pulse(t,u.start-.45,u.start,u.end,u.end+.4));
 const face={headYaw:0,headTilt:0,gaze:.2,concern:.75*pulse(t,7.4,8.3,24.5,26),smile:.1,stride:0};
 face.headYaw=.05-.5*(1-ease(t,3.3,4.2))-.45*Math.sin((t-19)*1.4)*pulse(t,19,19.5,25.4,26);
 face.headTilt=-.12*pulse(source,43.4,44.2,48,49);
 face.gaze=t<4?.65:t>=41.9&&t<47?lerp(.2,.85,ease(source,43.4,44.1)):.2;
 face.smile=Math.max(.1,.65*ease(source,46.7,47.5));
 headPitch+=.13*Math.sin(Math.PI*ease(t,28.6,29.1))*pulse(t,27.8,28.6,29.1,28.5);
 let left=restHand(cr,-1,crouch,lean),right=restHand(cr,1,crouch,lean);
 const behind=pulse(t,19,19.8,26.9,28.1);
 const basketRest=w(cr.position,cr.yaw,[-.58,1.08-crouch-.83,lerp(.28,-.65,behind)]);
 if(t<28.2){
  const at=preClover(26.9),from=w(at.position,at.yaw,[-.58,.25,-.65]),q=ease(t,26.9,28.2);
  props.basket={position:t>=26.9?arc(from,props.basket.position,q,.14):basketRest,yaw:t>=26.9?lerp(at.yaw,tr.yaw,q):cr.yaw,owner:'clover.left',support:'clover.left'};
  left=w(props.basket.position,props.basket.yaw,GRIPS.basket);
 }else if(t<28.7)left=mix(w(props.basket.position,props.basket.yaw,GRIPS.basket),left,ease(t,28.2,28.7));
 const daisy=w(props.jug.position,props.jug.yaw,daisyStemLocal(t));
 right=mix(right,daisy,pulse(t,0,.85,2.3,3.45));
 props.stool={position:stoolHome.slice(),yaw:0,owner:'ground',support:'ground'};
 for(const u of STOOL_TRANSFERS){
  if(t>=u.start){props.stool={position:t<u.end?arc(u.from,u.to,ease(t,u.start,u.end),.26):u.to.slice(),yaw:0,owner:t<u.end?'clover.right':'ground',support:t<u.end?'clover.right':'ground'};}
  if(t>=u.start-.45&&t<u.end+.4){const p=t<u.start?u.from:t<u.end?props.stool.position:u.to,grip=add(p,GRIPS.stool);right=mix(right,grip,pulse(t,u.start-.45,u.start,u.end,u.end+.4));}
 }
 const fold=pulse(t,28.55,29.0,29.25,29.85);
 left=mix(left,w(cr.position,cr.yaw,[.25,1.5,.37]),fold);right=mix(right,w(cr.position,cr.yaw,[-.25,1.45,.4]),fold);
 // Reach remains unsuccessful; retract smoothly through A9 (historical 1.037-unit jump).
 if(t>=30){
  const target=w(tr.position,tr.yaw,SHELL_SLOTS.plate),shoulder=w(cr.position,cr.yaw,[.46,1.79-crouch,.04]);
  let reach=mix(restHand(cr,1,crouch),add(target,[-.18,.15,.12]),ease(source,34.5,35.3));
  const delta=reach.map((x,i)=>x-shoulder[i]),len=Math.hypot(...delta);if(len>1.02)reach=shoulder.map((x,i)=>x+delta[i]/len*1.02);
  if(source<42.8)right=reach;
  else if(source<43.6){const r=pilotClover(40.9+(42.8-42)/(43-42)),rr=turtleRoot(41.7),sh=w(r.position,r.yaw,[.46,1.79,.04]),tar=add(w(rr.position,rr.yaw,SHELL_SLOTS.plate),[-.18,.15,.12]),d=tar.map((v,i)=>v-sh[i]),n=Math.hypot(...d),held=sh.map((v,i)=>v+d[i]/n*1.02);right=mix(held,right,ease(source,42.8,43.6));}
 }
 let tip=ease(source,40.4,41.95),bite=t>=40.9,leafAngle=tip*2.65,mouthLocal=[-1.82,.685,.365];
 if(t<30){mouthLocal[1]+=.04*Math.sin(t*7)*pulse(t,.3,.6,2.4,2.8);}
 else{
  mouthLocal=mix([-1.82,.685,.365],[-1.25,1.75,.12],ease(source,30,32.4));
  if(source>=33)mouthLocal=mix([-1.25,1.75,.12],[-1.55,.96,.8],ease(source,39,41.90));
  if(source>=42){mouthLocal=mix([-1.55,.96,.8],[-1.55,.685,.8],ease(source,42.4,43));leafAngle=lerp(2.65,Math.PI,ease(source,42.4,43.2));}
 }
 const mouth=w(tr.position,tr.yaw,mouthLocal);
 let leafBase=t<30?w(props.basket.position,props.basket.yaw,[-.33,.6,.12]):w(tr.position,tr.yaw,mix([-.33,2.055,.12],[-1.55,.96,.8],tip));
 if(bite)leafBase=mouth.slice();
 props['loose-leaf']={position:leafBase,yaw:bite?tr.yaw:props.basket.yaw,rotation_z:leafAngle,owner:bite?'tortoise.mouth':'basket',support:bite?'tortoise.mouth':'basket'};
 let activeTransfer=null;
 if(t>=47.8){
  for(const u of UNLOAD){props[u.id]=unloadingProp(u,t);if(t>=u.start&&t<u.end)activeTransfer=u.id;
   if(t>=u.start-.75&&t<u.end+.35){const p=props[u.id],grip=w(p.position,p.yaw,GRIPS[u.id]);right=mix(right,grip,pulse(t,u.start-.75,u.start,u.end,u.end+.35));}
  }
 }
 // One uninterrupted hand path between successive cleanup contacts, without a rest-pose detour.
 for(let i=1;i<UNLOAD.length;i++){
  const prev=UNLOAD[i-1],next=UNLOAD[i];if(t>=prev.end&&t<next.start){
   const a=unloadingProp(prev,prev.end),b=unloadingProp(next,next.start);
   right=arc(w(a.position,a.yaw,GRIPS[prev.id]),w(b.position,b.yaw,GRIPS[next.id]),ease(t,prev.end,next.start),.12);
  }
 }
 const cg=stepsAt(t,cloverRoot,cOffsets,cRuns,.30,.09),tg=stepsAt(t,turtleRoot,tOffsets,tRuns,.64,.085);
 // R2 top-of-shoe contact: lift ABOVE the shoe, hold surface, retract ABOVE it.
 const touching=source>=43.4&&source<=43.7;
 if(t>=41.9&&t<=42.88){
  const a=stepsAt(41.9,turtleRoot,tOffsets,tRuns,.64,.085)[1],b=stepsAt(42.88,turtleRoot,tOffsets,tRuns,.64,.085)[1];
  const target=w(cg[1].position,cg[1].yaw,[.17,.28,.10]);
  const cy=a.yaw+Math.atan2(Math.sin(cg[1].yaw-a.yaw),Math.cos(cg[1].yaw-a.yaw));
  let p,yaw;if(source<43.4){const q=ease(source,43,43.4);p=arc(a.position,target,q,.30);yaw=lerp(a.yaw,cy,q);}else if(source<=43.7){p=target;yaw=cy;}else{const q=ease(source,43.7,44.2);p=arc(target,b.position,q,.30);yaw=lerp(cy,b.yaw,q);}
  tg[1]={position:p,yaw,swing:true};
 }
 const contacts=[];
 for(const [id,p]of Object.entries(props))if(p.owner.startsWith('clover.'))contacts.push({prop:id,hand:p.owner.split('.')[1],kind:'grip'});
 if(t>=.85&&t<=2.3)contacts.push({prop:'jug',anchor:'daisy-stem',hand:'right',kind:'daisy-grip'});
 if(t>=6.8&&t<=7.2)contacts.push({prop:'cup-1',target:'clover.tummy',kind:'gentle-cup-contact'});
 if(bite)contacts.push({prop:'loose-leaf',actor:'tortoise',kind:'bite'});
 if(touching&&t<47)contacts.push({actor:'tortoise',target:'clover.foot.right',kind:'gentle-foot-contact'});
 const camera=t<30?{pos:[.0,6.5,15.2],target:[-.7,1.8,2.1],fov:34}:t<47?{pos:[.4,4.4,11],target:[-.85,1.8,.3],fov:32}:{pos:[.2,6.4,14.3],target:[-.55,1.65,2.0],fov:34};
 return {frame,time_seconds:t,source_time_seconds:source,beat,shot:SHOTS.find(s=>frame>=s.start_frame&&frame<s.end_frame).id,camera,
 clover:{position:cr.position,yaw:cr.yaw,crouch,lean,ears,headPitch,gazeY:t>=41.9&&t<45.1?-.055*ease(source,43.4,44.1):0,face,hands:{left,right},feet:cg.map(p=>p.position),feetYaw:cg.map(p=>p.yaw),feetSwing:cg.map(p=>p.swing),knowledge:t<42.3?'table-mystery':'tortoise-revealed',blink:pulse(t,6.85,6.95,7.02,7.15),squint:.55*pulse(t,17.7,18.05,18.7,19)},
 tortoise:{...tr,feet:tg.map(p=>p.position),feetYaw:tg.map(p=>p.yaw),feetSwing:tg.map(p=>p.swing),head:mouthLocal.map((v,i)=>v-[-.30,-.105,.245][i]),mouth,squint:.55*pulse(t,18.1,18.35,18.8,19),jaw:bite?.025*(1+Math.sin((t-40.9)*11))*INTENSITY:.20*pulse(source,41.1,41.65,41.9,42)},props,
 action:{id:beat,intent:{A1:'sniff lettuce / straighten daisy',A2:'step back / follow / gentle cup touch / blink',A3:'carry stool out / set / carry back / set',A4:'circle stool / follow / stop / eyes narrow',A5:'hide basket / initiate awkward circle / table follows',A6:'basket midpoint / folded arms / nod',A7:'nose stretches / slow turn',A8:'food passes / reach / walk / one leaf tips and catches',A9:'foot touches / look down / crouch / recognise',A10:'ears cover / unload basket cups plate jug cloth LAST / settle'}[beat],contacts,active_transfer:activeTransfer,leaf_tip:tip,bite,cloth_unfold:ease(t,62.1,64.1),daisy_angle:-.1*(1-ease(t,.9,2))+.08*Math.sin((t-9.2)*6)*pulse(t,9.2,9.4,10.6,10.8)+.08*Math.sin((t-12.2)*6)*pulse(t,12.2,12.4,13.6,13.8)},profile:{hash:PROFILE_HASH,intensity:INTENSITY,camera_max_speed:1.5}};
}
export const SOUND_EVENTS=[];
for(const [actor,type]of [['clover','clover-step'],['tortoise','tortoise-step']]){let last=-10;for(let f=1;f<TOTAL_FRAMES;f++){const a=evaluate(f-1)[actor].feet,b=evaluate(f)[actor].feet;if(b.some((p,i)=>a[i][1]>1e-5&&p[1]<=1e-5)&&f/FPS-last>.43){last=f/FPS;SOUND_EVENTS.push({id:`${type}-${f}`,frame:f,time:last,time_seconds:last,type});}}}
for(const [time,type]of [[6.8,'cup-soft-contact'],[8.8,'stool-lift'],[10.5,'stool-set'],[11.8,'stool-lift'],[13.5,'stool-set'],[17.9,'shuffle-stop'],[28.2,'basket-set'],[39.3,'leaf-rustle'],[40.9,'leaf-bite'],[41.4,'lettuce-crunch'],[42.3,'foot-touch'],[47.7,'ear-fold'],...UNLOAD.map(u=>[u.end,u.id==='cloth-yellow'?'cloth-set':u.id.startsWith('cup')?'cup-set':`${u.id}-set`]),...[52.7,55.0,57.5,60,63].map(t=>[t,'lettuce-crunch'])])SOUND_EVENTS.push({id:`${type}-${Math.round(time*FPS)}`,frame:Math.round(time*FPS),time,time_seconds:time,type});
SOUND_EVENTS.sort((a,b)=>a.frame-b.frame);
