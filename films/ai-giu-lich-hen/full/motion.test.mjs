import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {evaluate, CHAPTER_STAGING} from './motion.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CHAPTERS = Array.from({length: 12}, (_, i) => `c${String(i + 1).padStart(2, '0')}`);

function loadTimeline(cid) {
  const p = path.join(HERE, 'media', 'chapters_v7', cid, 'timeline.json');
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

test('all 12 chapters have measured v7 timelines, ~5-6s live cadence, and opening/reveal/outro structure', () => {
  assert.equal(Object.keys(CHAPTER_STAGING).length, 12);
  let totalCues = 0;
  for (const cid of CHAPTERS) {
    const tl = loadTimeline(cid);
    assert.equal(tl.chapter, cid);
    totalCues += tl.cues.length;
    const liveShots = tl.shots.filter(s => s.kind === 'live');
    assert.ok(liveShots.length >= 14, `${cid} should have >=14 live shots, got ${liveShots.length}`);
    const avgSec = liveShots.reduce((a, s) => a + (s.end_frame - s.start_frame) / 30, 0) / liveShots.length;
    assert.ok(avgSec >= 4.2 && avgSec <= 6.8, `${cid} avg live shot ${avgSec.toFixed(2)}s out of target range`);
    if (cid === 'c01') {
      assert.equal(tl.shots[0].kind, 'opening');
      assert.equal(tl.shots[1].kind, 'reveal');
    } else {
      assert.equal(tl.shots[0].kind, 'reveal');
    }
    assert.equal(tl.shots[tl.shots.length - 1].kind, 'outro');
  }
  assert.equal(totalCues, 485, 'all 485 verbatim LucyLab sentences must be preserved');
});

test('all 3 environments, 8 characters, 5 mouth shapes, blinks, and asymmetric brows are exercised across c01..c12', () => {
  const seenLocations = new Set();
  const seenChars = new Set();
  const seenMouths = new Set();
  let sawBlink = false;
  let sawAsymBrow = false;

  for (const cid of CHAPTERS) {
    const tl = loadTimeline(cid);
    for (const s of tl.shots) {
      for (let f = s.start_frame; f < s.end_frame; f += Math.max(1, Math.floor((s.end_frame - s.start_frame) / 6))) {
        const st = evaluate(f, tl);
        seenLocations.add(st.location);
        for (const [k, v] of Object.entries(st.visibleChars)) {
          if (!v) continue;
          seenChars.add(k);
          const ex = st.expressions[k];
          assert.ok(ex, `missing expression for ${k} in ${cid}`);
          seenMouths.add(ex.mouthShape);
          if (ex.blink > 0.2) sawBlink = true;
          if (Math.abs(ex.browLiftL - ex.browLiftR) > 0.015) sawAsymBrow = true;
        }
      }
    }
  }
  assert.deepEqual([...seenLocations].sort(), ['nha-chi-van', 'truong-nhac', 'xuong-dan-an-thu']);
  assert.deepEqual([...seenChars].sort(), ['an', 'chiMai', 'chiVan', 'coHoa', 'duy', 'ha', 'thu', 'xeOm']);
  for (const m of ['neutral', 'smile', 'talk', 'concern', 'pursed']) {
    assert.ok(seenMouths.has(m), `expected mouthShape '${m}' to appear`);
  }
  assert.ok(sawBlink, 'expected natural eyelid blink across chapters');
  assert.ok(sawAsymBrow, 'expected asymmetric brow acting');
});

test('no two consecutive live shots share the same angleKind, and all coordinates stay finite', () => {
  for (const cid of CHAPTERS) {
    const tl = loadTimeline(cid);
    let prevAngle = null;
    for (const s of tl.shots) {
      const mid = Math.floor((s.start_frame + s.end_frame) / 2);
      const st = evaluate(mid, tl);
      if (s.kind === 'live') {
        assert.notEqual(st.angleKind, prevAngle, `${cid} repeated angleKind ${st.angleKind} at ${s.id}`);
        prevAngle = st.angleKind;
      }
      for (const f of [s.start_frame, mid, s.end_frame - 1]) {
        const cur = evaluate(f, tl);
        for (const v of [...cur.camera.pos, ...cur.camera.target, cur.camera.fov]) {
          assert.ok(Number.isFinite(v), `non-finite camera at ${cid} ${s.id} f=${f}`);
        }
        for (const [name, vis] of Object.entries(cur.visibleChars)) {
          if (!vis) continue;
          const p = cur.poses[name];
          for (const v of [...p.pos, ...p.left, ...p.right, p.bodyYaw, p.headYaw, p.headTilt]) {
            assert.ok(Number.isFinite(v), `non-finite pose for ${name} at ${cid} ${s.id} f=${f}`);
          }
        }
      }
    }
  }
});

test('opening-3d, chapter-3d reveals, and c12 closing card activate cleanly', () => {
  const tl01 = loadTimeline('c01');
  assert.equal(evaluate(90, tl01).overlay.kind, 'opening-3d');
  assert.equal(evaluate(220, tl01).overlay.kind, 'chapter-3d');
  assert.equal(evaluate(220, tl01).overlay.layout, 'lower-left');
  assert.equal(evaluate(400, tl01).overlay.kind, 'none');

  const tl02 = loadTimeline('c02');
  assert.equal(evaluate(60, tl02).overlay.kind, 'chapter-3d');
  assert.equal(evaluate(60, tl02).overlay.layout, 'center');
  assert.equal(evaluate(60, tl02).overlay.number, 2);

  const tl12 = loadTimeline('c12');
  const outroMid = tl12.total_frames - 70;
  const endOv = evaluate(outroMid, tl12).overlay;
  assert.equal(endOv.kind, 'chapter-3d');
  assert.equal(endOv.eyebrow, 'H Ế T');
});
