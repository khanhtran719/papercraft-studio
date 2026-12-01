import * as THREE from 'three';
import {solveArm} from '../src/pose-math.js';
import {performance,shoulderFor} from './motion.js';
function rotation(v){const y=v.clone().normalize().negate(),f=new THREE.Vector3(0,.35,1),x=new THREE.Vector3().crossVectors(y,f).normalize(),z=new THREE.Vector3().crossVectors(x,y).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}
export function act(a,action,t,variant=0){
 for(const side of [-1,1])a.arms[side].shoulder.position.set(...shoulderFor(side));
 const p=performance(action,t,variant);a.setPose(p.base,t);a.root.rotation.set(0,0,0);a.head.rotation.set(0,p.gaze,p.nod);
 for(const side of [-1,1]){
  const arm=a.arms[side],target=new THREE.Vector3(...(side===1?p.right:p.left)).sub(arm.shoulder.position);
  const r=solveArm(target.toArray(),side),e=new THREE.Vector3(...r.elbow),v=new THREE.Vector3(...r.end);
  arm.shoulder.quaternion.copy(rotation(e));arm.elbow.quaternion.copy(arm.shoulder.quaternion).invert().multiply(rotation(v.sub(e)));
  arm.palm.quaternion.copy(arm.shoulder.quaternion).multiply(arm.elbow.quaternion).invert();
 }
 if(!a.blinkEyes){a.blinkEyes=[];a.head.traverse(o=>{if(o.name.includes('-eye-'))a.blinkEyes.push(o)})}
 const phase=((t+variant*.7)%5.3+5.3)%5.3,blink=phase<.13?Math.max(.12,Math.abs(phase-.065)/.065):1;
 for(const eye of a.blinkEyes)eye.scale.y=blink;
 a.group.updateMatrixWorld(true);return p;
}
