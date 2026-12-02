import {mix,smooth} from '../animation/math.mjs';
// Progress semantics remain explicit: office holds its exact last frame, retail
// preserves its authored half-open interval (and the film's custom action-clock move).
export function shotProgress(frame,shot,lastFrameHold=false){
 return smooth((frame-shot.start_frame)/Math.max(1,shot.end_frame-shot.start_frame-(lastFrameHold?1:0)));
}
export function cameraAt(camera,progress){
 return {pos:mix(camera.from,camera.to,progress),target:camera.target?
         camera.target.slice():mix(camera.targetFrom,camera.targetTo,progress),fov:camera.fov};
}
export function applyCamera(ctx,c){
 ctx.camera.position.set(...c.pos);ctx.target.set(...c.target);
 ctx.camera.fov=c.fov;ctx.camera.updateProjectionMatrix();ctx.camera.lookAt(ctx.target);
 ctx.setFocus(...c.target);ctx.fitShadow(ctx.lights,ctx.target);
}
export function checkCameraSpeed(evaluate,shots,fps,maxSpeed){
 if(!Number.isFinite(maxSpeed)||maxSpeed<0)throw new Error('camera speed constraint required');
 const violations=[];
 for(const shot of shots)for(let f=shot.start_frame+1;f<shot.end_frame;f++){
  const a=evaluate(f-1).pos,b=evaluate(f).pos;
  const speed=Math.hypot(...a.map((v,i)=>b[i]-v))*fps;
  if(!Number.isFinite(speed)||speed>maxSpeed)violations.push({frame:f,speed});
 }
 return violations; // Composition, occlusion and eyelines require rendered evidence.
}
