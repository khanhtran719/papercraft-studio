// Natural acting library for Bốn phòng, một căn nhà (C01–C07).
// Continuous harmonic motion (zero modulo-wrap snaps!), relaxed natural elbows (no stiff < > V-arms),
// motivated head/eye/hand beats, real walking & suitcase/laptop actions on absolute clock.
import {mix, world} from '../../../runtime/animation/math.mjs';

// Smooth continuous 0..1 wave (NEVER jumps like `% 6` modulo wrap!)
const wave = (t, period, phase = 0) => {
  const s = 0.5 - 0.5 * Math.cos((t / period) * Math.PI * 2 + phase);
  return s * s * (3 - 2 * s);
};

// Natural relaxed arm positions in character-local space (d ≈ 1.28 vs maxReach 1.37 -> soft relaxed bend!)
export const REST_LEFT = [-0.54, 1.12, 0.14];
export const REST_RIGHT = [0.54, 1.12, 0.14];

export function act(action, t, {pos, yaw, phaseOffset = 0} = {}) {
  const rel = v => world(pos, yaw, v, true);
  const tp = t + phaseOffset;
  const g1 = wave(tp, 5.4, 0.4);
  const g2 = wave(tp, 7.2, 1.9);
  const breathe = Math.sin(tp * 1.35) * 0.022;

  let left = [REST_LEFT[0], REST_LEFT[1] + breathe, REST_LEFT[2]];
  let right = [REST_RIGHT[0], REST_RIGHT[1] + breathe, REST_RIGHT[2]];
  let headYaw = Math.sin(tp * 0.42) * 0.06;
  let headTilt = -0.02 + Math.sin(tp * 0.65) * 0.02;
  let gaze = 0;
  let smile = 0.35;
  let concern = 0.12;
  let stride = 0;
  let bobY = 0;

  switch (action) {
    case 'write':
    case 'work-laptop': {
      // Leaning slightly over desk/ledger/laptop: gentle steady hand height matching desk surface
      const strokeX = 0.16 + Math.sin(tp * 4.4) * 0.05 + Math.cos(tp * 1.9) * 0.03;
      const strokeZ = 0.66 + Math.sin(tp * 2.8) * 0.04;
      left = [-0.34, 1.88 + breathe * 0.5, 0.62];
      right = [strokeX, 1.90 + Math.sin(tp * 5.2) * 0.015, strokeZ];
      headYaw = -0.04 + Math.sin(tp * 1.1) * 0.045;
      headTilt = -0.20;
      gaze = -0.14;
      smile = 0.36;
      concern = 0.10;
      break;
    }
    case 'explain': {
      // Asymmetric natural speaking gesture: right hand gestures gently forward, left stays relaxed lower!
      right = mix(REST_RIGHT, [0.36, 1.82 + Math.sin(tp * 2.3) * 0.04, 0.56], g1 * 0.85);
      left = mix(REST_LEFT, [-0.46, 1.36 + Math.cos(tp * 1.9) * 0.03, 0.34], g2 * 0.45);
      headYaw = Math.sin(tp * 0.95) * 0.09;
      headTilt = 0.03 * Math.sin(tp * 1.6) * g1;
      gaze = 0.14 * Math.sin(tp * 0.72);
      smile = 0.40;
      concern = 0.16;
      break;
    }
    case 'listen': {
      // Relaxed attentive listening: natural low-resting forearms (no wide < > elbows!), calm nods
      left = [-0.50, 1.22 + breathe, 0.22];
      right = [0.50, 1.24 + breathe, 0.24];
      headYaw = -0.05 + Math.sin(tp * 0.38) * 0.04;
      const nod = Math.pow(Math.max(0, Math.sin(tp * 1.15)), 6);
      headTilt = -0.03 + 0.08 * nod;
      gaze = -0.18;
      smile = 0.26;
      concern = 0.24;
      break;
    }
    case 'question': {
      // Polite questioning beat: right hand lifts gently in inquiry, left stays relaxed near side
      left = [-0.50, 1.26 + breathe, 0.24];
      right = mix(REST_RIGHT, [0.34, 1.86 + Math.sin(tp * 2.0) * 0.03, 0.54], 0.35 + g1 * 0.55);
      headYaw = 0.07 + Math.sin(tp * 0.55) * 0.04;
      headTilt = 0.06;
      gaze = -0.28;
      smile = 0.10;
      concern = 0.56;
      break;
    }
    case 'hold-sheet': {
      // Holding ledger/note comfortably at lower-chest height (never blocks face!)
      const settle = Math.sin(tp * 1.05) * 0.015;
      left = [-0.28, 1.78 + settle, 0.58];
      right = [0.28, 1.78 + settle, 0.58];
      headYaw = 0.04 + Math.sin(tp * 0.5) * 0.04;
      headTilt = -0.08;
      gaze = -0.22;
      smile = 0.08;
      concern = 0.60;
      break;
    }
    case 'reflect': {
      // Smooth thoughtful pause: continuous slow head drift (ZERO 6s wrap snap!) & relaxed arms
      left = [-0.51, 1.20 + breathe, 0.22];
      right = mix(REST_RIGHT, [0.40, 1.62 + breathe, 0.42], g1 * 0.48);
      headYaw = Math.sin(tp * 0.36) * 0.14;
      headTilt = -0.06 + Math.sin(tp * 0.52) * 0.025;
      gaze = Math.sin(tp * 0.44) * 0.30;
      smile = 0.16;
      concern = 0.42;
      break;
    }
    case 'inspect-piano': {
      // Checking room fixtures (water heater, faucet, outlet, damp wall)
      const press = Math.pow(Math.max(0, Math.sin(tp * 2.6)), 4);
      left = [-0.48, 1.38 + breathe, 0.34];
      right = [0.26 + Math.sin(tp * 0.85) * 0.10, 1.84 - press * 0.08, 0.66];
      headYaw = 0.04 + Math.sin(tp * 0.6) * 0.05;
      headTilt = -0.15;
      gaze = 0.10;
      smile = 0.14;
      concern = 0.44;
      break;
    }
    case 'walk': {
      // Natural walking stride with relaxed opposite arm swing + subtle vertical step bobbing
      const swing = Math.sin(tp * 5.0);
      left = [-0.52, 1.18 + Math.abs(swing) * 0.04, 0.12 + swing * 0.26];
      right = [0.52, 1.18 + Math.abs(swing) * 0.04, 0.12 - swing * 0.26];
      stride = swing * 0.22;
      bobY = Math.abs(swing) * 0.045;
      headYaw = Math.sin(tp * 0.9) * 0.05;
      headTilt = -0.01;
      break;
    }
    case 'walk-suitcase': {
      // Pulling/carrying suitcase calmly uphill: left arm swings softly, right hand stays steady holding bag handle!
      const swing = Math.sin(tp * 4.4);
      left = [-0.52, 1.18 + Math.abs(swing) * 0.035, 0.12 + swing * 0.22];
      right = [0.52, 1.10, 0.06 - swing * 0.04];
      stride = swing * 0.20;
      bobY = Math.abs(swing) * 0.04;
      headYaw = Math.sin(tp * 0.75) * 0.04;
      headTilt = -0.04;
      break;
    }
    default:
      break;
  }

  const shiftedPos = bobY ? [pos[0], pos[1] + bobY, pos[2]] : pos;
  const relBob = v => world(shiftedPos, yaw, v, true);
  return {
    pos: shiftedPos,
    bodyYaw: yaw,
    left: relBob(left),
    right: relBob(right),
    headYaw,
    headTilt,
    gaze,
    smile,
    concern,
    stride,
  };
}
