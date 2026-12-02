import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {evaluate,world} from './motion.mjs';
const tl=JSON.parse(fs.readFileSync(new URL('./timeline.json',import.meta.url))),A=tl.action_frames;
test('source action: An retains one laptop and Minh withdraws without taking the keyboard',()=>{
 const a=evaluate(A.hold_start,tl),b=evaluate(A.hold_end,tl),c=evaluate(A.withdraw_end,tl);
 assert.equal(a.laptopOwner,'an');assert.equal(b.laptopOwner,'an');assert.ok(b.laptop[2]<a.laptop[2]-.23);assert.ok(c.poses.minh.right[0]<-.2);
 for(let f=0;f<tl.total_frames;f++)assert.equal(evaluate(f,tl).laptopOwner,'an');
});
test('all authored hands are reachable; no hidden arm-clamp contact loss',()=>{
 for(let f=0;f<tl.total_frames;f++){const s=evaluate(f,tl);for(const id of ['minh','an'])for(const [h,sign] of [['left',-1],['right',1]]){const shoulder=world(s[id],s.poses[id].bodyYaw,[sign*.47,2.42,.035]);const d=Math.hypot(...s.poses[id][h].map((v,i)=>v-shoulder[i]));assert.ok(d<1.405,`${f} ${id} ${h} ${d}`);}}
});
test('cut boundaries continue one world action; reverse seek reproduces state',()=>{
 for(const shot of tl.shots.slice(1)){const a=evaluate(shot.start_frame-1,tl),b=evaluate(shot.start_frame,tl);for(const prop of ['minh','an','laptop'])assert.ok(Math.hypot(...a[prop].map((v,i)=>v-b[prop][i]))<.05);for(const id of ['minh','an'])for(const h of ['left','right'])assert.ok(Math.hypot(...a.poses[id][h].map((v,i)=>v-b.poses[id][h][i]))<.16);}
 const f=A.hold_start+9,a=evaluate(f,tl);evaluate(tl.total_frames-1,tl);assert.deepEqual(evaluate(f,tl),a);
});
test('An grip follows the moving laptop; ending keeps the ticket unfinished',()=>{
 for(let f=0;f<tl.total_frames;f++){const s=evaluate(f,tl);assert.deepEqual(s.poses.an.left,s.leftGrip);assert.equal(s.leftGrip[0],s.laptop[0]-.62);}
 assert.equal(evaluate(tl.total_frames-1,tl).screen,'open');assert.equal(evaluate(A.trace_start,tl).screen,'trace');assert.equal(evaluate(A.docs_start,tl).screen,'docs');
});
test('withdrawal settles visibly above the desk and left of An instead of disappearing below it',()=>{
 const s=evaluate(A.withdraw_end,tl);
 assert.ok(s.poses.minh.right[0]<-.70,'Minh hand must clear An left grip');
 assert.ok(s.poses.minh.right[1]>1.72,'Hand must stay above the authored 1.66 desk/laptop plane');
});
