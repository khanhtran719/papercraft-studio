// Procedural 48kHz stereo 16-bit PCM stems (music, ambience, sfx) per chapter (v7) for Ai giữ lịch hẹn.
// Adds opening piano motif (c01), chapter-reveal felt chord, location-aware felt piano voicings, and gentle fade-in/out.
import fs from 'node:fs';
import path from 'node:path';

const timelinePath = process.argv[2];
const outDir = process.argv[3];
const location = process.argv[4] || 'xuong-dan-an-thu';
if (!timelinePath || !outDir) {
  console.error('Usage: node sound.mjs <timeline.json> <outDir> [location]');
  process.exit(2);
}

const timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf8'));
const SR = timeline.sample_rate || 48000;
const CH = 2;
const N = timeline.total_samples;
const durSec = N / SR;
const cid = timeline.chapter || 'c01';

function writeWav(filePath, left, right) {
  const buf = Buffer.alloc(44 + N * CH * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + N * CH * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(CH, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * CH * 2, 28);
  buf.writeUInt16LE(CH * 2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(N * CH * 2, 40);
  for (let i = 0; i < N; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
  }
  fs.writeFileSync(filePath, buf);
}

let seed = (20240607 + cid.charCodeAt(2) * 131 + cid.charCodeAt(1) * 37) >>> 0;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
}

const mL = new Float32Array(N);
const mR = new Float32Array(N);

function addFeltNote(tStart, freq, dur, amp, pan = 0) {
  const s0 = Math.floor(tStart * SR);
  if (s0 >= N) return;
  const len = Math.min(N - s0, Math.floor(dur * SR));
  const gL = 0.5 * (1 - pan) + 0.5;
  const gR = 0.5 * (1 + pan) + 0.5;
  for (let k = 0; k < len; k++) {
    const t = k / SR;
    const env = Math.min(1, t / 0.035) * Math.exp(-t * 0.78);
    const val = (
      Math.sin(2 * Math.PI * freq * t)
      + 0.24 * Math.sin(4 * Math.PI * freq * t)
      + 0.06 * Math.sin(6 * Math.PI * freq * t)
    ) * env * amp;
    mL[s0 + k] += val * gL;
    mR[s0 + k] += val * gR;
  }
}

// Opening & chapter reveal chords
const openingShot = timeline.shots.find(s => s.kind === 'opening');
const revealShot = timeline.shots.find(s => s.kind === 'reveal');
const outroShot = timeline.shots.find(s => s.kind === 'outro');
const fps = timeline.fps || 30;

if (openingShot) {
  // Warm iconic 4-note upright piano motif over the 6s hammer dolly
  addFeltNote(0.65, 293.66, 4.5, 0.095, -0.15);
  addFeltNote(1.85, 349.23, 4.2, 0.088, 0.05);
  addFeltNote(3.05, 440.00, 4.4, 0.092, 0.15);
  addFeltNote(4.35, 392.00, 4.6, 0.082, -0.05);
}
if (revealShot) {
  const tr = revealShot.start_frame / fps + 0.35;
  const rootF = location === 'truong-nhac' ? 261.63 : location === 'nha-chi-van' ? 220.0 : 293.66;
  addFeltNote(tr, rootF, 3.8, 0.072, -0.1);
  addFeltNote(tr + 0.9, rootF * 1.5, 3.5, 0.062, 0.12);
}

// Sparse warm felt piano motif across the chapter duration
const scale = location === 'truong-nhac'
  ? [261.63, 293.66, 329.63, 392.0, 440.0, 523.25]
  : location === 'nha-chi-van'
    ? [220.0, 261.63, 293.66, 329.63, 392.0, 440.0]
    : [293.66, 349.23, 392.0, 440.0, 261.63, 220.0];

let tNote = revealShot ? (revealShot.end_frame / fps + 1.2) : 2.0;
let idx = 0;
const endMusicLimit = outroShot ? (outroShot.start_frame / fps + 0.5) : (durSec - 2.0);
while (tNote < endMusicLimit) {
  addFeltNote(tNote, scale[idx % scale.length], 4.2, 0.062, (idx % 2 === 0 ? -0.12 : 0.12));
  tNote += 4.3 + (idx % 3) * 1.35;
  idx++;
}

if (outroShot) {
  const to = outroShot.start_frame / fps + 0.2;
  const rootF = location === 'truong-nhac' ? 261.63 : location === 'nha-chi-van' ? 220.0 : 293.66;
  addFeltNote(to, rootF, Math.min(4.0, durSec - to), 0.068, 0);
  if (cid === 'c12') {
    addFeltNote(to + 1.0, 329.63, 3.4, 0.064, 0.1);
    addFeltNote(to + 2.0, 440.00, 2.5, 0.058, -0.1);
  }
}

// 2. Smooth location ambience (fades in cleanly after velvet black, fades out at end)
const aL = new Float32Array(N);
const aR = new Float32Array(N);
let lpL = 0, lpR = 0;
const ambGain = location === 'truong-nhac' ? 0.058 : location === 'nha-chi-van' ? 0.050 : 0.068;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  lpL = lpL * 0.985 + rand() * 0.015;
  lpR = lpR * 0.985 + rand() * 0.015;
  const hum = Math.sin(2 * Math.PI * 100 * t) * 0.0012;
  const fade = Math.min(1, t / 0.8) * Math.min(1, (N - i) / (SR * 0.8));
  aL[i] = (lpL * ambGain + hum) * fade;
  aR[i] = (lpR * ambGain + hum) * fade;
}

// 3. Subtle motivated SFX (soft paper / key click on selected live beats — never on opening/reveal/outro)
const sL = new Float32Array(N);
const sR = new Float32Array(N);
const liveShots = timeline.shots.filter(s => s.kind === 'live');
for (let si = 0; si < liveShots.length; si += 2) {
  const shot = liveShots[si];
  const tShot = (shot.start_frame + 14) / fps;
  const s0 = Math.min(N - 1, Math.floor(tShot * SR));
  const len = Math.min(N - s0, Math.floor(0.12 * SR));
  let lp = 0;
  for (let k = 0; k < len; k++) {
    const env = Math.sin(Math.PI * (k / Math.max(1, len)));
    lp = lp * 0.82 + rand() * 0.18;
    sL[s0 + k] += lp * env * 0.036;
    sR[s0 + k] += lp * env * 0.036;
  }
}

fs.mkdirSync(outDir, {recursive: true});
writeWav(path.join(outDir, 'music.wav'), mL, mR);
writeWav(path.join(outDir, 'ambience.wav'), aL, aR);
writeWav(path.join(outDir, 'sfx.wav'), sL, sR);
console.log(JSON.stringify({status: 'OK', chapter: cid, samples: N, sample_rate: SR}));
