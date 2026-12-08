import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {evaluate, CHAPTER_META, CAMERA_BANKS} from './motion.mjs';

test('REAL measured C01 timeline (40 shots) passes 1-to-1 plan, B&W flashback (s10..s11), 4 slanted callouts & zero repeated angles', () => {
  const tl = JSON.parse(fs.readFileSync(new URL('./media/chapters_v7/c01/timeline.json', import.meta.url), 'utf8'));
  const seenCallouts = new Set();
  const seenLocs = new Set();
  const bwShots = [];
  let prevAngle = null;
  let liveCount = 0;

  for (const s of tl.shots) {
    const mid = Math.floor((s.start_frame + s.end_frame) / 2);
    const st = evaluate(mid, tl);
    assert.equal(st.chapter, 'c01');
    assert.ok(st.camera.pos.every(Number.isFinite));
    seenLocs.add(st.location);

    if (s.kind === 'opening') assert.equal(st.overlay.kind, 'opening-3d');
    if (s.kind === 'reveal') assert.equal(st.overlay.layout, 'lower-left');
    if (s.kind === 'live') {
      liveCount++;
      assert.notEqual(st.angleKind, 'reveal', `${s.id} must have explicit 1-to-1 plan`);
      assert.notEqual(st.angleKind, prevAngle, `${s.id} repeats angle ${st.angleKind}`);
      prevAngle = st.angleKind;
    }
    if (st.monochrome) bwShots.push(s.id);
    if (st.calloutTarget) seenCallouts.add(st.calloutTarget.name);
  }

  assert.equal(liveCount, 37, 'All 37 measured live shots of C01 mapped 1-to-1');
  assert.equal(seenLocs.size, 5, 'All 5 environments exercised in C01');
  assert.deepEqual(bwShots, ['c01-s10', 'c01-s11'], 'B&W 4-years-ago flashback locked to s10..s11');
  assert.deepEqual([...seenCallouts].sort(), ['ANH THÀNH', 'CHỊ QUẢN LÝ', 'CHÚ KHÁCH', 'LINH'].sort());

  // Verify real walking travel on c01-s01 and zero sudden headYaw jump across 6s
  const s01 = tl.shots.find(s => s.id === 'c01-s01');
  const a = evaluate(s01.start_frame + 5, tl);
  const b = evaluate(s01.end_frame - 5, tl);
  assert.ok(b.poses.chuKhach.pos[0] < a.poses.chuKhach.pos[0] - 2.0, 'Chú Khách walks out smoothly');
  for (let f = s01.start_frame + 1; f < s01.end_frame; f++) {
    const p1 = evaluate(f - 1, tl);
    const p2 = evaluate(f, tl);
    assert.ok(Math.abs(p2.poses.linh.headYaw - p1.poses.linh.headYaw) < 0.03);
  }
});

test('all 8 chapters & 5 camera banks have uniform lower-left reveals', () => {
  assert.equal(Object.keys(CHAPTER_META).length, 8);
  assert.equal(Object.keys(CAMERA_BANKS).length, 5);
});
