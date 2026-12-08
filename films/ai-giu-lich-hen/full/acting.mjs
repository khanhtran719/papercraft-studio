// Reusable acting library for Ai giữ lịch hẹn (10 natural character performances).
// Natural relaxed arms (no stiff V-elbow), motivated head/eye/hand beats, absolute time.
import {ease, mix, lerp, world} from '../../../runtime/animation/math.mjs';

export const beat = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d));

// Natural relaxed arm positions in character-local space (d ≈ 1.33 vs maxReach 1.37 -> gentle natural bend, not stiff V!)
export const REST_LEFT = [-0.54, 1.12, 0.14];
export const REST_RIGHT = [0.54, 1.12, 0.14];

export function act(action, t, {pos, yaw, phaseOffset = 0} = {}) {
  const rel = v => world(pos, yaw, v, true);
  const tc = ((t + phaseOffset) % 6 + 6) % 6;
  const g1 = beat(tc, 0.35, 1.15, 3.6, 4.7);
  const g2 = beat(tc, 1.8, 2.5, 4.5, 5.4);
  const breathe = Math.sin(t * 1.4 + phaseOffset) * 0.025;

  let left = [REST_LEFT[0], REST_LEFT[1] + breathe, REST_LEFT[2]];
  let right = [REST_RIGHT[0], REST_RIGHT[1] + breathe, REST_RIGHT[2]];
  let headYaw = Math.sin(t * 0.45 + phaseOffset) * 0.06;
  let headTilt = -0.02 + Math.sin(t * 0.7) * 0.02;
  let gaze = 0;
  let smile = 0.35;
  let concern = 0.12;
  let stride = 0;

  switch (action) {
    case 'write': {
      // Leaning slightly over desk: left hand steadies schedule sheet, right hand writes fine strokes
      const strokeX = 0.18 + Math.sin(t * 5.8) * 0.06 + Math.cos(t * 2.3) * 0.04;
      const strokeZ = 0.72 + Math.sin(t * 3.4) * 0.05;
      left = [-0.36, 1.98, 0.66];
      right = [strokeX, 2.02, strokeZ];
      headYaw = -0.05 + Math.sin(t * 1.6) * 0.04;
      headTilt = -0.22;
      gaze = -0.15;
      smile = 0.42;
      concern = 0.08;
      break;
    }
    case 'explain': {
      // Natural speaking gesture strictly in front of torso (never swings behind back!)
      right = mix(REST_RIGHT, [0.44, 2.02 + Math.sin(t * 2.8) * 0.05, 0.56], g1);
      left = mix(REST_LEFT, [-0.36, 1.88 + Math.cos(t * 2.4) * 0.04, 0.48], g2 * 0.65);
      headYaw = Math.sin(t * 1.2) * 0.10;
      headTilt = 0.03 * Math.sin(t * 2.0) * g1;
      gaze = 0.16 * Math.sin(t * 0.8);
      smile = 0.42;
      concern = 0.16;
      break;
    }
    case 'listen': {
      // Attentive listening: quiet arms, deliberate nods, focused gaze
      left = [-0.46, 1.48, 0.34];
      right = [0.46, 1.44, 0.30];
      headYaw = -0.06;
      headTilt = -0.03 + 0.08 * beat(tc, 1.2, 1.55, 1.85, 2.3) + 0.06 * beat(tc, 3.8, 4.15, 4.4, 4.8);
      gaze = -0.22;
      smile = 0.25;
      concern = 0.28;
      break;
    }
    case 'wait-printer': {
      // Standing calmly by printer, one hand resting near printer edge, subtle impatience/care
      left = [-0.48, 1.34 + breathe, 0.28];
      right = [0.52, 1.88 + Math.sin(t * 2.2) * 0.025, 0.44];
      headYaw = 0.10;
      headTilt = -0.02;
      gaze = -0.35;
      smile = 0.15;
      concern = 0.35;
      break;
    }
    case 'question': {
      // Pointed polite question ("Anh ấy nhận rồi à?"): raised brow, hand gesture slight
      left = mix(REST_LEFT, [-0.42, 1.82, 0.48], 0.7);
      right = mix(REST_RIGHT, [0.44, 1.90, 0.54], g1 * 0.8 + 0.2);
      headYaw = 0.08;
      headTilt = 0.07;
      gaze = -0.4;
      smile = 0.08;
      concern = 0.62;
      break;
    }
    case 'hold-sheet': {
      // Both hands cleanly gripping left & right edges of A4 sheet at chest-lower level (never blocking face!)
      const settle = Math.sin(t * 1.1) * 0.015;
      left = [-0.28, 1.88 + settle, 0.62];
      right = [0.28, 1.88 + settle, 0.62];
      headYaw = 0.06;
      headTilt = -0.06;
      gaze = -0.25;
      smile = 0.06;
      concern = 0.68;
      break;
    }
    case 'reflect': {
      // Thoughtful pause: looking away then returning, hands calm above desk edge
      left = [-0.42, 1.72, 0.36];
      right = mix(REST_RIGHT, [0.32, 2.14, 0.42], g1 * 0.55);
      headYaw = lerp(-0.18, 0.12, ease(tc, 0.5, 4.5));
      headTilt = -0.08;
      gaze = Math.sin(t * 0.5) * 0.35;
      smile = 0.12;
      concern = 0.48;
      break;
    }
    case 'phone-photo': {
      // Holding phone clearly out over desk at chest-high angle, angled down at schedule (clear silhouette, never blocks face!)
      left = [0.02, 2.34, 0.78];
      right = [0.30, 2.34, 0.78];
      headYaw = 0.04;
      headTilt = -0.18;
      gaze = 0.05;
      smile = 0.22;
      concern = 0.30;
      break;
    }
    case 'play-piano': {
      // Seated/leaning at upright piano: both hands play alternating phrases across keys
      left = [-0.34 + Math.sin(t * 2.4) * 0.14, 1.88 + Math.abs(Math.sin(t * 6.0)) * 0.05, 0.68];
      right = [0.32 + Math.cos(t * 2.8) * 0.16, 1.88 + Math.abs(Math.cos(t * 6.5)) * 0.05, 0.68];
      headYaw = Math.sin(t * 1.1) * 0.10;
      headTilt = -0.14 + Math.sin(t * 2.2) * 0.04;
      gaze = 0;
      smile = 0.55;
      concern = 0.05;
      break;
    }
    case 'inspect-piano': {
      // Testing a single heavy key repeatedly then checking adjacent keys
      const press = Math.pow(Math.max(0, Math.sin(t * 3.8)), 4);
      left = [-0.48, 1.78, 0.52];
      right = [0.22 + Math.sin(t * 0.8) * 0.12, 1.94 - press * 0.09, 0.72];
      headYaw = 0.04;
      headTilt = -0.18;
      gaze = 0.12;
      smile = 0.15;
      concern = 0.42;
      break;
    }
    case 'walk': {
      // Walking stride with opposite arm swing
      const swing = Math.sin(t * 5.8);
      left = [-0.52, 1.24 + Math.abs(swing) * 0.06, 0.14 + swing * 0.34];
      right = [0.52, 1.24 + Math.abs(swing) * 0.06, 0.14 - swing * 0.34];
      stride = swing * 0.24;
      headYaw = Math.sin(t * 1.2) * 0.06;
      headTilt = 0.0;
      break;
    }
    case 'xe-om-wait': {
      // Sitting on motorbike outside doorway, hands on knees/bars, glancing calmly along street
      left = [-0.44, 1.56, 0.36];
      right = [0.44, 1.56, 0.36];
      headYaw = Math.sin(t * 0.55) * 0.32;
      headTilt = -0.04 + Math.sin(t * 0.3) * 0.03;
      gaze = Math.sin(t * 0.55) * 0.45;
      smile = 0.20;
      concern = 0.15;
      break;
    }
    default:
      break;
  }

  return {
    bodyYaw: yaw,
    left: rel(left),
    right: rel(right),
    headYaw,
    headTilt,
    gaze,
    smile,
    concern,
    stride,
  };
}
