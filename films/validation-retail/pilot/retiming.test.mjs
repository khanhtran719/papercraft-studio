import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {evaluate,authoredFrame,deliveryFrame} from './motion.mjs';
const tl=JSON.parse(fs.readFileSync(new URL('./timeline.json',import.meta.url)));
const reference=JSON.parse(fs.readFileSync(new URL('./animation-clock.json',import.meta.url)));
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
test('measured cues preserve source order and clock anchors',()=>{
 assert.ok(tl.animation_clock,'measured clock is required');
 assert.deepEqual(tl.cues.map(c=>c.text),reference.cues.map(c=>c.text));
 let prior=0;for(const c of tl.cues){assert.ok(c.start_frame>=prior);assert.ok((c.end_frame-c.start_frame)*1600>=c.samples);prior=c.end_frame;}
 for(const [a,b] of tl.animation_clock){assert.ok(Math.abs(authoredFrame(b,tl)-a)<1e-7);assert.ok(Math.abs(deliveryFrame(a,tl)-b)<1e-7);}
 assert.equal(tl.shots.at(-1).end_frame,tl.total_frames);
});
test('all delivery frames retain contacts, reachable hands and continuous state',()=>{
 let prev,changes=0;
 for(let f=0;f<tl.total_frames;f++){
  const s=evaluate(f,tl);assert.ok(Number.isFinite(s.t));
  if(prev){assert.ok(s.t>prev.t);if(s.bagOwner!==prev.bagOwner)changes++;for(const id of ['an','customer','bag','detergent'])assert.ok(distance(s[id],prev[id])<.4,`${id} f${f}`);}
  if(s.bagOwner!=='counter')assert.deepEqual(s.bag,s.poses[s.bagOwner][s.bagOwner==='an'?'left':'right']);
  for(const id of ['an','customer','huyen','clerk'])for(const [hand,sign] of [['left',-1],['right',1]]){
   const a=s.poses[id].bodyYaw,p=s[id],shoulder=[p[0]+sign*.47*Math.cos(a)+.035*Math.sin(a),p[1]+2.42,p[2]-sign*.47*Math.sin(a)+.035*Math.cos(a)];
   assert.ok(distance(shoulder,s.poses[id][hand])<=1.40501,`${id} ${hand} f${f}`);
  }
  prev=s;
 }
 assert.equal(changes,2);
 const transfer=tl.action_frames.transfer;
 assert.equal(evaluate(transfer-1,tl).bagOwner,'an');assert.equal(evaluate(transfer,tl).bagOwner,'customer');
 const cut=tl.shots[3].start_frame;
 assert.equal(evaluate(cut-1,tl).bagOwner,'an');assert.equal(evaluate(cut,tl).bagOwner,'an');
 assert.ok(distance(evaluate(cut-1,tl).bag,evaluate(cut,tl).bag)<.04);
 for(const f of tl.review_frames){const expected=evaluate(f,tl);evaluate(tl.total_frames-1-f,tl);assert.deepEqual(evaluate(f,tl),expected);}
});
test('r4 facing and visible final concern survive narration retime',()=>{
 for(const ref of [891,1500,1937,2100]){
  const s=evaluate(deliveryFrame(ref,tl),tl),a=evaluate(ref,reference);
  for(const id of ['an','customer','huyen','clerk'])assert.ok(Math.abs(s.poses[id].bodyYaw-a.poses[id].bodyYaw)<1e-9);
 }
 assert.ok(evaluate(tl.total_frames-1,tl).poses.an.concern>.9);
});
