import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeFeature,BOARDS} from '../src/feature-timeline.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../feature/'+n,import.meta.url)));
const meta=read('timeline.json'),source=read('source-chapters.json'),film=makeFeature(meta);
test('All ten chapters and every verbatim paragraph and cue are retained once',()=>{
 assert.equal(source.length,10);assert.equal(meta.paragraphs.length,206);assert.equal(meta.narrativeUnits,6327);
 for(const c of source){assert.equal(BOARDS[c.id].split(' ').length,c.paragraphs.length);for(const [i,p]of c.paragraphs.entries()){
  assert.equal(meta.paragraphs.find(x=>x.chapter===c.id&&x.paragraph===i+1).text,p);
  assert.equal(meta.cues.filter(x=>x.chapter===c.id&&x.paragraph===i+1).map(x=>x.text).join(' '),p.replace(/\s+/g,' '));
 }}
});
test('Frame-exact segments cover 64,119 frames; opening appears exactly once',()=>{
 let next=0;for(const s of meta.segments){assert.equal(s.startFrame,next);assert.ok(s.frames>0);next+=s.frames}assert.equal(next,64119);assert.equal(meta.segments.filter(s=>s.kind==='existing').length,1);
 let t=0;for(const s of film.shots){assert.ok(Math.abs(s.start-t)<1e-8);assert.ok(s.end>s.start);t=s.end}assert.ok(Math.abs(t-meta.duration)<1e-8);
});
test('Staffing, early anonymous coworkers, QC authority and final stopped machine follow the source',()=>{
 const p=id=>film.storyboard.find(p=>p.id===id);
 assert.equal(p('03-07').employees,6);assert.equal(p('04-05').employees,6);assert.equal(p('04-06').employees,7);assert.equal(p('10-24').employees,7);
 for(const p of film.storyboard.filter(p=>p.chapter===1&&p.paragraph<13))assert.ok(!['thu','hoa'].includes(p.partner));
 assert.equal(p('07-15').qcAuthority,false);assert.equal(p('07-16').qcAuthority,true);assert.equal(p('10-23').layout,'vacant');assert.equal(p('10-24').layout,'vacant');
});
test('Absolute-time seeking is repeatable and cameras move continuously inside every shot',()=>{
 const a=film.at(1700);film.at(2010);film.at(32);assert.deepEqual(film.at(1700),a);assert.throws(()=>film.at(NaN));
 let prev=film.at(0);for(let f=1;f<meta.frames;f++){const now=film.at(f/30);assert.ok(now.camera.position.every(Number.isFinite));if(now.id===prev.id)assert.ok(Math.hypot(...now.camera.position.map((v,i)=>v-prev.camera.position[i]))<.13);prev=now}
 assert.ok(film.keyframes.length<120);
});
