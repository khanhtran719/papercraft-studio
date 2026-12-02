// A film-local absolute-frame evaluator. Camera cuts never restart the actors.
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const ramp=(f,a,b)=>smooth((f-a)/Math.max(1,b-a));
export function world(p,yaw,v){const [x,y,z]=v,c=Math.cos(yaw),s=Math.sin(yaw);return [p[0]+x*c+z*s,p[1]+y,p[2]-x*s+z*c]}
export function evaluate(frame,tl){
 const f=clamp(frame,0,tl.total_frames-1),A=tl.action_frames;
 const reach=ramp(f,A.reach_start,A.reach_end),hold=ramp(f,A.hold_start,A.hold_end),withdraw=ramp(f,A.withdraw_start,A.withdraw_end);
 const trace=ramp(f,A.trace_start,A.trace_start+36),docs=ramp(f,A.docs_start,A.docs_start+21),explain=ramp(f,A.explain_start,A.explain_start+35);
 const minh=[-.95-.06*withdraw,0,-.08],an=[.65,0,0];
 const yawM=.14+.20*trace,yawA=-.10-.10*trace;
 const laptop=[.65,1.66,1.02-.24*hold];
 const leftGrip=[laptop[0]-.62,laptop[1]+.09,laptop[2]-.20];
 const rightGrip=[laptop[0]+.62,laptop[1]+.09,laptop[2]-.20];
 const restM=world(minh,yawM,[.60,1.25,.12]);
 const stopped=[.18,1.79,.59];
 // Retreat toward Minh's side of the desk and settle above its surface.
 // The old low rest pose hid the choice behind An's arm and below the desk.
 const withdrawn=[-.78,1.78,.40];
 let mr=mix(restM,stopped,reach);mr=mix(mr,withdrawn,withdraw);
 mr[1]+=.28*Math.sin(Math.PI*withdraw); // Lift clear of An's gripping hand during retreat.
 // Mentoring points beside the screen; he never takes An's keyboard.
 mr=mix(mr,[laptop[0]-.73,2.11,laptop[2]+.08],trace*.68*(1-.4*docs));
 const question=ramp(f,A.hold_end,A.hold_end+20)*(1-ramp(f,A.withdraw_start,A.withdraw_end));
 let ar=mix(world(an,yawA,[.62,1.30,.15]),rightGrip,hold);
 ar=mix(ar,[1.28,2.22,.40],question*.7);
 ar=mix(ar,[1.16,2.12,laptop[2]+.12],explain);
 const awkward=ramp(f,A.awkward_start,A.awkward_start+25)*(1-explain);
 const poses={
  minh:{bodyYaw:yawM,left:world(minh,yawM,[-.59,1.26,.12]),right:mr,headYaw:.25+.14*question-.16*docs,headTilt:-.07*awkward,gaze:.5*(1-docs),concern:.2+.3*hold+.35*awkward,smile:f<A.hold_start?1:0,stride:0},
  an:{bodyYaw:yawA,left:leftGrip,right:ar,headYaw:-.24-.16*question+.16*trace,headTilt:.045*question,gaze:-.5*(1-explain),concern:.65-.25*explain,smile:0,stride:0}
 };
 const shot=tl.shots.findIndex(s=>f>=s.start_frame&&f<s.end_frame),s=tl.shots[shot];
 const k=smooth((f-s.start_frame)/Math.max(1,s.end_frame-s.start_frame-1));
 const cameras=[
  {pos:[7.3,6.7,12.7],to:[6.8,6.5,12.1],target:[-.1,1.8,.4],fov:35},
  {pos:[.05,5.2,-.35],to:[.08,5.1,-.30],target:[.65,2.05,1.02],fov:39},
  {pos:[-1.0,6.2,2.5],to:[-1.0,6.2,2.5],target:[.22,1.80,.78],fov:36},
  {pos:[2.5,5.8,2.6],to:[2.5,5.8,2.6],target:[.65,1.89,.78],fov:36},
  {pos:[3.3,3.75,6.1],to:[3.15,3.73,5.95],target:[.62,2.58,.04],fov:29},
  {pos:[.05,5.2,-.35],to:[.05,5.3,-.4],target:[-.05,1.85,.6],fov:48},
  {pos:[-1.7,3.6,5.7],to:[-1.7,3.6,5.7],target:[-1.00,2.70,-.02],fov:23},
  {pos:[0,5.4,-.5],to:[-.15,5.8,-.8],target:[.65,2.05,1.02],fov:39}
 ];
 const cam=cameras[shot];
 const screen=f<A.trace_start?'green':f<A.docs_start?'trace':f<A.unfinished_start?'docs':'open';
 return {frame:f,shot:s.id,minh,an,poses,laptop,laptopOwner:'an',leftGrip,rightGrip,screen,reach,hold,withdraw,explain,camera:{pos:mix(cam.pos,cam.to,k),target:cam.target,fov:cam.fov}};
}
