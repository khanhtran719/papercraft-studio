import fs from 'node:fs';
import assert from 'node:assert/strict';
import {evaluate} from './motion.mjs';
const tl=JSON.parse(fs.readFileSync(new URL('timeline.json',import.meta.url)));
const frame=(u,i=0)=>tl.cues.filter(c=>c.source_unit_ids[0]===`u${String(u).padStart(3,'0')}`)[i].start_frame;
const at=(u,i=0,delta=30)=>evaluate(frame(u,i)+delta,tl);
// Independent story landmarks, not a copy of the evaluator's branches.
assert(at(23).visible.includes('huong'),'Hương participates in reviewing the change');
assert(at(51).visible.includes('huong'),'the repaired change still goes through Hương');
assert.equal(at(62).environment,'office','after the meeting Minh returns to the change history');
assert(at(71).visible.includes('an')&&!at(71).visible.includes('huong'),'later mentoring shows An');
for(const [u,i] of [[69,2],[73,0],[86,0]]){
 const s=at(u,i);assert(s.phoneVisible,`message/calendar on phone at u${u}`);
 assert(Math.hypot(...s.poses.minh.right.map((v,n)=>v-[-.48,2.27,.58][n]))<.01,'phone held at reading height');
}
for(const u of [19,41,42,45]){
 const s=at(u);assert(!(s.visible.includes('thao')&&s.visible.includes('minh')),'remote work stays remote before the visit');
}
const visit=at(47);assert(visit.visible.includes('thao')&&visit.visible.includes('minh'),'first in-person visit');
const callA=evaluate(frame(29)-1,tl),callB=evaluate(frame(29),tl);
assert(callA.phoneVisible&&callB.phoneVisible,'the call survives the sequence boundary');
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
assert(dist(callA.poses.minh.right,callB.poses.minh.right)<.05,'no phone-hand jump at boundary');
for(let f=0;f<tl.total_frames;f++){
 const s=evaluate(f,tl);
 assert(s.shot&&s.sequence&&s.visible.length,'complete visual coverage');
 assert([...s.camera.pos,...s.camera.target,s.camera.fov].every(Number.isFinite),'finite camera');
 for(const id of s.visible)for(const side of ['left','right'])assert(s.poses[id][side].every(Number.isFinite),'finite hands');
 if(f%307===0){evaluate(tl.total_frames-1,tl);assert.deepEqual(evaluate(f,tl),s,'random seek has no history');}
}
assert.throws(()=>evaluate(NaN,tl),/finite/);
console.log('PASS motion: story landmarks, remote/in-person transitions, phone continuity, all 29122 frames, random seeks');
