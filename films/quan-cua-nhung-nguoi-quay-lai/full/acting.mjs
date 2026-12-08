// Continuous natural acting library for Quán của những người quay lại (C01–C08).
// Zero modulo-wrap snaps, relaxed IK elbows, barista pour/espresso/cupping & walking travel beats.
import {mix, world} from '../../../runtime/animation/math.mjs';

const wave = (t, period, phase = 0) => {
  const s = 0.5 - 0.5 * Math.cos((t / period) * Math.PI * 2 + phase);
  return s * s * (3 - 2 * s);
};

export const REST_LEFT = [-0.54, 1.12, 0.14];
export const REST_RIGHT = [0.54, 1.12, 0.14];

export function act(action, t, {pos, yaw, phaseOffset = 0} = {}) {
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
    case 'ledger': {
      const strokeX = 0.16 + Math.sin(tp * 4.4) * 0.05 + Math.cos(tp * 1.9) * 0.03;
      const strokeZ = 0.64 + Math.sin(tp * 2.8) * 0.04;
      left = [-0.34, 1.78 + breathe * 0.5, 0.58];
      right = [strokeX, 1.80 + Math.sin(tp * 5.2) * 0.015, strokeZ];
      headYaw = -0.04 + Math.sin(tp * 1.1) * 0.045;
      headTilt = -0.20;
      gaze = -0.14;
      smile = 0.34;
      concern = 0.12;
      break;
    }
    case 'pour-v60': {
      // Slow spiral pour over V60 dripper with gooseneck kettle
      const cx = 0.18 + Math.cos(tp * 2.4) * 0.07;
      const cz = 0.62 + Math.sin(tp * 2.4) * 0.06;
      left = [-0.40, 1.48 + breathe, 0.40];
      right = [cx, 1.88 + Math.sin(tp * 1.6) * 0.02, cz];
      headYaw = Math.sin(tp * 0.7) * 0.05;
      headTilt = -0.22;
      gaze = -0.12;
      smile = 0.42;
      concern = 0.06;
      break;
    }
    case 'espresso-pull':
    case 'inspect': {
      // Barista locking portafilter / adjusting grind / steaming milk smoothly
      const press = Math.pow(Math.max(0, Math.sin(tp * 2.4)), 4);
      left = [-0.42, 1.56 + breathe, 0.46];
      right = [0.24 + Math.sin(tp * 0.9) * 0.10, 1.80 - press * 0.07, 0.64];
      headYaw = 0.04 + Math.sin(tp * 0.6) * 0.05;
      headTilt = -0.14;
      gaze = 0.10;
      smile = 0.24;
      concern = 0.28;
      break;
    }
    case 'cupping-taste': {
      // Tasting coffee sample gently at roastery or bar
      const lift = wave(tp, 4.8, 0.6);
      left = [-0.46, 1.38 + breathe, 0.32];
      right = mix([0.36, 1.72, 0.52], [0.16, 2.26, 0.48], lift * 0.75);
      headYaw = Math.sin(tp * 0.5) * 0.06;
      headTilt = -0.08 + lift * 0.06;
      gaze = -0.10;
      smile = 0.22;
      concern = 0.24;
      break;
    }
    case 'explain': {
      right = mix(REST_RIGHT, [0.36, 1.80 + Math.sin(tp * 2.3) * 0.04, 0.54], g1 * 0.85);
      left = mix(REST_LEFT, [-0.46, 1.34 + Math.cos(tp * 1.9) * 0.03, 0.32], g2 * 0.45);
      headYaw = Math.sin(tp * 0.95) * 0.09;
      headTilt = 0.03 * Math.sin(tp * 1.6) * g1;
      gaze = 0.14 * Math.sin(tp * 0.72);
      smile = 0.40;
      concern = 0.16;
      break;
    }
    case 'listen': {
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
      left = [-0.50, 1.26 + breathe, 0.24];
      right = mix(REST_RIGHT, [0.34, 1.84 + Math.sin(tp * 2.0) * 0.03, 0.54], 0.35 + g1 * 0.55);
      headYaw = 0.07 + Math.sin(tp * 0.55) * 0.04;
      headTilt = 0.06;
      gaze = -0.28;
      smile = 0.10;
      concern = 0.56;
      break;
    }
    case 'reflect': {
      left = [-0.51, 1.20 + breathe, 0.22];
      right = mix(REST_RIGHT, [0.40, 1.60 + breathe, 0.40], g1 * 0.48);
      headYaw = Math.sin(tp * 0.36) * 0.14;
      headTilt = -0.06 + Math.sin(tp * 0.52) * 0.025;
      gaze = Math.sin(tp * 0.44) * 0.30;
      smile = 0.18;
      concern = 0.40;
      break;
    }
    case 'walk': {
      const swing = Math.sin(tp * 5.0);
      left = [-0.52, 1.18 + Math.abs(swing) * 0.04, 0.12 + swing * 0.26];
      right = [0.52, 1.18 + Math.abs(swing) * 0.04, 0.12 - swing * 0.26];
      stride = swing * 0.22;
      bobY = Math.abs(swing) * 0.045;
      headYaw = Math.sin(tp * 0.9) * 0.05;
      headTilt = -0.01;
      break;
    }
    case 'walk-carry': {
      // Carrying takeaway cup / tumbler calmly while walking
      const swing = Math.sin(tp * 4.4);
      left = [-0.52, 1.18 + Math.abs(swing) * 0.035, 0.12 + swing * 0.22];
      right = [0.36, 1.62 + Math.abs(swing) * 0.015, 0.44];
      stride = swing * 0.20;
      bobY = Math.abs(swing) * 0.04;
      headYaw = Math.sin(tp * 0.75) * 0.04;
      headTilt = -0.02;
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
