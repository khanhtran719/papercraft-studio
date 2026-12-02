// Controller extracted from retail R5 and office R2. Artwork remains film-owned.
// Lengths, defaults and expression amplitudes are explicit, never a channel preset.
export function createLayeredRig(THREE,nodes,design){
 const {arms,head,eyes,brows,mouth,questioningMouth,legs}=nodes;
 for(const key of ['upperLength','foreLength','minReach','maxReach','handOffset','eyeTravel','browAngle','mouthAngle','smileThreshold'])
  if(!Number.isFinite(design[key]))throw new Error('rig design requires '+key);
 if(design.upperLength<=0||design.foreLength<=0||design.minReach<=0||design.maxReach<design.minReach||
    design.maxReach>design.upperLength+design.foreLength||design.minReach<Math.abs(design.upperLength-design.foreLength))
  throw new Error('unreachable rig lengths');
 if(!design.defaultPose||!arms[-1]||!arms[1]||!head||eyes.length!==2||brows.length!==2||legs.length!==2)
  throw new Error('current layered rig requires two arms, eyes, brows and legs');
 function arm(side,target){
  if(!Array.isArray(target)||target.length!==3||!target.every(Number.isFinite))throw new Error('finite hand target required');
  const a=arms[side],A=a.shoulder.clone(),B=new THREE.Vector3(...target),dir=B.clone().sub(A);
  const d=Math.min(design.maxReach,Math.max(design.minReach,dir.length()));
  // Zero-length direction has no defined elbow; choose authored downward rest.
  if(dir.lengthSq()===0)dir.set(0,-1,0);else dir.normalize();
  B.copy(A).addScaledVector(dir,d);
  const along=(design.upperLength**2-design.foreLength**2+d*d)/(2*d);
  const height=Math.sqrt(Math.max(0,design.upperLength**2-along*along));
  const bend=new THREE.Vector3(dir.y,-dir.x,0).normalize().multiplyScalar(side*Math.sign(dir.y||1));
  const E=A.clone().addScaledVector(dir,along).addScaledVector(bend,height);
  for(const [node,from,to] of [[a.upper,A,E],[a.fore,E,B]]){
   node.position.copy(from);node.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.clone().sub(from).normalize());
  }
  a.hand.position.copy(B);a.hand.position.z+=design.handOffset;return B;
 }
 function pose(value={}){
  const p={...design.defaultPose,...Object.fromEntries(Object.entries(value).filter(([,v])=>v!==undefined))};
  for(const k of ['headYaw','headTilt','gaze','concern','smile','stride'])if(!Number.isFinite(p[k]))throw new Error('finite pose '+k);
  arm(-1,p.left);arm(1,p.right);head.rotation.set(0,p.headYaw,p.headTilt);
  eyes.forEach(e=>e.position.x=p.gaze*design.eyeTravel);
  brows[0].rotation.z=-p.concern*design.browAngle;brows[1].rotation.z=p.concern*design.browAngle;
  mouth.visible=p.smile>=design.smileThreshold;questioningMouth.visible=!mouth.visible;
  mouth.rotation.z=0;questioningMouth.rotation.z=p.concern*design.mouthAngle;
  legs[0].rotation.x=p.stride;legs[1].rotation.x=-p.stride;
 }
 return Object.freeze({arm,pose,anchor(side){return arms[side].hand.getWorldPosition(new THREE.Vector3()).toArray();}});
}
