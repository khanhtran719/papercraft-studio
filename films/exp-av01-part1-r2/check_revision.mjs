import assert from 'node:assert/strict';
import {evaluate,TRIALS} from './motion.mjs';
let unsupported=0,backward=0;
for(const range of Object.values(TRIALS))for(let f=range.start_frame;f<range.start_frame+range.total_frames;f++){
 const c=evaluate(f).clover,p=evaluate(f-1).clover;
 if(!c.feet.some(p=>Math.abs(p[1])<1e-6))unsupported++;
 const dx=c.position[0]-p.position[0],dz=c.position[2]-p.position[2];
 if(dx*Math.sin(c.yaw)+dz*Math.cos(c.yaw)<-1e-5)backward++;
}
console.log({unsupported,backward});
assert.equal(unsupported,0,'walking must retain one planted foot');
assert.equal(backward,0,'no unmotivated backwards root translation');
for(let f=1302;f<1440;f++)assert.deepEqual(evaluate(f).clover.position,evaluate(1302).clover.position,'recognition crouches in place');
assert(evaluate(1260).tortoise.mouth[1]<1.425,'A8 bite below cloth top');
console.log('Revision invariants PASS');
