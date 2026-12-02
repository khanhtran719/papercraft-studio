import {clamp,mix,ramp,world} from '../../../runtime/animation/math.mjs';
import {cameraAt,shotProgress} from '../../../runtime/camera/shot.mjs';
import {evaluate as mentorPose} from '../runtime-pilot/motion.mjs';

export const CAMERAS={
 wide:{from:[7.4,6.5,13],to:[6.9,6.3,12.7],target:[0,2,.25],fov:38},
 two:{from:[-3.7,4.2,8.8],to:[-3.7,4.2,8.8],target:[0,2.1,.25],fov:36},
 medium:{from:[-3.6,3.4,6.5],to:[-3.6,3.4,6.5],target:[-.7,2.1,.35],fov:34},
 reaction:{from:[-2.8,3.5,5.6],to:[-2.8,3.5,5.6],target:[-.85,2.75,.05],fov:24},
 'reaction-an':{from:[3.3,3.5,6],to:[3.3,3.5,6],target:[.8,2.7,0],fov:26},
 hands:{from:[-.1,5.8,2.7],to:[-.1,5.8,2.7],target:[-.8,1.82,.78],fov:36},
 'hands-tight':{from:[-1,6.2,2.5],to:[-1,6.2,2.5],target:[.22,1.8,.78],fov:36},
 'over-shoulder':{from:[-2.5,4.8,-1.8],to:[-2.3,4.8,-1.8],target:[-.4,1.95,.9],fov:42},
 phone:{from:[-2.8,4,4.1],to:[-2.8,4,4.1],target:[-.5,2.3,.5],fov:27},
 meal:{from:[-2.2,4.8,4.2],to:[-2.2,4.8,4.2],target:[-.8,1.7,1.15],fov:32},
 guitar:{from:[-2.8,3.4,5.4],to:[-2.6,3.4,5.4],target:[-.9,1.9,.4],fov:32},
 screen:{from:[0,3.1,8.8],to:[0,3.1,8.8],target:[0,2.45,3],fov:38},
 calendar:{from:[-.6,3.6,9.2],to:[-.6,3.6,9.2],target:[0,2.45,3],fov:38},
 board:{from:[.5,3.2,9.3],to:[.5,3.2,9.3],target:[0,2.45,3],fov:38}
};
function cueFrame(tl,unit,index=0){return tl.cues.filter(c=>c.source_unit_ids[0]===`u${String(unit).padStart(3,'0')}`)[index].start_frame;}
export function evaluate(frame,tl){
 if(!Number.isFinite(frame))throw new TypeError('finite frame required');
 const f=clamp(frame,0,tl.total_frames-1),seq=tl.sequences.find(s=>s.start_frame<=f&&f<s.end_frame),shot=tl.shots.find(s=>s.start_frame<=f&&f<s.end_frame);
 const t=(f-seq.start_frame)/30,d=(seq.end_frame-seq.start_frame)/30,progress=clamp(t/d,0,1);
 const activeCue=tl.cues.find(c=>c.start_frame<=f&&f<c.end_frame);
 const positions={minh:[-.85,0,0],an:[.8,0,0],huong:[.95,0,-.2],thao:[.9,0,0],drummer:[3.3,0,-1.8]};
 // Remote collaboration stays remote. Minh first visits the center at u047.
 const remoteViews={demo:['center','center','center','center'],launch:['office','center','office'],
  reconcile:['office','center','office','office','center','office'],reopen:['center','center','office'],
  'new-expectations':['office','office','office','center']};
 const shotIndex=seq.shots.findIndex(s=>s.id===shot.id);
 let environment=remoteViews[seq.id]?.[shotIndex]||seq.environment;
 if(seq.id==='priorities'&&f>=cueFrame(tl,62)-3)environment='office';
 if(seq.id==='time-budget'&&f>=cueFrame(tl,71)-3)environment='office';
 let visible=remoteViews[seq.id]?(environment==='center'?['thao']:['minh']):['minh'];
 if(!remoteViews[seq.id]&&environment==='center')visible.push('thao');if(environment==='meeting')visible.push('huong');
 if((seq.id==='clean-data'&&f>=cueFrame(tl,23)-3)||(seq.id==='regression'&&f>=cueFrame(tl,51)-3))visible.push('huong');
 if(seq.id==='time-budget'&&environment==='office')visible.push('an');
 if(['quick-help','mentor','co-build','stale-preview','concurrency','an-leads','close-day'].includes(seq.id))visible.push('an');
 if(seq.id==='play-together')visible.push('drummer');
 const poses={};for(const id of Object.keys(positions)){const yaw=id==='minh'?.08:-.12;poses[id]={bodyYaw:yaw,headYaw:id==='minh'?.12:-.2,headTilt:0,gaze:0,concern:seq.chapter>=2?.4:.15,smile:seq.chapter===1?.7:.3,stride:0};
  poses[id].left=world(positions[id],yaw,[-.60,1.24,.16]);poses[id].right=world(positions[id],yaw,[.62,1.24,.16]);}
 let laptop=[-.85,1.66,1.02],laptopOwner='minh',phoneVisible=false,guitarVisible=environment==='rehearsal',phoneOwner='minh';
 const m=poses.minh;const gesture=ramp(t,.7,1.8)*(1-ramp(t,Math.max(2,d-2),d-.4));
 m.headTilt=-.06*gesture;m.headYaw+=.16*ramp(t,2,3.2);
 const typing=['export','read','compare','regression','review','stale'].includes(seq.performance);
 if(typing){
  const start=ramp(t,.1,.8),release=ramp(t,Math.max(1,d*.58),Math.max(2,d*.58+1.25));
  const tap=.025*Math.sin(t*9)**2*(1-release);
  m.left=mix(m.left,[-1.12,1.79+tap,.93],start);m.right=mix(m.right,[-.58,1.79+tap,.93],start);
  m.left=mix(m.left,[-1.43,1.77,.35],release);m.right=mix(m.right,[-.28,1.77,.36],release);
  m.left[1]+=.2*Math.sin(Math.PI*release);m.right[1]+=.2*Math.sin(Math.PI*release);
 }
 if(seq.performance==='export'){
  // Opening mirrors the accepted release intent, with new measured timing.
  const release=ramp(f,cueFrame(tl,4)+15,cueFrame(tl,4)+55);
  if(f<cueFrame(tl,5)){m.left=mix([-1.12,1.79,.93],[-1.43,1.77,.35],release);m.right=mix([-.58,1.79,.93],[-.28,1.77,.36],release);m.left[1]+=.2*Math.sin(Math.PI*release);m.right[1]+=.2*Math.sin(Math.PI*release);}
  m.smile=ramp(f,cueFrame(tl,6),cueFrame(tl,6)+22);
 }
 if(['phone','message','lunch'].includes(seq.performance)){
  const phoneStart=seq.id==='lunch'?cueFrame(tl,9):seq.start_frame+12;
  const lift=ramp(f,phoneStart,phoneStart+33);m.right=mix(m.right,[-.48,2.27,.58],lift);phoneVisible=f>=phoneStart;
  m.headTilt=-.09*lift;m.headYaw=.11;
  if(seq.performance==='lunch')m.left=mix(m.left,[-1.15,1.92,.8],gesture);
 }
 // The same call carries across the discovery and the investigation cut.
 if(['launch','wrong-hour','missing-promise'].includes(seq.id)&&f>=cueFrame(tl,28)-3){
  const callStart=cueFrame(tl,28)-3,lowerStart=cueFrame(tl,35);
  const lift=ramp(f,callStart,callStart+22),lower=ramp(f,lowerStart,lowerStart+32);
  m.right=mix(world(positions.minh,m.bodyYaw,[.62,1.24,.16]),[-.27,2.86,.24],lift*(1-lower));
  m.headTilt=-.09*lift;m.headYaw=.03;m.smile=0;
  m.concern=.3+.6*ramp(f,cueFrame(tl,32),cueFrame(tl,33));phoneVisible=lower<1;
 }
 // A prop follows its story event, not the camera's composition label.
 const phoneWindows={
  'time-budget':[cueFrame(tl,69,2)-3,cueFrame(tl,70)-3],
  'new-expectations':[cueFrame(tl,73)-3,cueFrame(tl,73,2)-3],
  rollout:[cueFrame(tl,86)-3,cueFrame(tl,87)-3],
  reconcile:[cueFrame(tl,43)-3,cueFrame(tl,46)-3]
 };
 if(['meeting','schedule','stop','volunteer'].includes(seq.performance)){
  m.right=mix(m.right,[-.05,2.1,.45],gesture);poses.huong.left=mix(poses.huong.left,[.4,2.2,.45],ramp(t,2,3)*(1-ramp(t,d-2,d-1)));
  if(seq.performance==='volunteer'){const lift=ramp(f,cueFrame(tl,13,1)-8,cueFrame(tl,13,1)+22);m.right=mix(m.right,[-.15,3.2,.30],lift*(1-ramp(t,d-2,d-1)));}
  if(seq.performance==='stop')m.concern=.85;
 }
 if(['demo','calendar','reconcile'].includes(seq.performance)){
  poses.thao.right=mix(poses.thao.right,[1.35,2.45,.48],gesture);poses.thao.headYaw=-.28;
  m.left=mix(m.left,[-1.35,1.86,.45],gesture);m.headYaw=.35;
  if(seq.performance==='reconcile'){m.concern=.7;poses.thao.concern=.7;}
 }
 if(seq.performance==='quick-help'){
  const offer=ramp(f,cueFrame(tl,25),cueFrame(tl,25)+25);m.right=mix(m.right,[-.05,1.85,.6],offer*(1-ramp(f,cueFrame(tl,26),cueFrame(tl,26)+25)));
  poses.an.left=mix(poses.an.left,[.13,1.85,.7],offer);poses.an.concern=.6;
 }
 if(['co-build','an-leads','stale-preview','concurrency'].includes(seq.id)){
  laptop=[.65,1.66,1.02];laptopOwner='an';poses.an.left=[.38,1.79,.93];poses.an.right=[.92,1.79,.93];m.right=mix(m.right,[-.10,2.15,.60],gesture*.6);
  if(seq.id==='an-leads'){const note=ramp(f,cueFrame(tl,88,3),cueFrame(tl,88,3)+30);poses.an.right=mix(poses.an.right,[1.30,1.8,.55],note);m.right=world(positions.minh,m.bodyYaw,[.6,1.3,.16]);}
 }
 if(seq.id==='mentor'){
  const start=u=>cueFrame(tl,u),A={reach_start:start(64)-2,reach_end:start(65)+3,hold_start:start(65),hold_end:start(65)+26,withdraw_start:start(67),withdraw_end:start(67)+29,trace_start:cueFrame(tl,67,1),docs_start:cueFrame(tl,67,2),awkward_start:cueFrame(tl,67,3),unfinished_start:start(68),explain_start:cueFrame(tl,68,1)};
  const q=mentorPose(f,{...tl,action_frames:A,shots:[{id:'continuous',start_frame:seq.start_frame,end_frame:seq.end_frame}]});
  positions.minh=q.minh;positions.an=q.an;poses.minh=q.poses.minh;poses.an=q.poses.an;laptop=q.laptop;laptopOwner='an';
 }
 if(seq.performance==='play'){
  const strum=Math.sin(t*5.8)*.065;
  m.left=[-1.35,2.40,.50];m.right=[-1.01,1.70+strum,.51];m.smile=.5;m.headYaw=.15;
  const delay=ramp(f,cueFrame(tl,100,2),cueFrame(tl,100,2)+25)*(1-ramp(f,cueFrame(tl,101),cueFrame(tl,101)+30));m.left[1]-=.07*delay;m.concern=.5*delay;
  const adjust=ramp(f,cueFrame(tl,102),cueFrame(tl,102)+20)*(1-ramp(f,cueFrame(tl,102)+40,cueFrame(tl,102)+70));m.right=mix(m.right,[-.25,2.36,.3],adjust);
  poses.drummer.left=world(positions.drummer,-.12,[-.5,1.8+Math.sin(t*5.8)*.1,.55]);poses.drummer.right=world(positions.drummer,-.12,[.5,1.8-Math.sin(t*5.8)*.1,.55]);
  const glance=ramp(f,cueFrame(tl,101,1),cueFrame(tl,101,1)+20)*(1-ramp(f,cueFrame(tl,102)-24,cueFrame(tl,102)));
  poses.drummer.left=mix(poses.drummer.left,[3.1,2.15,-1.25],glance);poses.drummer.headTilt=-.18*glance;
 }
 if(seq.performance==='close'){
  const readPhone=ramp(f,cueFrame(tl,98,2)-15,cueFrame(tl,98,2)+20)*(1-ramp(f,cueFrame(tl,99)-60,cueFrame(tl,99)-30));
  const leave=ramp(f,cueFrame(tl,99)-30,seq.end_frame-1);positions.minh=mix([-.85,0,0],[-3.7,0,-1.6],leave);
  m.bodyYaw=.08-2.3*ramp(f,cueFrame(tl,99)-40,cueFrame(tl,99));m.stride=Math.sin(leave*20)*.13*Math.sin(Math.PI*leave);
  m.left=world(positions.minh,m.bodyYaw,[-.6,1.24,.16]);m.right=world(positions.minh,m.bodyYaw,[.62,1.24,.16]);
  m.right=mix(m.right,[-.48,2.27,.58],readPhone);phoneVisible=readPhone>.01;
 }
 if(phoneWindows[seq.id]){
  const [begin,end]=phoneWindows[seq.id],lift=ramp(f,begin,begin+24)*(1-ramp(f,end-24,end));
  m.right=mix(m.right,[-.48,2.27,.58],lift);phoneVisible=f>=begin&&f<end;m.headTilt-=.08*lift;
 }
 // Quiet listening beats. Head tilt follows current speech, never the camera cut.
 if(activeCue&&activeCue.speaker!=='narrator'){const p=poses[activeCue.speaker];p.headTilt+=.025*Math.sin((f-activeCue.start_frame)/13);p.smile=.4;}
 let camera=cameraAt(CAMERAS[shot.view],shotProgress(f,shot,true));
 if(environment==='center'&&['medium','reaction'].includes(shot.view)){camera={...camera,pos:camera.pos.map((v,i)=>i===0?v+1.75:v),target:[.9,2.55,0]};}
 if(visible.length===1&&shot.view==='two')camera=cameraAt(CAMERAS.medium,shotProgress(f,shot,true));
 if(seq.id==='play-together'&&shot.view==='wide')camera={pos:mix([5.8,4.9,10.8],[7,5.5,12.2],shotProgress(f,shot,true)),target:[.7,1.9,-.3],fov:38};
 return {frame:f,sequence:seq.id,shot:shot.id,environment,positions,poses,visible,laptop,laptopOwner,phoneVisible,phoneOwner,guitarVisible,camera,insert:['screen','calendar','board'].includes(shot.view),progress};
}
