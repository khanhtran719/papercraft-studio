import fs from 'node:fs';
import assert from 'node:assert/strict';
import {evaluate as original} from '../pilot/motion.mjs';
import {evaluate} from './motion.mjs';
const timeline = JSON.parse(fs.readFileSync(new URL('./timeline.json', import.meta.url)));
const rows = Array.from({length: timeline.total_frames}, (_, f) => evaluate(f, timeline));
const prefixEnd = timeline.shots.at(-1).start_frame;
let changes = 0;
for (let f = 0; f < timeline.total_frames; f++) {
  const before = original(f, timeline), after = rows[f];
  if (f < prefixEnd) assert.deepEqual(after, before, `unexpected prefix change ${f}`);
  assert.deepEqual(after.camera, before.camera);
  assert.deepEqual(after.owners, before.owners);
  if (JSON.stringify(before) !== JSON.stringify(after)) { changes++; assert.ok(f > 1705); }
  for (const c of after.contacts) {
    assert.deepEqual(after.characters[c.actor].worldHands[c.side], c.target);
  }
  if (f > 1695) {
    assert.ok(Math.abs(after.desk[2] - rows[f-1].desk[2]) < .02);
    for (const id of ['vy', 'quynh']) {
      const a = rows[f-1].characters[id].position, b = after.characters[id].position;
      assert.ok(Math.hypot(...b.map((v,i) => v-a[i])) < .02);
    }
  }
}
for (let f = timeline.total_frames-1; f >= 0; f--) assert.deepEqual(evaluate(f,timeline), rows[f]);
assert.ok(changes > 0);
assert.ok(rows.at(-1).desk[2] < rows[1695].desk[2], 'desk still moves inward');
console.log(JSON.stringify({status:'PASS', unchanged_prefix_frames:prefixEnd,
  changed_frames:changes, reverse_seek_frames:timeline.total_frames, camera_and_ownership:'unchanged'}));
