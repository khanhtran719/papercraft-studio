import fs from 'node:fs';import assert from 'node:assert/strict';
import {evaluate} from './motion.mjs';
const t=JSON.parse(fs.readFileSync(new URL('timeline.json',import.meta.url))),frames=t.total_frames;
// Explicit location/time ellipses, all exactly on edited boundaries. No within-shot exemptions.
const ellipses=new Map([[543,'morning to afternoon'],[806,'upstairs work to stair flight'],[1220,'afternoon to evening'],[1561,'discussion to corridor test']]);
const cuts=new Set(t.shots.map(s=>s.start_frame));for(const f of ellipses.keys())assert.ok(cuts.has(f));
const rows=Array.from({length:frames},(_,i)=>evaluate(i,t));
for(let i=0;i<frames;i++){const r=rows[i];assert.equal(r.frame,i);assert.ok(r.camera.pos.every(Number.isFinite));assert.ok(Object.values(r.owners).every(x=>typeof x==='string'));for(const a of Object.values(r.characters))assert.ok(a.position.every(Number.isFinite));}
for(let f=frames-1;f>=0;f--)assert.deepEqual(evaluate(f,t),rows[f]);
assert.equal(rows[0].owners.cup,'kitchen');assert.equal(rows[970].owners.cup,'thu');assert.equal(rows[1015].owners.cup,'kitchen');
assert.equal(rows[530].contacts.find(x=>x.label==='door-handle').actor,'quynh');
assert.ok(rows[1880].desk[2]<rows[1500].desk[2]);assert.deepEqual(rows[1880].wicker,[3.7,0,-1.5]);
let maxContinuousStep=0,jumps=[];
for(let f=1;f<frames;f++){
 for(const id of Object.keys(rows[f].characters)){const a=rows[f-1].characters[id].position,b=rows[f].characters[id].position,d=Math.hypot(...b.map((v,i)=>v-a[i]));if(!ellipses.has(f)){if(d>.30)jumps.push({frame:f,id,d});maxContinuousStep=Math.max(maxContinuousStep,d);}}
 for(const id of ['desk','wicker','solid','cup']){const a=rows[f-1][id],b=rows[f][id],d=Math.hypot(...b.map((v,i)=>v-a[i]));assert.ok(d<.14,`${id} teleports ${f}: ${d}`);}
}
assert.deepEqual(jumps,[],'unexpected positional discontinuities');
console.log(JSON.stringify({status:'PASS',frames,reverse_seek:'all frames',prop_ownership:true,continuity_exceptions:Object.fromEntries(ellipses),maxContinuousStep,limits:['No collision or aesthetic assertion; actual prop/foot geometry requires browser check.']}));
