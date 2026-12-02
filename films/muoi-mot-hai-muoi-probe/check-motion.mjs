import assert from 'node:assert/strict';
import fs from 'node:fs';
import {evaluate} from './motion.mjs';
const tl=JSON.parse(fs.readFileSync(new URL('./timeline.json',import.meta.url)));
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const state=f=>{const {camera,shot,...rest}=evaluate(f,tl);return rest;};
assert.equal(tl.total_frames,240);assert.equal(tl.fps,30);
assert.equal(evaluate(104,tl).shot,'p-s01');assert.equal(evaluate(105,tl).shot,'p-s02');
for(const f of [48,60,89,90]){
 const p=evaluate(f,tl);assert.equal(p.phase,'pause');
 assert.deepEqual(p.hands.left,[-1.12,1.79,.93]);assert.deepEqual(p.hands.right,[-.58,1.79,.93]);
}
assert.equal(evaluate(130,tl).phase,'settle');
assert.ok(dist(evaluate(0,tl).hands.left,evaluate(130,tl).hands.left)>.3);
assert.ok(evaluate(190,tl).pose.headYaw>evaluate(140,tl).pose.headYaw);
for(let f=0;f<240;f++){
 const p=evaluate(f,tl);assert.equal(p.laptopOwner,'minh');assert.equal(p.clock,'11:20');
 assert.deepEqual(p.minh,[-.85,0,0]);assert.deepEqual(p.laptop,[-.85,1.66,1.02]);
 assert.ok(p.camera.pos[0]<-.85);assert.ok(p.hands.left.every(Number.isFinite));
 if(f){const q=evaluate(f-1,tl);for(const side of ['left','right'])assert.ok(dist(p.hands[side],q.hands[side])<.04,'hand teleport at '+f);}
}
const cut=dist(evaluate(104,tl).hands.left,evaluate(105,tl).hands.left);assert.ok(cut>0&&cut<.04);
const expected=state(105);for(const f of [239,0,130,48,105])evaluate(f,tl);assert.deepEqual(state(105),expected);
assert.deepEqual(state(-1),state(0));assert.deepEqual(state(240),state(239));
for(const f of [NaN,Infinity,'0'])assert.throws(()=>evaluate(f,tl));
console.log('PASS motion: contact landmarks, 240 world frames, cut continuity, reverse seek, invalid inputs');
