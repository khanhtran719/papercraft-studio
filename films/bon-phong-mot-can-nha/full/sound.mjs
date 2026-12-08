// Procedural 48kHz stereo 16-bit PCM stems (Da Lat warm felt piano + highland breeze / rain ambience + soft SFX).
import fs from 'node:fs';
import path from 'node:path';

const timelinePath = process.argv[2];
const outDir = process.argv[3];
const location = process.argv[4] || 'hien-vuon-ngo';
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
const fps = timeline.fps || 30;

function writeWav(filePath, left, right) {
  const buf = Buffer.alloc(44 + N * CH * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * CH * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(CH, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * CH * 2, 28); buf.writeUInt16LE(CH * 2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(N * CH * 2, 40);
  for (let i = 0; i < N; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
  }
  fs.writeFileSync(filePath, buf);
}

let seed = (20241501 + cid.charCodeAt(2) * 149) >>> 0;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
}

const mL = new Float32Array(N);
const mR = new Float32Array(N);

function addWarmNote(tStart, freq, dur, amp, pan = 0) {
  const s0 = Math.floor(tStart * SR);
  if (s0 >= N) return;
  const len = Math.min(N - s0, Math.floor(dur * SR));
  const gL = 0.5 * (1 - pan) + 0.5;
  const gR = 0.5 * (1 + pan) + 0.5;
  for (let k = 0; k < len; k++) {
    const t = k / SR;
    const env = Math.min(1, t / 0.04) * Math.exp(-t * 0.72);
    const val = (
      Math.sin(2 * Math.PI * freq * t)
      + 0.22 * Math.sin(4 * Math.PI * freq * t)
      + 0.05 * Math.sin(6 * Math.PI * freq * t)
    ) * env * amp;
    mL[s0 + k] += val * gL;
    mR[s0 + k] += val * gR;
  }
}

const openingShot = timeline.shots.find(s => s.kind === 'opening');
const revealShot = timeline.shots.find(s => s.kind === 'reveal');
const outroShot = timeline.shots.find(s => s.kind === 'outro');

// Warm Da Lat G-major / E-minor pentatonic acoustic motif
if (openingShot) {
  addWarmNote(0.6, 246.94, 4.6, 0.092, -0.15); // B3
  addWarmNote(1.8, 293.66, 4.4, 0.088, 0.05);  // D4
  addWarmNote(3.0, 392.00, 4.6, 0.090, 0.15);  // G4
  addWarmNote(4.2, 329.63, 4.8, 0.080, -0.05); // E4
}
if (revealShot) {
  const tr = revealShot.start_frame / fps + 0.35;
  const base = location === 'phong-sat-vuon-am' ? 220.0 : 246.94;
  addWarmNote(tr, base, 3.8, 0.070, -0.1);
  addWarmNote(tr + 0.9, base * 1.5, 3.6, 0.060, 0.12);
}

const scale = location === 'phong-sat-vuon-am'
  ? [220.0, 246.94, 293.66, 329.63, 261.63, 196.0]
  : [246.94, 293.66, 329.63, 392.0, 440.0, 293.66];

let tNote = revealShot ? (revealShot.end_frame / fps + 1.2) : 2.0;
let idx = 0;
const endLimit = outroShot ? (outroShot.start_frame / fps + 0.5) : (durSec - 2.0);
while (tNote < endLimit) {
  addWarmNote(tNote, scale[idx % scale.length], 4.4, 0.058, idx % 2 === 0 ? -0.12 : 0.12);
  tNote += 4.5 + (idx % 3) * 1.3;
  idx++;
}

if (outroShot) {
  const to = outroShot.start_frame / fps + 0.2;
  addWarmNote(to, 246.94, Math.min(4.0, durSec - to), 0.068, 0);
  if (cid === 'c07') {
    addWarmNote(to + 1.0, 293.66, 3.4, 0.062, 0.1);
    addWarmNote(to + 2.0, 392.00, 2.6, 0.058, -0.1);
  }
}

// Highland pine breeze ambience (or soft steady Da Lat rain in C05!)
const aL = new Float32Array(N);
const aR = new Float32Array(N);
let lpL = 0, lpR = 0;
const isRain = location === 'phong-sat-vuon-am';
const alpha = isRain ? 0.032 : 0.015;
const ambGain = isRain ? 0.082 : 0.058;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  lpL = lpL * (1 - alpha) + rand() * alpha;
  lpR = lpR * (1 - alpha) + rand() * alpha;
  const breeze = 0.85 + 0.15 * Math.sin(2 * Math.PI * 0.12 * t);
  const fade = Math.min(1, t / 0.8) * Math.min(1, (N - i) / (SR * 0.8));
  aL[i] = lpL * ambGain * breeze * fade;
  aR[i] = lpR * ambGain * breeze * fade;
}

// Subtle motivated SFX (soft paper/cup/footstep rustle on alternating live cuts)
const sL = new Float32Array(N);
const sR = new Float32Array(N);
const liveShots = timeline.shots.filter(s => s.kind === 'live');
for (let si = 0; si < liveShots.length; si += 2) {
  const shot = liveShots[si];
  const tShot = (shot.start_frame + 14) / fps;
  const s0 = Math.min(N - 1, Math.floor(tShot * SR));
  const len = Math.min(N - s0, Math.floor(0.11 * SR));
  let lp = 0;
  for (let k = 0; k < len; k++) {
    const env = Math.sin(Math.PI * (k / Math.max(1, len)));
    lp = lp * 0.82 + rand() * 0.18;
    sL[s0 + k] += lp * env * 0.034;
    sR[s0 + k] += lp * env * 0.034;
  }
}

fs.mkdirSync(outDir, {recursive: true});
writeWav(path.join(outDir, 'music.wav'), mL, mR);
writeWav(path.join(outDir, 'ambience.wav'), aL, aR);
writeWav(path.join(outDir, 'sfx.wav'), sL, sR);
console.log(JSON.stringify({status: 'OK', chapter: cid, samples: N, sample_rate: SR}));
