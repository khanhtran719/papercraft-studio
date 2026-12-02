import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {evaluate,ACTION} from './motion.mjs';
const tl=JSON.parse(fs.readFileSync(new URL('./animation-clock.json',import.meta.url)));
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
test('continuous 2356-frame world, no reset at camera cuts',()=>{
 assert.equal(tl.total_frames,2356);let last;
 for(let f=0;f<tl.total_frames;f++){
  const s=evaluate(f,tl);if(last)for(const key of ['an','customer','bag','detergent'])assert.ok(dist(s[key],last[key])<.22,`${key} discontinuity at ${f}`);
  for(const key of ['an','customer','bag','detergent'])assert.ok(s[key].every(Number.isFinite));
  last=s;
 }
 for(const shot of tl.shots.slice(1))assert.ok(dist(evaluate(shot.start_frame-1,tl).bag,evaluate(shot.start_frame,tl).bag)<.04);
});
test('bag single owner, contact points match the absolute action run',()=>{
 assert.equal(evaluate(848,tl).bagOwner,'counter');assert.equal(evaluate(849,tl).bagOwner,'an');assert.equal(evaluate(1070,tl).bagOwner,'an');assert.equal(evaluate(1071,tl).bagOwner,'customer');
 for(let f=849;f<1071;f++)assert.deepEqual(evaluate(f,tl).bag,evaluate(f,tl).poses.an.left);
 for(let f=1071;f<tl.total_frames;f++)assert.deepEqual(evaluate(f,tl).bag,evaluate(f,tl).poses.customer.right);
 assert.equal(evaluate(900,tl).shot,'r-open-s03');assert.equal(evaluate(901,tl).shot,'r-open-s04');
 for(let f=849;f<=1081;f++){const s=evaluate(f,tl);assert.ok(dist(s.bag,[s.an[0]-.47,2.42,s.an[2]+.035])<=1.405,`reach at ${f}`)}
});
test('reverse seek yields same poses and camera',()=>{const frames=[0,849,900,901,1071,1800,2355];const a=frames.map(f=>evaluate(f,tl));frames.slice().reverse().forEach(f=>evaluate(f,tl));assert.deepEqual(a,frames.map(f=>evaluate(f,tl)));});
test('cue text and order reproduce all four frozen source paragraphs',()=>{
 const s=JSON.parse(fs.readFileSync(new URL('../cinematic.json',import.meta.url)));
 const expected=s.cues.filter(c=>['cue-u004','cue-u005','cue-u006','cue-u007'].includes(c.id));
 for(const c of expected)assert.equal(tl.cues.filter(x=>c.source_unit_ids.includes(x.source_unit_id)).map(x=>x.text).join(' '),c.text);
 let end=0;for(const c of tl.cues){assert.ok(c.start_frame>=end);assert.ok(c.end_frame*1600>=c.start_frame*1600+c.samples);end=c.end_frame;}
 assert.ok(tl.total_frames>end);
});

test('final call has a settled questioning pose distinct from opening pride',()=>{
 const opening=evaluate(150,tl).poses.an,question=evaluate(2100,tl).poses.an;
 assert.ok(opening.smile>.8);assert.ok(question.smile<.2);assert.ok(question.concern>.8);
 assert.ok(dist(question.left,evaluate(1500,tl).poses.an.left)>.3,'free hand participates in the reaction');
 assert.ok(Math.abs(question.headTilt-opening.headTilt)>.08);
 for(const f of [1517,1518,1800,2100,2355])assert.equal(evaluate(f,tl).bagOwner,'customer');
});
