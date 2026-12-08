// Full 12-chapter v7 motion, acting, facial expression & camera choreography for "Ai giữ lịch hẹn".
// Features:
// - Live-3D cinematic Opening (16-hammer dolly in c01) & Chapter transitions (zero 2D slide boxes)
// - >45° diverse angle & scale shifts across 8+ distinct camera classes per environment (never repeating consecutively)
// - Zero-collision blocking across all 3 environments (xuong-dan-an-thu, truong-nhac, nha-chi-van)
// - Continuous chapter-absolute action clock + 12 natural actions (relaxed arms, no V-elbow)
// - Rich v7 facial expressions (staggered blinks, squints, 2-axis gaze, 5 paper mouths, asymmetric brows)
// - Hand-locked props (pen, printedSheet, phoneAn, phoneDuy) — zero floating props anywhere!
import {ease, lerp, mix, smooth, keyedPath as path, world} from '../../../runtime/animation/math.mjs';
import {cameraAt} from '../../../runtime/camera/shot.mjs';
import {act, beat, REST_LEFT, REST_RIGHT} from './acting.mjs';

const heading = (t, keys) => path(t, keys.map(([time, value]) => [time, [value]]))[0];
const local = (p, yaw, v) => world(p, yaw, v, true);

export function blendPose(a, b, u) {
  return {
    pos: a.pos && b.pos ? mix(a.pos, b.pos, u) : (b.pos || a.pos),
    bodyYaw: lerp(a.bodyYaw, b.bodyYaw, u),
    left: mix(a.left, b.left, u),
    right: mix(a.right, b.right, u),
    headYaw: lerp(a.headYaw, b.headYaw, u),
    headTilt: lerp(a.headTilt, b.headTilt, u),
    gaze: lerp(a.gaze, b.gaze, u),
    smile: lerp(a.smile, b.smile, u),
    concern: lerp(a.concern, b.concern, u),
    stride: lerp(a.stride, b.stride, u),
  };
}

const blinkWave = (t, period, phase) => {
  const cyc = ((t + phase) % period + period) % period;
  return beat(cyc, period - 0.18, period - 0.10, period - 0.08, period - 0.01);
};
const talkPulse = (t, active, offset = 0) => Boolean(active && Math.sin((t + offset) * 19.5) > 0.14);

export const CHAPTER_STAGING = {
  c01: {
    number: 1,
    title: 'Ô thứ năm',
    meta: 'Xưởng sửa đàn An & Thu · Cuối tháng 2/2024',
    location: 'xuong-dan-an-thu',
    showXeOm: true,
    samplePiano24m: false,
    showQuoteSheet: false,
    cast: {
      an: {pos: [-1.08, 0, -0.78], yaw: 0.18},
      thu: {pos: [2.52, 0, -0.05], yaw: -0.58},
      xeOm: {pos: [-0.25, 0, -9.55], yaw: 0.22},
    },
    moodArc: 'focused',
    actions: {an: ['write', 'explain', 'listen', 'reflect', 'phone-photo'], thu: ['wait-printer', 'question', 'hold-sheet'], xeOm: ['xe-om-wait']},
  },
  c02: {
    number: 2,
    title: 'Tên người đi cùng',
    meta: 'Trường nhạc · Sáng thứ năm',
    location: 'truong-nhac',
    showXeOm: false,
    samplePiano24m: false,
    showQuoteSheet: false,
    cast: {
      coHoa: {pos: [-2.85, 0, -1.15], yaw: 0.55},
      duy: {pos: [-0.55, 0, 0.85], yaw: -0.35},
      an: {pos: [1.85, 0, 0.65], yaw: -0.52},
      chiMai: {pos: [4.15, 0, -0.35], yaw: -0.95},
    },
    moodArc: 'hopeful',
    actions: {
      duy: ['listen', 'explain', 'inspect-piano', 'reflect'],
      an: ['explain', 'inspect-piano', 'listen'],
      chiMai: ['explain', 'listen', 'question'],
      coHoa: ['play-piano', 'listen', 'explain'],
    },
  },
  c03: {
    number: 3,
    title: 'Bốn cây đàn',
    meta: 'Trường nhạc · Phòng học lớn',
    location: 'truong-nhac',
    showXeOm: false,
    samplePiano24m: false,
    showQuoteSheet: false,
    cast: {
      coHoa: {pos: [-2.95, 0, -1.15], yaw: 0.48},
      duy: {pos: [-0.75, 0, 0.95], yaw: 0.25},
      an: {pos: [1.65, 0, 0.55], yaw: -0.45},
      chiMai: {pos: [4.25, 0, -0.45], yaw: -0.92},
    },
    moodArc: 'craft',
    actions: {
      an: ['inspect-piano', 'explain', 'listen', 'reflect'],
      duy: ['inspect-piano', 'listen', 'explain'],
      coHoa: ['listen', 'question', 'play-piano'],
      chiMai: ['listen', 'explain', 'question'],
    },
  },
  c04: {
    number: 4,
    title: 'Chỗ người ta ngồi',
    meta: 'Trường nhạc · Cuối buổi sáng',
    location: 'truong-nhac',
    showXeOm: false,
    samplePiano24m: false,
    showQuoteSheet: false,
    cast: {
      coHoa: {pos: [-4.75, 0, -0.15], yaw: 0.85},
      ha: {pos: [-2.45, 0, -1.15], yaw: 0.45},
      duy: {pos: [0.75, 0, 0.65], yaw: -0.68},
    },
    moodArc: 'warm',
    actions: {
      ha: ['play-piano', 'listen', 'play-piano', 'explain'],
      duy: ['listen', 'reflect', 'explain', 'inspect-piano'],
      coHoa: ['explain', 'listen', 'question'],
    },
  },
  c05: {
    number: 5,
    title: 'Nửa phần vốn',
    meta: 'Xưởng sửa đàn An & Thu · Tháng 3/2024',
    location: 'xuong-dan-an-thu',
    showXeOm: true,
    samplePiano24m: false,
    showQuoteSheet: true,
    cast: {
      an: {pos: [-1.12, 0, -0.78], yaw: 0.42},
      thu: {pos: [2.18, 0, -0.48], yaw: -0.58},
      xeOm: {pos: [-0.25, 0, -9.55], yaw: 0.22},
    },
    moodArc: 'tense',
    actions: {
      an: ['write', 'explain', 'reflect', 'listen'],
      thu: ['question', 'explain', 'listen', 'reflect'],
      xeOm: ['xe-om-wait'],
    },
  },
  c06: {
    number: 6,
    title: 'Người đã gọi người khác',
    meta: 'Xưởng sửa đàn An & Thu · Chiều muộn',
    location: 'xuong-dan-an-thu',
    showXeOm: false,
    samplePiano24m: false,
    showQuoteSheet: true,
    cast: {
      an: {pos: [-0.88, 0, -0.78], yaw: -0.22},
      duy: {pos: [-2.25, 0, 2.35], yaw: 0.72},
      thu: {pos: [2.38, 0, -0.15], yaw: -0.82},
    },
    moodArc: 'strained',
    actions: {
      duy: ['explain', 'question', 'reflect', 'listen'],
      an: ['listen', 'explain', 'reflect'],
      thu: ['question', 'listen', 'reflect'],
    },
  },
  c07: {
    number: 7,
    title: 'Bộ máy nằm lại',
    meta: 'Xưởng sửa đàn An & Thu · Tháng 4/2024',
    location: 'xuong-dan-an-thu',
    showXeOm: false,
    samplePiano24m: false,
    showQuoteSheet: false,
    cast: {
      an: {pos: [-2.95, 0, -0.35], yaw: 0.55},
      duy: {pos: [0.25, 0, -0.78], yaw: -0.25},
      thu: {pos: [2.45, 0, -0.15], yaw: -0.62},
    },
    moodArc: 'craft',
    actions: {
      an: ['inspect-piano', 'explain', 'reflect', 'listen'],
      duy: ['listen', 'explain', 'write', 'reflect'],
      thu: ['listen', 'question', 'explain'],
    },
  },
  c08: {
    number: 8,
    title: 'Đã nhận phần nào',
    meta: 'Trường nhạc · Tháng 5/2024',
    location: 'truong-nhac',
    showXeOm: false,
    samplePiano24m: false,
    showQuoteSheet: false,
    cast: {
      coHoa: {pos: [-4.45, 0, -0.45], yaw: 0.72},
      ha: {pos: [-2.55, 0, -1.15], yaw: 0.42},
      duy: {pos: [-0.15, 0, 0.95], yaw: -0.42},
      an: {pos: [2.55, 0, -0.25], yaw: -0.65},
    },
    moodArc: 'strained',
    actions: {
      duy: ['explain', 'reflect', 'listen', 'inspect-piano'],
      coHoa: ['explain', 'question', 'listen'],
      ha: ['play-piano', 'listen'],
      an: ['inspect-piano', 'listen', 'reflect'],
    },
  },
  c09: {
    number: 9,
    title: 'Sáu triệu còn trong tài khoản',
    meta: 'Xưởng sửa đàn An & Thu · Tháng 6/2024',
    location: 'xuong-dan-an-thu',
    showXeOm: false,
    samplePiano24m: true,
    showQuoteSheet: true,
    cast: {
      an: {pos: [-2.35, 0, 2.15], yaw: -0.82},
      thu: {pos: [2.15, 0, -0.45], yaw: -0.58},
    },
    moodArc: 'tense',
    actions: {
      an: ['inspect-piano', 'reflect', 'explain', 'listen'],
      thu: ['question', 'explain', 'reflect', 'listen'],
    },
  },
  c10: {
    number: 10,
    title: 'Báo giá mang tên Duy',
    meta: 'Nhà chị Vân · Tối tháng 6/2024',
    location: 'nha-chi-van',
    showXeOm: false,
    samplePiano24m: false,
    showQuoteSheet: false,
    cast: {
      chiVan: {pos: [-1.55, 0, -1.25], yaw: 0.58},
      duy: {pos: [1.85, 0, -1.85], yaw: -0.22},
    },
    moodArc: 'focused',
    actions: {
      duy: ['write', 'explain', 'reflect', 'listen'],
      chiVan: ['listen', 'question', 'explain'],
    },
  },
  c11: {
    number: 11,
    title: 'Người khách gọi tới xưởng',
    meta: 'Xưởng sửa đàn An & Thu · Ngày hôm sau',
    location: 'xuong-dan-an-thu',
    showXeOm: false,
    samplePiano24m: false,
    showQuoteSheet: true,
    cast: {
      an: {pos: [-1.08, 0, -0.78], yaw: 0.34},
      thu: {pos: [2.18, 0, -0.45], yaw: -0.58},
    },
    moodArc: 'reflective',
    actions: {
      an: ['listen', 'reflect', 'explain', 'write'],
      thu: ['question', 'listen', 'explain', 'reflect'],
    },
  },
  c12: {
    number: 12,
    title: 'Một lời hẹn mới',
    meta: 'Bàn làm việc của Duy · Cuối tháng 6/2024',
    location: 'nha-chi-van',
    showXeOm: false,
    samplePiano24m: false,
    showQuoteSheet: false,
    cast: {
      an: {pos: [-1.95, 0, -1.35], yaw: 0.52},
      duy: {pos: [1.95, 0, -1.85], yaw: -0.20},
    },
    moodArc: 'resolved',
    actions: {
      duy: ['write', 'reflect', 'explain', 'listen'],
      an: ['reflect', 'listen', 'explain'],
    },
  },
};

// =========================================================================
// 8+ DISTINCT CAMERA ANGLE CLASSES PER ENVIRONMENT (>45° ANGLE + SCALE SHIFTS)
// =========================================================================
const XUONG_CAMS = {
  opening: {from: [-5.8, 3.35, 1.35], to: [-3.9, 3.55, 2.35], targetFrom: [-5.2, 2.55, -1.2], targetTo: [-4.1, 2.45, -1.0], fov: 28},
  reveal: {from: [-4.2, 4.9, 6.2], to: [-3.4, 5.6, 8.8], targetFrom: [-2.2, 2.35, -0.6], targetTo: [-0.4, 2.25, -0.2], fov: 33},
  outro: {from: [4.35, 4.85, 3.75], to: [5.15, 5.35, 4.75], targetFrom: [-0.25, 2.25, 0.15], targetTo: [0.15, 2.20, 0.05], fov: 32},
  'wide-diag-left': {from: [-3.4, 5.6, 8.8], to: [-2.8, 5.3, 8.1], targetFrom: [-0.4, 2.25, -0.2], targetTo: [-0.3, 2.20, 0.0], fov: 33},
  'top-desk': {from: [-0.55, 5.05, 1.55], to: [-0.55, 4.70, 1.40], targetFrom: [-0.62, 2.02, 0.52], targetTo: [-0.52, 2.02, 0.52], fov: 26},
  'low-side-right': {from: [1.65, 3.15, 2.55], to: [1.45, 3.10, 2.35], targetFrom: [-1.15, 2.42, -0.55], targetTo: [-1.25, 2.30, 0.15], fov: 29},
  'reverse-oblique': {from: [-2.85, 4.35, 4.85], to: [-2.35, 4.30, 4.65], targetFrom: [2.25, 2.35, -0.35], targetTo: [2.55, 2.35, -0.30], fov: 32},
  'ots-right': {from: [3.35, 3.35, 1.15], to: [3.15, 3.32, 1.05], targetFrom: [-0.95, 2.60, -0.75], targetTo: [-0.95, 2.60, -0.75], fov: 27},
  'detail-printer': {from: [3.15, 3.25, 1.85], to: [3.45, 3.15, 1.55], targetFrom: [4.35, 2.35, -0.25], targetTo: [4.45, 2.35, -0.20], fov: 24},
  'detail-hammers': {from: [-3.1, 3.35, 1.25], to: [-3.4, 3.25, 1.05], targetFrom: [-5.1, 2.45, -1.15], targetTo: [-4.9, 2.45, -1.10], fov: 25},
  'detail-sample-piano': {from: [-2.1, 3.65, 6.2], to: [-2.5, 3.50, 5.7], targetFrom: [-4.6, 2.15, 3.1], targetTo: [-4.8, 2.15, 3.1], fov: 26},
  'ots-left': {from: [-1.85, 3.30, 0.55], to: [-1.65, 3.28, 0.48], targetFrom: [2.35, 2.62, -0.25], targetTo: [2.35, 2.62, -0.25], fov: 26},
  'gap-two-shot': {from: [1.15, 3.45, 4.25], to: [1.05, 3.45, 4.10], targetFrom: [1.35, 2.20, -0.05], targetTo: [1.35, 2.20, -0.05], fov: 30},
  'doorway-ext': {from: [-1.75, 3.95, 1.95], to: [-1.45, 3.88, 1.55], targetFrom: [0.35, 1.85, -9.40], targetTo: [0.35, 1.85, -9.40], fov: 34},
  'closeup-an': {from: [0.45, 3.42, 2.25], to: [0.22, 3.36, 1.98], targetFrom: [-1.08, 2.62, -0.72], targetTo: [-1.08, 2.58, -0.68], fov: 25},
  'closeup-an-c09': {from: [0.05, 3.45, 4.45], to: [-0.25, 3.38, 4.15], targetFrom: [-2.35, 2.58, 2.15], targetTo: [-2.35, 2.58, 2.15], fov: 25},
  'closeup-duy-c06': {from: [-0.15, 3.35, 4.55], to: [-0.35, 3.32, 4.30], targetFrom: [-2.25, 2.58, 2.35], targetTo: [-2.25, 2.58, 2.35], fov: 25},
  'table-low': {from: [-1.85, 2.48, 2.45], to: [-1.65, 2.52, 2.25], targetFrom: [-1.10, 2.12, 0.65], targetTo: [-1.25, 2.18, 0.72], fov: 25},
  'high-rev-right': {from: [4.35, 4.85, 3.75], to: [4.85, 5.15, 4.35], targetFrom: [-0.35, 2.25, 0.25], targetTo: [0.15, 2.22, 0.15], fov: 32},
};

const TRUONG_CAMS = {
  reveal: {from: [-4.4, 5.2, 8.8], to: [-3.4, 5.0, 8.0], targetFrom: [-0.6, 2.25, -1.6], targetTo: [0.2, 2.25, -1.0], fov: 33},
  outro: {from: [4.6, 4.9, 6.4], to: [5.3, 5.3, 7.2], targetFrom: [-0.6, 2.25, -1.4], targetTo: [-0.9, 2.20, -1.5], fov: 33},
  'wide-diag-left': {from: [-3.8, 5.4, 8.6], to: [-3.1, 5.1, 7.9], targetFrom: [0.2, 2.25, -1.2], targetTo: [0.3, 2.20, -1.0], fov: 33},
  // Clean left-side oblique on dan-truong-1 keys & sheet music (zero head blocking!)
  'keys-insert': {from: [-4.65, 3.25, -1.05], to: [-4.35, 3.15, -1.25], targetFrom: [-3.15, 1.98, -2.35], targetTo: [-3.05, 1.98, -2.30], fov: 26},
  'low-side-right': {from: [4.85, 3.45, 4.15], to: [4.45, 3.38, 3.85], targetFrom: [-1.15, 2.38, -0.55], targetTo: [-1.25, 2.38, -0.55], fov: 30},
  // Clean OTS past left edge of Duy onto An & Chi Mai without foreground head blockage
  'ots-left-to-right': {from: [-2.85, 3.65, 3.95], to: [-2.55, 3.58, 3.70], targetFrom: [2.15, 2.45, -0.10], targetTo: [2.25, 2.45, -0.10], fov: 30},
  'closeup-duy': {from: [1.55, 3.30, 4.35], to: [1.30, 3.26, 4.05], targetFrom: [-0.55, 2.48, 0.85], targetTo: [-0.55, 2.48, 0.85], fov: 27},
  'closeup-ha': {from: [-0.15, 3.25, 1.95], to: [-0.35, 3.20, 1.75], targetFrom: [-2.45, 2.35, -1.15], targetTo: [-2.45, 2.35, -1.15], fov: 26},
  'ots-right-to-left': {from: [4.25, 3.75, 3.75], to: [3.95, 3.68, 3.50], targetFrom: [-2.25, 2.38, -0.80], targetTo: [-2.25, 2.38, -0.80], fov: 30},
  // Clean close-up on dan-truong-2 keys & sheet music from open front-center-right (ZERO body occlusion!)
  'piano2-detail': {from: [3.55, 3.05, -0.35], to: [3.75, 2.98, -0.55], targetFrom: [3.45, 1.98, -2.15], targetTo: [3.50, 1.98, -2.15], fov: 26},
  'high-rev-right': {from: [4.85, 5.10, 6.20], to: [4.35, 4.90, 5.80], targetFrom: [-0.85, 2.25, -1.45], targetTo: [-0.65, 2.25, -1.40], fov: 33},
};

const NHA_CAMS = {
  reveal: {from: [-3.6, 5.1, 8.4], to: [-2.8, 4.9, 7.6], targetFrom: [-0.3, 2.25, -1.8], targetTo: [0.3, 2.25, -1.5], fov: 33},
  outro: {from: [3.8, 4.7, 5.6], to: [4.7, 5.2, 6.8], targetFrom: [0.4, 2.20, -1.5], targetTo: [0.0, 2.20, -1.7], fov: 33},
  'wide-diag-left': {from: [-3.2, 5.2, 8.2], to: [-2.6, 5.0, 7.6], targetFrom: [0.2, 2.25, -1.6], targetTo: [0.3, 2.20, -1.5], fov: 33},
  'top-notebook': {from: [2.45, 4.75, 0.72], to: [2.45, 4.45, 0.56], targetFrom: [2.48, 2.04, -0.72], targetTo: [2.52, 2.04, -0.72], fov: 26},
  'low-side-piano': {from: [-4.1, 3.18, 1.65], to: [-3.7, 3.12, 1.45], targetFrom: [1.2, 2.38, -1.55], targetTo: [1.3, 2.38, -1.55], fov: 29},
  'closeup-duy': {from: [-0.15, 3.38, 1.85], to: [0.10, 3.32, 1.60], targetFrom: [1.88, 2.52, -1.75], targetTo: [1.88, 2.52, -1.75], fov: 26},
  'ots-duy-to-guest': {from: [3.45, 3.38, 0.35], to: [3.20, 3.32, 0.25], targetFrom: [-1.75, 2.48, -1.35], targetTo: [-1.75, 2.48, -1.35], fov: 27},
  'piano-detail': {from: [-2.05, 3.22, -0.20], to: [-2.25, 3.12, -0.40], targetFrom: [-3.45, 2.05, -2.55], targetTo: [-3.45, 2.05, -2.55], fov: 25},
  'closeup-guest': {from: [0.85, 3.32, 2.05], to: [0.60, 3.26, 1.80], targetFrom: [-1.70, 2.48, -1.30], targetTo: [-1.70, 2.48, -1.30], fov: 27},
  'high-rev-right': {from: [4.50, 4.95, 5.60], to: [4.10, 4.75, 5.20], targetFrom: [-0.20, 2.25, -1.60], targetTo: [-0.10, 2.25, -1.55], fov: 33},
};

// Curated angle-class sequences per chapter — guarantees NO two consecutive shots share the same angleKind!
function getAngleSequence(cid) {
  if (cid === 'c01') {
    return [
      'wide-diag-left', 'top-desk', 'low-side-right', 'reverse-oblique', 'ots-right', 'detail-printer',
      'ots-left', 'gap-two-shot', 'doorway-ext', 'closeup-an', 'table-low', 'high-rev-right',
    ];
  }
  if (cid === 'c05') {
    return [
      'wide-diag-left', 'top-desk', 'ots-right', 'ots-left', 'doorway-ext', 'closeup-an',
      'reverse-oblique', 'table-low', 'low-side-right', 'high-rev-right',
    ];
  }
  if (cid === 'c06') {
    return [
      'wide-diag-left', 'closeup-duy-c06', 'ots-left', 'top-desk', 'low-side-right',
      'ots-right', 'reverse-oblique', 'closeup-an', 'high-rev-right',
    ];
  }
  if (cid === 'c07') {
    return [
      'wide-diag-left', 'detail-hammers', 'low-side-right', 'ots-right', 'top-desk',
      'ots-left', 'reverse-oblique', 'high-rev-right',
    ];
  }
  if (cid === 'c09') {
    return [
      'wide-diag-left', 'detail-sample-piano', 'closeup-an-c09', 'top-desk', 'ots-left',
      'reverse-oblique', 'table-low', 'high-rev-right',
    ];
  }
  if (cid === 'c11') {
    return [
      'wide-diag-left', 'top-desk', 'closeup-an', 'ots-left', 'low-side-right',
      'ots-right', 'table-low', 'reverse-oblique', 'high-rev-right',
    ];
  }
  if (cid === 'c04') {
    return [
      'wide-diag-left', 'keys-insert', 'closeup-ha', 'ots-right-to-left', 'low-side-right',
      'closeup-duy', 'ots-left-to-right', 'high-rev-right',
    ];
  }
  if (cid === 'c02' || cid === 'c03' || cid === 'c08') {
    return [
      'wide-diag-left', 'keys-insert', 'closeup-duy', 'ots-left-to-right', 'piano2-detail',
      'low-side-right', 'ots-right-to-left', 'high-rev-right',
    ];
  }
  // c10, c12 -> nha-chi-van
  return [
    'wide-diag-left', 'top-notebook', 'closeup-duy', 'ots-duy-to-guest', 'piano-detail',
    'low-side-piano', 'closeup-guest', 'high-rev-right',
  ];
}

function resolveCamera(cid, location, shot, liveIndex) {
  const bank = location === 'truong-nhac' ? TRUONG_CAMS : location === 'nha-chi-van' ? NHA_CAMS : XUONG_CAMS;
  if (shot.kind === 'opening') return {angleKind: 'opening', cam: XUONG_CAMS.opening};
  if (shot.kind === 'reveal') return {angleKind: 'reveal', cam: bank.reveal};
  if (shot.kind === 'outro') return {angleKind: 'outro', cam: bank.outro};
  const seq = getAngleSequence(cid);
  const angleKind = seq[liveIndex % seq.length];
  return {angleKind, cam: bank[angleKind] || bank['wide-diag-left']};
}

function buildGenericExpression(cid, id, tLive, action, isTalking, moodArc, idx) {
  const period = 3.7 + (id.charCodeAt(0) % 5) * 0.35;
  const phase = (id.length * 1.13 + idx * 0.47) % period;
  const blink = blinkWave(tLive, period, phase);

  let squint = 0.08;
  let gazeX = Math.sin(tLive * 0.45 + idx) * 0.32;
  let gazeY = 0;
  let mouthShape = 'neutral';
  let browTiltL = 0;
  let browTiltR = 0;
  let browLiftL = 0;
  let browLiftR = 0;

  if (action === 'write' || action === 'inspect-piano' || action === 'play-piano') {
    squint = 0.16;
    gazeY = -0.58;
    mouthShape = action === 'play-piano' ? 'smile' : 'neutral';
    browTiltL = -0.05;
    browTiltR = 0.05;
  } else if (action === 'question') {
    squint = 0.10;
    gazeY = 0.06;
    mouthShape = talkPulse(tLive, isTalking, idx) ? 'talk' : 'concern';
    browTiltL = 0.12;
    browTiltR = -0.16;
    browLiftL = 0.036;
    browLiftR = -0.005;
  } else if (action === 'reflect') {
    squint = 0.30;
    gazeY = -0.35;
    mouthShape = moodArc === 'resolved' || moodArc === 'warm' ? 'neutral' : 'pursed';
    browTiltL = -0.12;
    browTiltR = 0.12;
  } else if (action === 'explain') {
    squint = 0.06;
    mouthShape = talkPulse(tLive, isTalking, idx) ? 'talk' : (moodArc === 'tense' || moodArc === 'strained' ? 'concern' : 'smile');
    browLiftL = 0.020;
    browLiftR = 0.016;
  } else if (action === 'listen') {
    squint = moodArc === 'tense' ? 0.20 : 0.10;
    mouthShape = moodArc === 'tense' || moodArc === 'strained' ? 'concern' : 'neutral';
    browTiltL = moodArc === 'tense' ? -0.10 : -0.03;
    browTiltR = moodArc === 'tense' ? 0.10 : 0.03;
  } else if (action === 'xe-om-wait') {
    squint = 0.14;
    gazeX = Math.sin(tLive * 0.5) * 0.45;
    mouthShape = 'neutral';
  }

  return {blink, squint, gazeX, gazeY, mouthShape, browTiltL, browTiltR, browLiftL, browLiftR};
}

export function evaluate(frame, timeline) {
  const fps = timeline.fps || 30;
  let shotIdx = timeline.shots.findIndex(s => frame >= s.start_frame && frame < s.end_frame);
  if (shotIdx < 0) shotIdx = timeline.shots.length - 1;
  const shot = timeline.shots[shotIdx];
  const cid = timeline.chapter || shot.chapter || 'c01';
  const stage = CHAPTER_STAGING[cid] || CHAPTER_STAGING.c01;

  const shotDurFrames = Math.max(1, shot.end_frame - shot.start_frame);
  const shotDurSec = shotDurFrames / fps;
  const localSec = (frame - shot.start_frame) / fps;
  const u = smooth((frame - shot.start_frame) / shotDurFrames);

  const liveShots = timeline.shots.filter(s => s.kind === 'live' || (!s.kind && s.id.includes('-s')));
  const firstLive = liveShots[0] || timeline.shots[0];
  const lastLive = liveShots[liveShots.length - 1] || timeline.shots[timeline.shots.length - 1];
  const liveIndex = Math.max(0, liveShots.findIndex(s => s.id === shot.id));
  const tChapter = Math.max(0, frame / fps);
  const tLive = Math.max(0, (frame - firstLive.start_frame) / fps);
  const liveDurSec = Math.max(1, (lastLive.end_frame - firstLive.start_frame) / fps);
  const frac = Math.max(0, Math.min(1, tLive / liveDurSec));

  // --- LIVE-3D CINEMATIC OPENING & CHAPTER SUPERIMPOSITIONS (ZERO 2D SLIDE CARDS!) ---
  let overlay = {kind: 'none'};
  if (shot.kind === 'opening') {
    const darkAlpha = 1 - ease(localSec, 0.05, 1.45);
    const scrimAlpha = ease(localSec, 0.4, 1.8) * (1 - ease(localSec, shotDurSec - 1.2, shotDurSec));
    const textIn = ease(localSec, 0.9, 2.2);
    const textOut = 1 - ease(localSec, shotDurSec - 1.35, shotDurSec - 0.20);
    const textAlpha = textIn * textOut;
    overlay = {
      kind: 'opening-3d',
      darkAlpha: Math.round(darkAlpha * 1000) / 1000,
      scrimAlpha: Math.round(scrimAlpha * 1000) / 1000,
      textAlpha: Math.round(textAlpha * 1000) / 1000,
      driftY: Math.round((1 - textIn) * 18 * 10) / 10,
      lineU: Math.round(ease(localSec, 1.2, 2.4) * textOut * 1000) / 1000,
    };
  } else if (shot.kind === 'reveal') {
    const isCh01 = cid === 'c01';
    const layout = isCh01 ? 'lower-left' : 'center';
    const darkAlpha = isCh01 ? 0 : (1 - ease(localSec, 0.0, 0.65));
    const textIn = ease(localSec, isCh01 ? 0.25 : 0.35, isCh01 ? 1.25 : 1.35);
    const textOut = 1 - ease(localSec, shotDurSec - 1.20, shotDurSec - 0.15);
    const textAlpha = textIn * textOut;
    const scrimAlpha = ease(localSec, 0.10, 0.85) * (1 - ease(localSec, shotDurSec - 1.10, shotDurSec));
    overlay = {
      kind: 'chapter-3d',
      layout,
      number: stage.number,
      title: stage.title,
      meta: stage.meta,
      scrimAlpha: Math.round(scrimAlpha * 1000) / 1000,
      textAlpha: Math.round(textAlpha * 1000) / 1000,
      darkAlpha: Math.round(darkAlpha * 1000) / 1000,
      driftY: Math.round((1 - textIn) * 15 * 10) / 10,
      lineU: Math.round(ease(localSec, 0.40, 1.35) * textOut * 1000) / 1000,
    };
  } else if (shot.kind === 'outro') {
    if (cid === 'c12') {
      const scrimAlpha = ease(localSec, 0.0, 0.9);
      const textIn = ease(localSec, 0.45, 1.45);
      const textOut = 1 - ease(localSec, shotDurSec - 1.35, shotDurSec - 0.30);
      const textAlpha = textIn * textOut;
      const darkAlpha = ease(localSec, shotDurSec - 1.25, shotDurSec);
      overlay = {
        kind: 'chapter-3d',
        layout: 'center',
        eyebrow: 'H Ế T',
        number: 12,
        title: 'Ai giữ lịch hẹn',
        meta: 'Hai Ngã Rẽ · Hà Nội 2024',
        scrimAlpha: Math.round(scrimAlpha * 1000) / 1000,
        textAlpha: Math.round(textAlpha * 1000) / 1000,
        darkAlpha: Math.round(darkAlpha * 1000) / 1000,
        driftY: Math.round((1 - textIn) * 16 * 10) / 10,
        lineU: Math.round(ease(localSec, 0.65, 1.55) * textOut * 1000) / 1000,
      };
    } else {
      // Quiet velvety fade-to-dark into next chapter's live 3D reveal (zero duplicate titles!)
      const darkAlpha = ease(localSec, 0.45, shotDurSec);
      overlay = {
        kind: 'chapter-3d',
        layout: 'center',
        number: stage.number,
        title: '',
        meta: '',
        scrimAlpha: 0,
        textAlpha: 0,
        darkAlpha: Math.round(darkAlpha * 1000) / 1000,
        driftY: 0,
        lineU: 0,
      };
    }
  }

  // --- CAST POSES, EXPRESSIONS & HAND-LOCKED PROPS ---
  const visibleChars = {};
  const poses = {};
  const expressions = {};

  let duyWriteProgress = cid === 'c01' ? 0 : 1;
  let strikeProgress = cid === 'c01' ? 0 : 1;
  let penOwner = stage.location === 'xuong-dan-an-thu' ? 'desk' : (stage.location === 'nha-chi-van' ? 'duy' : 'none');
  let printerActive = false;
  let sheetEjectU = 0;
  let printedSheetOwner = 'none';
  let phoneAnOwner = stage.location === 'xuong-dan-an-thu' ? 'desk' : 'none';
  let phoneDuyOwner = stage.location === 'truong-nhac' ? 'duy-hidden' : (stage.location === 'nha-chi-van' ? 'desk' : 'none');
  let phoneFlash = 0;

  if (cid === 'c01') {
    // Full v7 Gold Standard choreography for Chapter 1 scaled smoothly across c01's live narration!
    for (const id of ['an', 'thu', 'duy', 'xeOm', 'chiMai', 'coHoa', 'ha', 'chiVan']) {
      visibleChars[id] = id === 'an' || id === 'thu' || id === 'xeOm';
    }
    const T = {
      writeEnd: liveDurSec * 0.14,
      strikeStart: liveDurSec * 0.17,
      strikeEnd: liveDurSec * 0.25,
      penDownT: liveDurSec * 0.28,
      deskBeatEnd: liveDurSec * 0.31,
      anNodEnd: liveDurSec * 0.44,
      printBeatEnd: liveDurSec * 0.54,
      dialogEnd: liveDurSec * 0.65,
      holdSheetEnd: liveDurSec * 0.74,
      streetEnd: liveDurSec * 0.82,
      phonePickupT: liveDurSec * 0.88,
      photoSnapT: liveDurSec * 0.94,
    };

    const anPos = path(tLive, [
      [0, [-1.08, 0, -0.78]],
      [T.deskBeatEnd, [-1.08, 0, -0.78]],
      [T.anNodEnd, [-0.94, 0, -0.78]],
      [T.holdSheetEnd, [-0.94, 0, -0.78]],
      [T.phonePickupT, [-1.08, 0, -0.76]],
      [liveDurSec + 10, [-1.08, 0, -0.76]],
    ]);
    const thuPos = path(tLive, [
      [0, [2.52, 0, -0.05]],
      [T.anNodEnd, [2.52, 0, -0.05]],
      [T.printBeatEnd - 1.5, [2.66, 0, -0.10]],
      [T.dialogEnd, [2.66, 0, -0.10]],
      [T.holdSheetEnd - 1.0, [2.42, 0, 0.05]],
      [liveDurSec + 10, [2.42, 0, 0.05]],
    ]);
    const xeOmPos = [-0.25, 0, -9.55];

    const anYaw = heading(tLive, [
      [0, 0.18],
      [T.deskBeatEnd - 0.5, 0.18],
      [T.deskBeatEnd + 0.9, 0.82],
      [T.holdSheetEnd, 0.82],
      [T.holdSheetEnd + 0.8, 2.74],
      [T.streetEnd + 0.4, 2.74],
      [T.streetEnd + 1.5, 0.20],
      [liveDurSec + 10, 0.20],
    ]);
    const thuYaw = heading(tLive, [
      [0, -0.58],
      [T.anNodEnd - 0.3, -0.58],
      [T.anNodEnd + 1.1, 0.48],
      [T.printBeatEnd - 0.4, 0.48],
      [T.printBeatEnd + 0.6, -0.68],
      [T.dialogEnd + 0.4, -0.68],
      [T.dialogEnd + 1.2, 0.35],
      [T.holdSheetEnd - 1.2, -0.62],
      [liveDurSec + 10, -0.62],
    ]);

    duyWriteProgress = ease(tLive, 0.8, T.writeEnd);
    strikeProgress = ease(tLive, T.strikeStart, T.strikeEnd);
    const penDeskPos = [0.18, 2.05, 0.62];
    const anLeftHoldPaper = [-1.22, 2.12, 0.22];

    const pAnWrite = {...act('write', tLive, {pos: anPos, yaw: anYaw}), pos: anPos};
    const pAnExplain = {...act('explain', tLive, {pos: anPos, yaw: anYaw, phaseOffset: 0.4}), pos: anPos};
    const pAnListen = {...act('listen', tLive, {pos: anPos, yaw: anYaw, phaseOffset: 1.1}), pos: anPos};
    const pAnReflect = {...act('reflect', tLive, {pos: anPos, yaw: anYaw, phaseOffset: 0.2}), pos: anPos};
    const pAnPhoto = {...act('phone-photo', tLive, {pos: anPos, yaw: anYaw}), pos: anPos};

    let anPose;
    if (tLive < T.deskBeatEnd) {
      anPose = {...pAnWrite, left: anLeftHoldPaper};
      if (tLive < T.strikeStart) {
        anPose.right = [lerp(-0.48, -0.28, duyWriteProgress) + Math.sin(tLive * 10) * 0.015, 2.18, 0.54 + Math.cos(tLive * 8) * 0.012];
      } else if (tLive < T.strikeEnd) {
        anPose.right = [lerp(-0.58, -0.14, strikeProgress), 2.18, 0.50];
      } else if (tLive < T.penDownT) {
        anPose.right = mix([-0.14, 2.18, 0.50], [penDeskPos[0], 2.18, penDeskPos[2]], ease(tLive, T.strikeEnd, T.penDownT));
      } else {
        const uRet = ease(tLive, T.penDownT, T.deskBeatEnd);
        anPose.right = mix([penDeskPos[0], 2.18, penDeskPos[2]], local(anPos, anYaw, REST_RIGHT), uRet);
        anPose.left = mix(anLeftHoldPaper, local(anPos, anYaw, REST_LEFT), uRet);
        anPose.headYaw = lerp(0, -0.22, uRet);
      }
    } else if (tLive < T.printBeatEnd) {
      anPose = blendPose({...pAnWrite, left: anLeftHoldPaper}, pAnExplain, ease(tLive, T.deskBeatEnd, T.deskBeatEnd + 0.9));
    } else if (tLive < T.holdSheetEnd) {
      anPose = blendPose(pAnExplain, pAnListen, ease(tLive, T.printBeatEnd, T.printBeatEnd + 0.8));
    } else if (tLive < T.phonePickupT) {
      anPose = blendPose(pAnListen, pAnReflect, ease(tLive, T.holdSheetEnd, T.holdSheetEnd + 0.9));
    } else {
      anPose = blendPose(pAnReflect, pAnPhoto, ease(tLive, T.phonePickupT, T.phonePickupT + 1.1));
    }

    const pressStart = T.anNodEnd + 0.8;
    const pressPeak = T.anNodEnd + 2.0;
    const pressEnd = T.anNodEnd + 3.2;
    const ejectStart = T.dialogEnd - 2.0;
    const ejectEnd = T.dialogEnd + 0.8;
    const pickupSheetT = T.dialogEnd + 1.6;
    const holdSettleT = T.dialogEnd + 3.0;

    const pThuWait = {...act('wait-printer', tLive, {pos: thuPos, yaw: thuYaw, phaseOffset: 0.5}), pos: thuPos};
    const pThuQuestion = {...act('question', tLive, {pos: thuPos, yaw: thuYaw, phaseOffset: 0.2}), pos: thuPos};
    const pThuHold = {...act('hold-sheet', tLive, {pos: thuPos, yaw: thuYaw}), pos: thuPos};
    const buttonWorld = [3.85, 2.48, -0.05];
    const trayReachRight = [3.88, 2.12, 0.30];
    const trayReachLeft = [3.48, 2.12, 0.30];

    let thuPose;
    if (tLive < pressStart) {
      thuPose = pThuWait;
    } else if (tLive < pressEnd) {
      thuPose = {...pThuWait};
      const uPress = beat(tLive, pressStart, pressPeak, pressPeak + 0.3, pressEnd);
      thuPose.right = mix(pThuWait.right, buttonWorld, uPress);
      thuPose.headTilt = -0.10 * uPress;
    } else if (tLive < T.dialogEnd + 0.6) {
      thuPose = blendPose(pThuWait, pThuQuestion, ease(tLive, pressEnd, pressEnd + 0.8));
    } else if (tLive < pickupSheetT) {
      thuPose = {...pThuQuestion};
      const uReach = ease(tLive, T.dialogEnd + 0.6, pickupSheetT);
      thuPose.right = mix(pThuQuestion.right, trayReachRight, uReach);
      thuPose.left = mix(pThuQuestion.left, trayReachLeft, uReach);
    } else {
      thuPose = blendPose({...pThuQuestion, right: trayReachRight, left: trayReachLeft}, pThuHold, ease(tLive, pickupSheetT, holdSettleT));
    }

    const xeOmPose = {...act('xe-om-wait', tLive, {pos: xeOmPos, yaw: 0.22, phaseOffset: 1.7}), pos: xeOmPos};
    poses.an = anPose;
    poses.thu = thuPose;
    poses.xeOm = xeOmPose;

    const thuTalking = tLive >= T.printBeatEnd + 0.8 && tLive <= T.dialogEnd - 2.0;
    const anTalking = (tLive >= T.deskBeatEnd + 1.0 && tLive <= T.anNodEnd - 1.2) || (tLive >= T.dialogEnd - 1.8 && tLive <= T.dialogEnd - 0.3);

    let anExpr = {blink: blinkWave(tLive, 3.9, 0.7), squint: 0.10, gazeX: 0, gazeY: 0, mouthShape: 'neutral', browTiltL: 0, browTiltR: 0, browLiftL: 0, browLiftR: 0};
    if (tLive < T.strikeEnd) {
      anExpr = {...anExpr, squint: 0.22, gazeX: 0.15, gazeY: -0.65, mouthShape: 'neutral', browTiltL: -0.06, browTiltR: 0.06};
    } else if (tLive < T.deskBeatEnd) {
      anExpr = {...anExpr, squint: 0.05, gazeX: -0.35, gazeY: -0.45, mouthShape: 'smile', browLiftL: 0.018, browLiftR: 0.018};
    } else if (tLive < T.printBeatEnd) {
      anExpr = {...anExpr, gazeX: 0.55, gazeY: 0.05, mouthShape: talkPulse(tLive, anTalking) ? 'talk' : 'smile', browLiftL: 0.022, browLiftR: 0.018};
    } else if (tLive < T.holdSheetEnd) {
      anExpr = {...anExpr, gazeX: 0.55, gazeY: 0.0, mouthShape: talkPulse(tLive, anTalking) ? 'talk' : 'neutral', browTiltL: -0.08, browTiltR: 0.08};
    } else if (tLive < T.phonePickupT) {
      anExpr = {...anExpr, squint: 0.34, gazeX: tLive < T.streetEnd ? 0.10 : -0.15, gazeY: tLive < T.streetEnd ? 0.05 : -0.55, mouthShape: 'pursed', browTiltL: -0.14, browTiltR: 0.14, browLiftL: -0.01, browLiftR: -0.01};
    } else {
      anExpr = {...anExpr, squint: 0.16, gazeX: 0.05, gazeY: -0.55, mouthShape: 'neutral', browTiltL: -0.05, browTiltR: 0.05};
    }

    let thuExpr = {blink: blinkWave(tLive, 4.4, 2.1), squint: 0.08, gazeX: -0.45, gazeY: 0, mouthShape: 'neutral', browTiltL: 0, browTiltR: 0, browLiftL: 0, browLiftR: 0};
    if (tLive < T.anNodEnd) {
      thuExpr = {...thuExpr, gazeX: -0.55, mouthShape: 'neutral', browLiftL: 0.01, browLiftR: 0.01};
    } else if (tLive < T.printBeatEnd) {
      thuExpr = {...thuExpr, squint: 0.15, gazeX: 0.35, gazeY: -0.45, mouthShape: 'neutral'};
    } else if (tLive < T.dialogEnd) {
      thuExpr = {...thuExpr, gazeX: -0.60, gazeY: 0.08, mouthShape: talkPulse(tLive, thuTalking) ? 'talk' : 'concern', browTiltL: 0.12, browTiltR: -0.18, browLiftL: 0.038, browLiftR: -0.006};
    } else {
      thuExpr = {...thuExpr, squint: 0.18, gazeX: -0.48, gazeY: -0.15, mouthShape: 'concern', browTiltL: -0.12, browTiltR: 0.12};
    }

    expressions.an = anExpr;
    expressions.thu = thuExpr;
    expressions.xeOm = {blink: blinkWave(tLive, 5.1, 1.3), squint: 0.15, gazeX: Math.sin(tLive * 0.5) * 0.45, gazeY: 0, mouthShape: 'neutral', browTiltL: 0, browTiltR: 0, browLiftL: 0, browLiftR: 0};

    penOwner = tLive < T.penDownT ? 'an' : 'desk';
    printerActive = tLive >= pressPeak && tLive < ejectEnd;
    sheetEjectU = ease(tLive, ejectStart, ejectEnd);
    printedSheetOwner = tLive < pickupSheetT ? 'printer' : 'thu';
    phoneAnOwner = tLive < T.phonePickupT ? 'desk' : 'an';
    phoneFlash = beat(tLive, T.photoSnapT, T.photoSnapT + 0.12, T.photoSnapT + 0.28, T.photoSnapT + 0.52);
  } else {
    // Rich continuous acting + varied v7 facial expressions across Chapters 2..12!
    const allIds = ['an', 'thu', 'duy', 'xeOm', 'chiMai', 'coHoa', 'ha', 'chiVan'];
    const castKeys = Object.keys(stage.cast);
    const phaseIdx = Math.floor(frac * 4);
    const speakerKey = castKeys[liveIndex % castKeys.length];

    for (let i = 0; i < allIds.length; i++) {
      const id = allIds[i];
      const entry = stage.cast[id];
      if (!entry) {
        visibleChars[id] = false;
        continue;
      }
      visibleChars[id] = true;
      const list = stage.actions[id] || ['listen', 'explain'];
      const curAct = list[phaseIdx % list.length];
      const nextAct = list[(phaseIdx + 1) % list.length];
      const subU = ease((frac * 4) % 1, 0.85, 1.0);
      const subtleYaw = entry.yaw + Math.sin(tLive * 0.22 + i * 1.3) * 0.06;

      const pA = {...act(curAct, tLive, {pos: entry.pos, yaw: subtleYaw, phaseOffset: i * 0.9}), pos: entry.pos};
      const pB = {...act(nextAct, tLive, {pos: entry.pos, yaw: subtleYaw, phaseOffset: i * 0.9}), pos: entry.pos};
      poses[id] = subU > 0.001 ? blendPose(pA, pB, subU) : pA;

      const isTalking = id === speakerKey && shot.kind === 'live' && (curAct === 'explain' || curAct === 'question');
      expressions[id] = buildGenericExpression(cid, id, tLive, curAct, isTalking, stage.moodArc, i);
    }

    // Chapter-specific clean hand-locked prop ownership
    if (stage.location === 'nha-chi-van') {
      penOwner = (poses.duy && (stage.actions.duy[phaseIdx % stage.actions.duy.length] === 'write')) ? 'duy' : 'home-desk';
      phoneDuyOwner = 'home-desk';
    } else if (stage.location === 'xuong-dan-an-thu') {
      penOwner = (cid === 'c05' || cid === 'c11') && phaseIdx === 0 ? 'an' : 'desk';
      phoneAnOwner = 'desk';
    } else {
      penOwner = 'none';
      phoneAnOwner = 'none';
      phoneDuyOwner = 'none';
    }
  }

  const {angleKind, cam} = resolveCamera(cid, stage.location, shot, liveIndex);

  return {
    frame,
    tChapter,
    tLive,
    chapter: cid,
    shot: shot.id,
    shotKind: shot.kind || 'live',
    angleKind,
    location: stage.location,
    showXeOm: Boolean(stage.showXeOm),
    samplePiano24m: Boolean(stage.samplePiano24m),
    showQuoteSheet: Boolean(stage.showQuoteSheet),
    overlay,
    visibleChars,
    poses,
    expressions,
    duyWriteProgress,
    strikeProgress,
    penOwner,
    penDeskPos: stage.location === 'nha-chi-van' ? [2.65, 2.00, -0.52] : [0.18, 2.05, 0.62],
    printerActive,
    sheetEjectU,
    printedSheetOwner,
    phoneAnOwner,
    phoneAnDeskPos: [-1.42, 2.02, 0.80],
    phoneDuyOwner,
    phoneDuyDeskPos: [1.32, 1.98, -0.55],
    phoneFlash,
    camera: cameraAt(cam, u),
  };
}
