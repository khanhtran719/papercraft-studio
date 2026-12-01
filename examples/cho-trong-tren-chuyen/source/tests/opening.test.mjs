import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeTimeline} from '../src/opening-timeline.js';
const meta=JSON.parse(fs.readFileSync(new URL('../opening/timeline.json',import.meta.url)));
const film=makeTimeline(meta);
test('All narration is kept in order and shots cover its entire measured duration',()=>{
 const original=fs.readFileSync(new URL('../opening/narration.txt',import.meta.url),'utf8').trim().replace(/\s+/g,' ');
 assert.equal(meta.cues.map(c=>c.text).join(' '),original);assert.equal(film.shots[0].start,0);assert.equal(film.shots.at(-1).end,meta.duration);
 for(let i=1;i<15;i++){assert.equal(film.shots[i-1].end,film.shots[i].start);assert.ok(meta.cues[i].start>meta.cues[i-1].end)}
});
test('Worker leaves original machine and reaches sleeve station without a position jump',()=>{
 const a=film.at(0),b=film.at(meta.cues[8].start);assert.equal(a.workerStation,6);assert.equal(b.workerStation,7);assert.ok(Math.abs(b.workerX+1.8)<1e-10);
 const {stop,moveStart,moveEnd}=a;assert.equal(film.at(stop+.1).workerStation,null);assert.equal(film.at(moveStart+.2).workerPose,'stand');
 let previous=film.at(0);for(let frame=1;frame<meta.frames;frame++){const now=film.at(frame/30);assert.ok(Math.abs(now.workerX-previous.workerX)<.1);previous=now}
 assert.equal(film.at(moveEnd+4).needleOldPhase,film.at(moveEnd).needleOldPhase);assert.ok(film.at(moveEnd+4).needleNewPhase>0);
});
test('Out-of-order seeking preserves state; only authored cuts can jump the camera',()=>{
 const expected=film.at(31);film.at(58);film.at(2);assert.deepEqual(film.at(31),expected);assert.throws(()=>film.at(NaN));assert.deepEqual(film.at(-1),film.at(0));
 let prev=film.at(0);for(let f=1;f<meta.frames;f++){const now=film.at(f/30);if(now.shot===prev.shot)assert.ok(Math.hypot(...now.camera.position.map((v,i)=>v-prev.camera.position[i]))<.1);prev=now}
});
