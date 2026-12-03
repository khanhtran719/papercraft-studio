import assert from 'node:assert/strict';
import {selectEvents,renderSound} from './audio.mjs';
const events=[
 {id:'c1',t:1,kind:'clover-step'},
 {id:'t1',t:1.04,kind:'tortoise-step'},
 {id:'t2',t:1.6,kind:'tortoise-step'},
 {id:'t3',t:2.2,kind:'tortoise-step'},
 {id:'leaf',t:2.4,kind:'leaf-bite'},
 {id:'touch',t:3,kind:'foot-touch'}
];
const selected=selectEvents(events);
assert.deepEqual(selected.map(x=>x.id),['c1','t2','leaf','touch']);
for(const e of selected)assert.equal(e.t,events.find(x=>x.id===e.id).t);
assert.throws(()=>renderSound({seconds:NaN,events}),/duration/);
assert.throws(()=>renderSound({seconds:21,events}),/duration/);
assert.throws(()=>renderSound({seconds:4,events:[{id:'bad',t:4,kind:'leaf-bite'}]}),/event/);
assert.throws(()=>renderSound({seconds:4,events:[{id:'bad',t:1,kind:'unknown'}]}),/event/);
const a=renderSound({seconds:4,events}),b=renderSound({seconds:4,events});
assert.deepEqual(a.sfx,b.sfx);assert.deepEqual(a.ambience,b.ambience);
assert.equal(a.sfx.length,4*48000*2);
let peak=0;for(const x of a.sfx){assert.ok(Number.isFinite(x));peak=Math.max(peak,Math.abs(x));}
assert.ok(peak>0.005 && peak<10**(-18/20));
assert.equal(a.sfx[0],0);assert.equal(a.sfx.at(-1),0);
console.log('Sound contract PASS: contact subset, bounds, determinism, quiet PCM');
