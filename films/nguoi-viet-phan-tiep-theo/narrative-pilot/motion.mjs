// Reuse the established office blocking and cameras. Only this revision is retimed.
import {evaluate as officePose} from '../runtime-pilot/motion.mjs';
import {ramp,mix} from '../../../runtime/animation/math.mjs';

export function evaluate(frame,timeline){
 const s=officePose(frame,timeline),f=s.frame,A=timeline.action_frames;
 const q=timeline.cues;
 // An asks to learn; Minh lowers his gaze at his own uncertainty, then listens.
 const ask=ramp(f,q[5].start_frame-8,q[5].start_frame+16)*(1-ramp(f,A.withdraw_start,A.withdraw_end));
 const reflect=ramp(f,A.awkward_start,A.awkward_start+28);
 const listen=ramp(f,A.explain_start,A.explain_start+32);
 s.poses.an.headYaw+=-.08*ask+.13*listen;
 s.poses.minh.headTilt+=-.045*reflect+.055*listen;
 s.poses.minh.gaze-=.25*reflect*(1-listen);
 // Explanatory gestures are one absolute run: indicate -> test point -> reasoning -> settle.
 // Screen gestures hover beside the lid; left hand remains on An's grip throughout.
 const point=[1.16,2.12,s.laptop[2]+.12];
 const key=[1.00,1.83,s.laptop[2]-.13];
 const reason=[1.30,2.25,.38];
 const settle=[1.19,1.88,s.laptop[2]-.15];
 if(f>=A.explain_start){
  let hand=mix(s.poses.an.right,key,ramp(f,A.explain_key,A.explain_key+24));
  hand=mix(hand,reason,ramp(f,A.explain_reason,A.explain_reason+25));
  hand=mix(hand,settle,ramp(f,A.explain_settle,A.explain_settle+25));
  s.poses.an.right=hand;
  // One acknowledgement nod, tied to An's explanation; no repeating idle.
  const nod=ramp(f,A.explain_reason+15,A.explain_reason+30)*(1-ramp(f,A.explain_reason+30,A.explain_reason+48));
  s.poses.minh.headTilt+=.065*nod;
  s.poses.an.headYaw+=.10*ramp(f,A.explain_reason,A.explain_reason+25);
 }
 s.performance={ask,reflect,listen,explanationPhase:f<A.explain_start?'before':f<A.explain_key?'indicate':f<A.explain_reason?'test-point':f<A.explain_settle?'reason':'settle'};
 return s;
}
