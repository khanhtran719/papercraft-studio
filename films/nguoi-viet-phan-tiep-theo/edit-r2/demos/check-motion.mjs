import fs from 'node:fs';
import assert from 'node:assert/strict';
import {evaluate,mapCaptureFrame,titleAt} from '../motion.mjs';
import {evaluate as original} from '../../full-film/motion.mjs';
const legacy=JSON.parse(fs.readFileSync(new URL('../../full-film/timeline.json',import.meta.url)));
const edit=JSON.parse(fs.readFileSync(new URL('../edit-plan.json',import.meta.url)));
const scope=JSON.parse(fs.readFileSync(new URL('./capture-timeline.json',import.meta.url)));
for(let f=0;f<edit.total_frames;f++){
 const s=evaluate(f,legacy,edit);
 assert.ok([...s.camera.pos,...s.camera.target,s.camera.fov].every(Number.isFinite));
 if(f>=edit.opening_end_frame){const expected=original(f+178,legacy);delete s.referenceFrame;delete s.intro; s.frame=expected.frame;assert.deepEqual(s,expected);}
}
for(let f=0;f<scope.total_frames;f++){
 const g=mapCaptureFrame(f,scope);assert.equal(g,f<413?f:4547+f-413);
}
assert.throws(()=>mapCaptureFrame(-1,scope),RangeError);assert.throws(()=>mapCaptureFrame(scope.total_frames,scope),RangeError);
const before=evaluate(179,legacy,edit),after=evaluate(180,legacy,edit);
for(const side of ['left','right'])assert.ok(Math.hypot(...before.poses.minh[side].map((v,i)=>v-after.poses.minh[side][i]))<.001);
for(let f=1;f<283;f++){const a=evaluate(f-1,legacy,edit),b=evaluate(f,legacy,edit);assert.ok(Math.hypot(...a.camera.pos.map((v,i)=>v-b.camera.pos[i]))<.04);}
for(const ch of edit.chapters){assert.equal(titleAt(ch.start_frame,edit).opacity,0);assert.equal(titleAt(ch.start_frame+30,edit).opacity,1);assert.equal(titleAt(ch.start_frame+90,edit),null);}
console.log('PASS mapped frames, unchanged action, intro continuity, finite camera and title boundaries');
