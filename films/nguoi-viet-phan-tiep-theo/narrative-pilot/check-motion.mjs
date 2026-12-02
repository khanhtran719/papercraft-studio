// Film-specific semantic oracles, independent of shot-camera selection.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {evaluate} from './motion.mjs';
const tl=JSON.parse(fs.readFileSync(new URL('./timeline.json',import.meta.url))),A=tl.action_frames;
const length=v=>Math.hypot(...v),distance=(a,b)=>length(a.map((x,i)=>x-b[i]));
let prior=null,maxHandStep=0;
for(let f=0;f<tl.total_frames;f++){
 const s=evaluate(f,tl);
 assert.equal(s.laptopOwner,'an');
 assert.ok(s.laptop.every(Number.isFinite));
 assert.equal(s.laptop[0],.65);
 assert.ok(Math.abs(s.poses.an.left[0]-(s.laptop[0]-.62))<1e-10);
 assert.ok(Math.abs(s.poses.an.left[1]-(s.laptop[1]+.09))<1e-10);
 assert.ok(Math.abs(s.poses.an.left[2]-(s.laptop[2]-.20))<1e-10);
 if(prior){
  for(const id of ['an','minh']) for(const hand of ['left','right']){
   const d=distance(s.poses[id][hand],prior.poses[id][hand]);maxHandStep=Math.max(maxHandStep,d);
   assert.ok(d<.08,`hand teleport ${id}/${hand} at ${f}: ${d}`);
  }
  assert.ok(distance(s.laptop,prior.laptop)<.02,'laptop jumps');
 }
 const altered={...tl,shots:[{id:'continuous',start_frame:0,end_frame:tl.total_frames}]};
 const uncut=evaluate(f,altered);
 assert.deepEqual(s.poses,uncut.poses,'camera cut changed actor state');
 assert.deepEqual(s.laptop,uncut.laptop);
 if(f%37===0){evaluate(tl.total_frames-1,tl);assert.deepEqual(evaluate(f,tl),s);}
 prior=s;
}
assert.ok(Math.abs(evaluate(A.hold_end,tl).laptop[2]-.78)<1e-10);
const phases=[A.explain_start+35,A.explain_key+24,A.explain_reason+25,A.explain_settle+25].map(f=>evaluate(f,tl));
for(let i=1;i<phases.length;i++)assert.ok(distance(phases[i].poses.an.right,phases[i-1].poses.an.right)>.12,'explanation needs distinct purposeful gestures');
console.log(JSON.stringify({status:'PASS',frames:tl.total_frames,max_hand_step:maxHandStep,ownership:'An throughout',cut_state_independence:true,explanation_phases:phases.map(s=>s.performance.explanationPhase)}));
