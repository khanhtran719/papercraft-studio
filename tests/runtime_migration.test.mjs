import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
for(const slug of ['validation-retail','nguoi-viet-phan-tiep-theo']){
 test(slug+' every-frame exact state, camera, ownership and reverse seek',async()=>{
  const original=await import('../films/'+slug+'/pilot/motion.mjs');
  const migrated=await import('../films/'+slug+'/runtime-pilot/motion.mjs');
  const timeline=JSON.parse(fs.readFileSync(new URL('../films/'+slug+'/pilot/timeline.json',import.meta.url)));
  for(let f=0;f<timeline.total_frames;f++)assert.deepEqual(migrated.evaluate(f,timeline),original.evaluate(f,timeline),'frame '+f);
  for(const shot of timeline.shots.slice().reverse()){
   const f=shot.start_frame;
   migrated.evaluate(timeline.total_frames-1,timeline);
   assert.deepEqual(migrated.evaluate(f,timeline),original.evaluate(f,timeline));
  }
 });
}
