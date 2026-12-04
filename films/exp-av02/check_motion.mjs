import assert from 'node:assert/strict';
import {evaluate,TOTAL_FRAMES,TRIALS} from './motion.mjs';
const d=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
let last=1,prev=null,maximum=0;
const states=[];
for(let f=0;f<TOTAL_FRAMES;f++){
 const s=evaluate(f);states.push(JSON.stringify(s));
 assert.ok(s.snow.amount<=last+1e-10,'snow never regrows');last=s.snow.amount;
 assert.ok(s.snow.amount>=0);
 for(const actor of ['em','kit'])for(const side of [-1,1]){const a=s[actor];assert.ok(d([a.position[0]+side*.33,1.48-a.crouch,a.position[2]+.02],a.hands[side<0?'left':'right'])<=1.065,`${actor} hand reach at ${f}`);}
 if(s.kitReleased)assert.ok(d(s.em.hands.right,s.cone.position)<1e-8,'Em steadies cone before Kit releases');
 if(f>=858)assert.equal(s.snow.owner,'cave');
 if(f<960)assert.ok(d(s.kit.hands.right,s.snow.position)>.15&&d(s.kit.hands.left,s.snow.position)>.15,'Kit does not take snow');
 if(prev)for(const name of ['snow','towel','cone'])maximum=Math.max(maximum,d(prev[name].position,s[name].position));
 prev=s;
}
assert.ok(maximum<.18,'prop continuity at all events');
assert.equal(evaluate(539).snow.owner,'tray');assert.equal(evaluate(735).snow.owner,'Em.right');
assert.equal(evaluate(1264).cone.owner,'Kit.left');assert.equal(evaluate(1265).cone.owner,'Em.right');
assert.equal(evaluate(1349).cone.owner,'Em.right','no unrequested extra slide');
for(let f=TOTAL_FRAMES-1;f>=0;f--)assert.equal(JSON.stringify(evaluate(f)),states[f]);
assert.throws(()=>evaluate(NaN));assert.throws(()=>evaluate(Infinity));
assert.equal(TRIALS.full.total_frames,45*30);
console.log(JSON.stringify({status:'PASS',frames:TOTAL_FRAMES,max_prop_step:maximum,scope:'analytic state continuity; mesh and AV not verified'}));
