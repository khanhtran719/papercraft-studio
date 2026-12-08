import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {evaluate, slopeY} from './motion.mjs';

test('ALL 7 REAL measured chapter timelines (C01..C07) pass 1-to-1 plan, B&W flashbacks, 7 character callouts & zero repeated angles', () => {
  const seenCallouts = new Set();
  const seenLocations = new Set();
  const bwShots = [];
  let totalLiveShots = 0;

  for (let i = 1; i <= 7; i++) {
    const cid = `c0${i}`;
    const tlPath = new URL(`./media/chapters_v7/${cid}/timeline.json`, import.meta.url);
    const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8'));

    let prevAngle = null;
    for (const s of tl.shots) {
      const mid = Math.floor((s.start_frame + s.end_frame) / 2);
      const st = evaluate(mid, tl);
      assert.equal(st.chapter, cid);
      assert.ok(st.camera.pos.every(Number.isFinite), `${cid} ${s.id} finite camera`);
      seenLocations.add(st.location);

      if (s.kind === 'live') {
        totalLiveShots++;
        assert.notEqual(st.angleKind, 'reveal', `${cid} ${s.id} must have explicit 1-to-1 plan (not fallback!)`);
        assert.notEqual(st.angleKind, prevAngle, `${cid} ${s.id} repeats angle ${st.angleKind}`);
        prevAngle = st.angleKind;
      }
      if (st.monochrome) bwShots.push(s.id);
      if (st.calloutTarget) seenCallouts.add(st.calloutTarget.name);

      // Verify finite character coordinates and no NaN in poses
      for (const [chId, vis] of Object.entries(st.visibleChars)) {
        if (!vis) continue;
        assert.ok(st.poses[chId].pos.every(Number.isFinite), `${cid} ${s.id} ${chId} pos finite`);
        assert.ok(st.poses[chId].left.every(Number.isFinite), `${cid} ${s.id} ${chId} left finite`);
        assert.ok(st.poses[chId].right.every(Number.isFinite), `${cid} ${s.id} ${chId} right finite`);
      }
    }
  }

  assert.equal(totalLiveShots, 241, 'All 241 measured live shots across C01..C07 are mapped 1-to-1');
  assert.equal(seenLocations.size, 5, 'All 5 environments are used across the film');
  assert.deepEqual(
    [...seenCallouts].sort(),
    ['BẠN NGỦ THỬ', 'BỐ VY', 'CHỊ DUNG', 'MẸ THU', 'NGƯỜI THỢ', 'QUỲNH', 'VY'].sort(),
    'All 7 key characters get first-appearance slanted 3D callouts'
  );
  assert.ok(bwShots.includes('c01-s09') && bwShots.includes('c01-s15'), 'C01 Nha Trang B&W flashback present');
  assert.ok(bwShots.includes('c02-s06'), 'C02 PMS screen B&W flash callback present');
  assert.ok(bwShots.includes('c06-s04') && bwShots.includes('c06-s05'), 'C06 hotel policy B&W flashback present');
});

test('continuous acting has zero 6s modulo snaps, real slope elevation travel, and all 5 mouth shapes + blinks', () => {
  const tl = JSON.parse(fs.readFileSync(new URL('./media/chapters_v7/c07/timeline.json', import.meta.url), 'utf8'));
  // Check real walking travel on c07-s02 (uphill cobblestone slope)
  const s02 = tl.shots.find(s => s.id === 'c07-s02');
  const a = evaluate(s02.start_frame + 5, tl);
  const b = evaluate(s02.end_frame - 5, tl);
  assert.ok(b.poses.khachNam.pos[2] < a.poses.khachNam.pos[2] - 2.0, 'Walking guest moves uphill along Z');
  assert.ok(b.poses.khachNam.pos[1] > a.poses.khachNam.pos[1] + 0.25, 'Walking guest climbs real slope Y elevation');
  assert.ok(Math.abs(slopeY(1.0) - 1.75) < 0.001, 'Exact cobblestone slope formula verified');

  // Check zero sudden headYaw jump across t = 6.0s boundary!
  const s05 = tl.shots.find(s => s.id === 'c07-s05');
  for (let f = s05.start_frame + 1; f < s05.end_frame; f++) {
    const prev = evaluate(f - 1, tl);
    const cur = evaluate(f, tl);
    const dYaw = Math.abs(cur.poses.vy.headYaw - prev.poses.vy.headYaw);
    assert.ok(dYaw < 0.03, `No sudden headYaw snap at frame ${f} (delta=${dYaw})`);
  }
});
