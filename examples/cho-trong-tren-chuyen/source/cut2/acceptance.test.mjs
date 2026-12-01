import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {makeRevision} from './timeline.js';import {performance,shoulderFor} from './motion.js';import {solveArm} from '../src/pose-math.js';
const meta=JSON.parse(fs.readFileSync(new URL('./timeline.json',import.meta.url))),source=JSON.parse(fs.readFileSync(new URL('../feature/source-chapters.json',import.meta.url))),film=makeRevision(meta);
test('The 18–23 minute cut preserves all original text and all ten chapters',()=>{
 assert.ok(meta.duration>=1080&&meta.duration<=1380);assert.equal(meta.paragraphs.length,206);assert.equal(meta.cues.length,516);
 for(const c of source)for(const [i,text]of c.paragraphs.entries())assert.equal(meta.cues.filter(q=>q.chapter===c.id&&q.paragraph===i+1).map(q=>q.text).join(' '),text.replace(/\s+/g,' '));
 assert.equal(meta.chapters.length,10);assert.ok(meta.chapters.slice(1).every(c=>c.titleDuration<=1));
 for(let i=0;i<meta.cues.length-1;i++){
  const q=meta.cues[i],n=meta.cues[i+1];assert.ok(n.start>=q.end);
  if(q.chapter===n.chapter)assert.ok(n.start-q.end>=q.pauseAfter-.0001);
  if(q.paragraph!==n.paragraph&&q.chapter===n.chapter)assert.ok(n.start-q.end>=.63);
 }
});
test('Frame coverage, staffing and QC authority remain exact',()=>{
 for(const list of [meta.segments,film.shots]){let next=0;for(const s of list){assert.equal(s.startFrame,next);next=s.endFrame??next+s.frames;}assert.equal(next,meta.frames)}
 const p=id=>film.storyboard.find(x=>x.id===id);
 assert.equal(p('03-07').employees,6);assert.equal(p('04-06').employees,7);assert.equal(p('07-15').qcAuthority,false);assert.equal(p('07-16').qcAuthority,true);
 assert.equal(p('10-24').layout,'vacant');assert.ok(film.keyframes.length<120);
});
test('Different compositions replace repeated pushes; camera cuts do not reset task time',()=>{
 assert.ok(new Set(film.shots.map(s=>s.view)).size>=7);assert.ok(new Set(film.shots.map(s=>s.move)).size>=4);
 let prev=film.at(0);for(let frame=1;frame<meta.frames;frame++){
  const now=film.at(frame/30);assert.ok(now.camera.position.every(Number.isFinite));
  if(now.id===prev.id)assert.ok(Math.hypot(...now.camera.position.map((v,i)=>v-prev.camera.position[i]))<.15);
  if(now.runStart===prev.runStart&&!now.title&&!prev.title)assert.ok(now.actionTime>prev.actionTime);
  prev=now;
 }
 for(let i=2;i<film.shots.length;i++){
  const a=film.shots[i-2],b=film.shots[i-1],c=film.shots[i];
  assert.ok(!(a.id.split('-').slice(0,3).join()===c.id.split('-').slice(0,3).join()&&a.view===b.view&&b.view===c.view&&!a.title),'three identical framings in one paragraph');
 }
 const a=film.at(870);film.at(4);film.at(1200);assert.deepEqual(film.at(870),a);assert.throws(()=>film.at(NaN));
});
test('Task-specific arm paths are finite, reachable and visibly move at fixed time',()=>{
 const actions=['sew','inspect','measure','present','write','phone','teach','listen','reflect','check-flow','explain','handoff','receive'];
 for(const action of actions){
  const samples=Array.from({length:181},(_,i)=>performance(action,i/30,0));
  for(const p of samples)for(const side of [-1,1]){
   const hand=side===1?p.right:p.left;assert.ok(hand.every(Number.isFinite));
   const r=solveArm(hand.map((v,i)=>v-shoulderFor(side)[i]),side);assert.equal(r.clamped,false,action);
  }
  if(action!=='listen')assert.ok(Math.max(...samples.map(p=>Math.hypot(...p.right.map((v,i)=>v-samples[0].right[i]))))>.06,action);
 }
 assert.deepEqual(performance('handoff',8),performance('handoff',9));
});

test('Shoulder pivots overlap the torso in raised-arm close-ups',()=>{for(const side of [-1,1]){const [x,y,z]=shoulderFor(side);assert.ok(Math.abs(x)<.54,'pivot inside torso silhouette');assert.ok(z<=.14,'pivot close to torso card');}});
