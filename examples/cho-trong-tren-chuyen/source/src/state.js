import {MODES,POSES} from './registry.js';
export function workshopState(mode='balanced'){
 if(!MODES.includes(mode))throw Error(`Unknown workshop state: ${mode}`);
 return {mode,workerCount:mode==='opening'?6:7,activeBundleCount:{opening:4,busy:9,crisis:18,balanced:6}[mode],quarantine:mode==='crisis',smallBatches:mode==='balanced'};
}
// Authored poses, all in the character's unscaled local space. No frame accumulation.
export function poseAt(name='stand',time=0){
 if(!POSES.includes(name))throw Error(`Unknown pose: ${name}`);
 if(!Number.isFinite(time))throw Error('Finite pose time required');
 const t=Math.max(0,time),s=Math.sin(t*2.4),p={seat:0,nod:0,lean:0,expression:'neutral',left:[-.75,.9,.22],right:[.75,.9,.22]};
 if(name==='sew')Object.assign(p,{seat:-.65,nod:.06,expression:'focused',left:[-.4,2.25,.9+.045*s],right:[.38,2.25,.9+.045*s]});
 if(name==='inspect')Object.assign(p,{nod:.045,expression:'focused',left:[-.48,1.88,.73],right:[.48,2.23,.73]});
 if(name==='carry')Object.assign(p,{left:[-.5,1.6,.7],right:[.5,1.6,.7]});
 if(name==='phone')Object.assign(p,{expression:'concerned',right:[.68,3.02,.32],nod:-.035});
 if(name==='point')Object.assign(p,{right:[1.37,2.28,.36],expression:'focused'});
 return p;
}
