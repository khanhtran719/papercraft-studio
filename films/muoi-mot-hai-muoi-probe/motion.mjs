import {clamp,mix,ramp} from '../../runtime/animation/math.mjs';
import {cameraAt} from '../../runtime/camera/shot.mjs';
export function evaluate(frame,tl){
 if(typeof frame!=='number'||!Number.isFinite(frame))throw new TypeError('finite frame required');
 const f=clamp(frame,0,tl.total_frames-1),A=tl.action_frames;
 const release=ramp(f,A.release_start,A.release_end),look=ramp(f,A.look_start,A.look_end);
 const typing=f<A.typing_end?Math.sin(Math.PI*f/8)**2*(1-ramp(f,32,48)):0;
 const hands={left:mix([-1.12,1.79,.93],[-1.43,1.77,.35],release),right:mix([-.58,1.79,.93],[-.28,1.77,.36],release)};
 hands.left[1]+=.025*typing+.22*Math.sin(Math.PI*release);
 hands.right[1]+=.022*typing+.22*Math.sin(Math.PI*release);
 const s=tl.shots.find(s=>f>=s.start_frame&&f<s.end_frame);
 return {frame:f,shot:s.id,minh:[-.85,0,0],laptop:[-.85,1.66,1.02],laptopOwner:'minh',clock:'11:20',hands,release,
  phase:f<A.typing_end?'typing':f<=A.release_start?'pause':f<A.release_end?'release':'settle',
  pose:{bodyYaw:0,headYaw:-.05+.23*look,headTilt:-.07+.08*look,gaze:0,concern:.18+.27*look,smile:0,stride:0},
  camera:cameraAt(s.camera,0)};
}
