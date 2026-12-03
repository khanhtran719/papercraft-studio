// Reviewable film-local candidate. R1 stays immutable; no capture entrypoint here.
import * as base from '../motion.mjs';
import {clamp,ease,mix,world} from '../../../runtime/animation/math.mjs';
export const FPS=30,PROFILE_HASH=base.PROFILE_HASH,INTENSITY=base.INTENSITY;
export const DURATION_SECONDS=47,TOTAL_FRAMES=1410;
// [new authored time, old action time]. Shorten search/reaction pauses locally.
const CLOCK=[[30,30],[31.6,32.4],[32,33],[34,35],[39.3,40.4],[40.9,42],
 [41.9,43],[42.3,43.4],[42.8,44.1],[44.1,45.5],[45.1,47],[46,48],[47,49]];
function map(t,a,b){
 if(t<=CLOCK[0][a])return CLOCK[0][b];
 for(let i=1;i<CLOCK.length;i++)if(t<=CLOCK[i][a]){
  const lo=CLOCK[i-1],hi=CLOCK[i];return lo[b]+(hi[b]-lo[b])*(t-lo[a])/(hi[a]-lo[a]);
 }
 return CLOCK.at(-1)[b];
}
export const BEATS=[['A7',900,1020],['A8',1020,1257],['A9',1257,1410]].map(([id,start_frame,end_frame])=>({id,start_frame,end_frame}));
export const SHOTS=[{id:'AV01-PILOT-VISUAL-R2',start_frame:900,end_frame:1410}];
export const TRIALS={pilot:{start_frame:900,total_frames:510,shots:[{id:SHOTS[0].id,start_frame:0,end_frame:510}]}};
export function evaluate(frame){
 if(!Number.isFinite(frame))throw new TypeError('frame must be finite');
 frame=Math.round(clamp(frame,900,1409));const time=frame/FPS,source=map(time,0,1),s=base.evaluate(source*FPS);
 const c=s.clover;
 if(source>=42.8&&source<43.6){
  const reach=base.evaluate(42.8*FPS).clover.hands.right;
  const rest=world(c.position,c.yaw,[.58,1.08-c.crouch,.28]);
  c.hands.right=mix(reach,rest,ease(source,42.8,43.6));
 }
 if(source>=43&&source<=44.2){
  const entry=base.evaluate(43*FPS).tortoise;
  const exit=base.evaluate(44.2*FPS).tortoise;
  // Lowest sole vertex x=-.09 lands at shoe top vertex x=.08,y=.28.
  const target=world(c.feet[1],c.yaw,[.17,.28,.10]);
  const contactYaw=entry.feetYaw[1]+Math.atan2(Math.sin(c.yaw-entry.feetYaw[1]),Math.cos(c.yaw-entry.feetYaw[1]));
  let pos,yaw;
  if(source<43.4){
   const u=ease(source,43,43.4);pos=mix(entry.feet[1],target,u);
   pos[1]+=.30*Math.sin(Math.PI*u);yaw=entry.feetYaw[1]+(contactYaw-entry.feetYaw[1])*u;
  }else if(source<=43.7){pos=target;yaw=contactYaw;}
  else{
   const u=ease(source,43.7,44.2);pos=mix(target,exit.feet[1],u);
   pos[1]+=.30*Math.sin(Math.PI*u);yaw=contactYaw+(exit.feetYaw[1]-contactYaw)*u;
  }
  s.tortoise.feet[1]=pos;s.tortoise.feetYaw[1]=yaw;
 }
 s.frame=frame;s.time_seconds=time;s.source_time_seconds=source;
 s.beat=BEATS.find(b=>frame>=b.start_frame&&frame<b.end_frame).id;
 s.shot=SHOTS[0].id;s.action.id=s.beat;
 return s;
}
export const SOUND_EVENTS=base.SOUND_EVENTS.map(e=>{
 const frame=Math.round(map(e.time_seconds,1,0)*FPS);
 return {...e,frame,time:frame/FPS,time_seconds:frame/FPS};
});
