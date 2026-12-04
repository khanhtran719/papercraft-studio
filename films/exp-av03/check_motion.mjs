import assert from 'node:assert/strict';
import {evaluate,TOTAL_FRAMES,TRIALS} from './motion.mjs';
const d=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
let previous=null,maxStep=0;const saved=[];
for(let f=0;f<TOTAL_FRAMES;f++){
 const s=evaluate(f);saved.push(JSON.stringify(s));
 assert.equal(s.whale.id,'whale-one');assert.equal(s.whale.scale,1);
 if(f<690)assert.equal(s.whale.surface,'sock');
 if(f>=960&&f<1170)assert.equal(s.whale.surface,'scarf');
 if(s.whale.surface==='crossing'||s.whale.surface==='ocean')assert.ok(s.route.connected,'blue contact before crossing');
 if(f<1380)assert.equal(s.ocean.alive,0,'ocean waits until completed dive');
 if(f>=1380)assert.equal(s.whale.surface,'ocean');
 for(const side of [-1,1]){const a=s.etta;assert.ok(d([a.position[0]+side*.33,1.48-a.crouch,a.position[2]+.02],a.hands[side<0?'left':'right'])<=1.065,'Etta reach '+f);}
 if(previous){maxStep=Math.max(maxStep,d(s.whale.position,previous.whale.position));assert.ok(d(s.whale.position,previous.whale.position)<.12,'whale continuity '+f);}
 previous=s;
}
for(let f=TOTAL_FRAMES-1;f>=0;f--)assert.equal(JSON.stringify(evaluate(f)),saved[f]);
assert.throws(()=>evaluate(NaN));assert.throws(()=>evaluate(Infinity));
assert.equal(TRIALS.full.total_frames,54*30);
console.log(JSON.stringify({status:'PASS',frames:TOTAL_FRAMES,maxWhaleStep:maxStep,scope:'analytic world-state only; actual mesh and AV separate'}));
