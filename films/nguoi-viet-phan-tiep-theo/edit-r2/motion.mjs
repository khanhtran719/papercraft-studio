import {evaluate as original} from '../full-film/motion.mjs';
import {mix,smooth,ramp} from '../../../runtime/animation/math.mjs';
export function evaluate(frame,legacy,edit){
 if(!Number.isInteger(frame)||frame<0||frame>=edit.total_frames)throw new RangeError('edit frame');
 const intro=frame<edit.intro_frames,reference=intro?edit.legacy_cut_frame:frame-edit.frame_delta;
 const s=original(reference,legacy);
 s.referenceFrame=reference;s.frame=frame;s.intro=intro;
 if(intro){
  const tap=.018*Math.sin(frame*.3)**2*(1-ramp(frame,edit.intro_frames-12,edit.intro_frames));
  s.poses.minh.left=[-1.12,1.79+tap,.93];s.poses.minh.right=[-.58,1.79+tap,.93];
  s.poses.minh.headTilt=-.05*(1-ramp(frame,edit.intro_frames-20,edit.intro_frames));
 }
 if(frame<edit.opening_end_frame){
  const p=smooth(frame/(edit.opening_end_frame-1));
  s.camera={pos:mix([-6,4.8,11.2],[-3.6,3.4,6.5],p),target:[-.75,2.05,.4],fov:34};s.insert=false;
 }
 return s;
}
export function titleAt(frame,edit){
 if(frame<135)return {kind:'film',chapter:0,text:edit.headings[0],opacity:ramp(frame,12,30)*(1-ramp(frame,90,126))};
 const c=edit.chapters.find(c=>frame>=c.start_frame&&frame<c.end_frame);
 if(!c)return null;
 const f=frame-c.start_frame;
 return {kind:'chapter',chapter:c.chapter,text:c.title,opacity:ramp(f,0,12)*(1-ramp(f,63,90))};
}
export function mapCaptureFrame(local,scope){
 if(!Number.isInteger(local)||local<0||local>=scope.total_frames)throw new RangeError('capture frame');
 const shot=scope.shots.find(s=>local>=s.start_frame&&local<s.end_frame);
 return shot.edit_start_frame+local-shot.start_frame;
}
