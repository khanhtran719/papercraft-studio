// Full 7-chapter 1-to-1 sentence-locked motion & directorial planner for Bốn phòng, một căn nhà (C01–C07).
// Features:
// 1. 1-to-1 narration-to-scene mapping across ALL 241 live shots (C01..C07) — zero coarse % buckets!
// 2. Real positional walking travel (posFrom -> posTo) with exact cobblestone slope height & step bobbing.
// 3. First-appearance 3D-tracked slanted character callouts for ALL 7 named/key characters:
//    MẸ THU (C01 s05), VY (C01 s09), BỐ VY (C01 s19), NGƯỜI THỢ (C01 s33), BẠN NGỦ THỬ (C01 s38),
//    CHỊ DUNG (C02 s10), QUỲNH (C04 s01).
// 4. Monochrome B&W Nha Trang hotel flashbacks in C01 (s09..s15), C02 (s06), and C06 (s04..s05).
// 5. Negative-space opening & chapter titles avoiding main composition.
import {act} from './acting.mjs';
import {lerp} from '../../../runtime/animation/math.mjs';

const smooth = u => {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
};

// Exact cobblestone slope surface elevation in `hien-vuon-ngo` (alleyGroup at y=1.75, z=1.0, rotX=0.125)
export const slopeY = z => +(1.75 - Math.sin(0.125) * (z - 1.0)).toFixed(3);

const CHAPTER_META = {
  c01: {number: 1, title: 'Cửa nhà mở ra', meta: 'Đà Lạt · Cuối 2023 – Tháng 1/2024', defaultLocation: 'hien-vuon-ngo', moodArc: 'hopeful'},
  c02: {number: 2, title: 'Tháng đầu sáng đèn', meta: 'Tết & Tháng 2/2024 · 76 đêm phòng', defaultLocation: 'hien-vuon-ngo', moodArc: 'warm'},
  c03: {number: 3, title: 'Những ngày trống giữa tuần', meta: 'Tháng 3/2024 · Hạ giá và câu hỏi thật', defaultLocation: 'bep-phong-khach', moodArc: 'tense'},
  c04: {number: 4, title: 'Người ở lại năm đêm', meta: 'Tháng 4 – Tháng 6/2024 · Quỳnh và gói ở dài', defaultLocation: 'phong-ngu-homestay', moodArc: 'warm'},
  c05: {number: 5, title: 'Căn phòng sát vườn', meta: 'Tháng 7 – Tháng 8/2024 · Mùa mưa và 12 đêm khóa phòng', defaultLocation: 'phong-sat-vuon-am', moodArc: 'strained'},
  c06: {number: 6, title: 'Giới hạn của căn nhà', meta: 'Tháng 9 – Tháng 11/2024 · Không nhận nguyên căn', defaultLocation: 'bep-phong-khach', moodArc: 'tense'},
  c07: {number: 7, title: 'Ba ngày trên lịch năm sau', meta: 'Cuối năm 2024 · Tổng kết một năm', defaultLocation: 'hien-vuon-ngo', moodArc: 'resolved'},
};

// =========================================================================
// CAMERA BANKS (all verified unobstructed sightlines, >45° alternation)
// =========================================================================
const CAMERA_BANKS = {
  'hien-vuon-ngo': {
    // Upper-left sky negative-space Opening hero shot (house framed cleanly in lower-right!)
    'opening': {from: [11.8, 5.4, 21.0], to: [10.8, 5.1, 18.8], targetFrom: [-5.8, 5.6, -3.5], targetTo: [-5.4, 5.4, -3.5], fov: 35},
    'reveal': {from: [-1.2, 5.1, 13.8], to: [0.4, 4.9, 12.6], targetFrom: [-2.2, 3.8, -3.2], targetTo: [-2.0, 3.8, -3.2], fov: 36},
    'ext-slope': {from: [10.4, 3.1, 15.6], to: [9.8, 3.3, 12.8], targetFrom: [5.6, 2.8, 1.8], targetTo: [4.2, 3.0, 0.2], fov: 35},
    'ext-porch-hero': {from: [-3.5, 4.2, 8.8], to: [-2.4, 4.1, 7.6], targetFrom: [-1.8, 3.8, -3.2], targetTo: [-1.5, 3.8, -3.2], fov: 34},
    'ext-aerial': {from: [-11.5, 11.4, 17.5], to: [-9.2, 10.6, 15.2], targetFrom: [-0.8, 3.4, -2.5], targetTo: [-0.5, 3.2, -2.2], fov: 36},
    'ext-garden-mom': {from: [-8.6, 3.6, 6.2], to: [-7.4, 3.5, 5.0], targetFrom: [-3.6, 2.9, -0.5], targetTo: [-3.2, 2.9, -0.8], fov: 33},
    'ext-vy-porch': {from: [5.4, 4.0, 2.8], to: [4.6, 3.9, 1.8], targetFrom: [0.8, 3.6, -2.4], targetTo: [0.8, 3.6, -2.4], fov: 30},
    'ext-balcony-up': {from: [4.6, 3.6, 7.4], to: [3.2, 4.1, 6.2], targetFrom: [-2.2, 6.6, -2.8], targetTo: [-2.2, 6.6, -2.8], fov: 34},
    'outro': {from: [-0.5, 4.8, 13.5], to: [-2.2, 6.2, 18.8], targetFrom: [-2.0, 3.8, -3.0], targetTo: [-2.0, 4.1, -3.5], fov: 35},
  },
  'bep-phong-khach': {
    'reveal': {from: [-5.6, 4.7, 9.6], to: [-4.6, 4.5, 8.8], targetFrom: [0.6, 2.4, -1.6], targetTo: [0.8, 2.4, -1.6], fov: 35},
    'int-wide-front': {from: [-6.4, 4.6, 9.8], to: [-5.2, 4.4, 8.8], targetFrom: [0.6, 2.5, -1.8], targetTo: [0.8, 2.5, -1.8], fov: 35},
    'int-closeup-vy': {from: [1.6, 3.3, 4.0], to: [2.1, 3.2, 3.4], targetFrom: [4.0, 2.45, -0.3], targetTo: [4.0, 2.45, -0.3], fov: 28},
    'int-closeup-mom': {from: [0.6, 3.2, 2.0], to: [0.2, 3.15, 1.4], targetFrom: [-2.4, 2.4, -2.0], targetTo: [-2.4, 2.4, -2.0], fov: 29},
    'int-ledger-top': {from: [3.6, 4.2, 2.5], to: [3.75, 3.65, 2.15], targetFrom: [3.98, 2.02, 1.38], targetTo: [3.98, 2.02, 1.38], fov: 25},
    'int-calendar-insert': {from: [4.2, 4.3, -1.1], to: [4.8, 4.2, -1.25], targetFrom: [9.4, 4.15, -1.35], targetTo: [9.4, 4.15, -1.35], fov: 29},
    'int-reverse-vy': {from: [6.8, 3.6, 4.6], to: [6.2, 3.5, 3.8], targetFrom: [-0.8, 2.4, -1.6], targetTo: [-1.0, 2.4, -1.6], fov: 33},
    'int-dining-low': {from: [-6.8, 2.9, 2.8], to: [-6.1, 2.9, 2.0], targetFrom: [-2.0, 2.2, -0.9], targetTo: [-1.8, 2.2, -1.0], fov: 31},
    'int-kitchen-detail': {from: [-1.2, 3.6, 1.4], to: [-0.2, 3.5, 0.5], targetFrom: [4.2, 2.6, -4.6], targetTo: [4.6, 2.6, -4.8], fov: 31},
    'outro': {from: [-4.5, 4.6, 9.2], to: [-6.0, 5.2, 11.4], targetFrom: [0.5, 2.5, -1.5], targetTo: [0.5, 2.5, -1.5], fov: 35},
  },
  'phong-ngu-homestay': {
    'reveal': {from: [6.2, 4.5, 6.2], to: [5.4, 4.3, 5.4], targetFrom: [-0.4, 2.0, -1.8], targetTo: [-0.4, 2.0, -1.8], fov: 35},
    'bed-wide-right': {from: [6.0, 4.4, 5.8], to: [5.2, 4.2, 4.9], targetFrom: [-0.5, 2.0, -1.8], targetTo: [-0.5, 2.0, -1.8], fov: 35},
    'bed-desk-work': {from: [-0.4, 3.3, 4.5], to: [0.2, 3.25, 3.8], targetFrom: [3.2, 2.35, -0.8], targetTo: [3.2, 2.35, -0.8], fov: 30},
    'bed-bed-detail': {from: [-4.8, 3.5, 3.8], to: [-4.2, 3.4, 3.0], targetFrom: [-0.4, 2.0, -2.0], targetTo: [-0.2, 2.0, -2.0], fov: 32},
    'bed-window-pines': {from: [4.2, 3.3, -1.6], to: [3.6, 3.25, -2.2], targetFrom: [-6.0, 3.2, -0.4], targetTo: [-6.0, 3.2, -0.4], fov: 32},
    'bed-outlet-insert': {from: [0.5, 2.6, 3.4], to: [1.1, 2.5, 2.9], targetFrom: [4.0, 1.9, -1.6], targetTo: [4.0, 1.9, -1.6], fov: 28},
    'outro': {from: [5.5, 4.4, 5.6], to: [6.6, 4.8, 7.2], targetFrom: [-0.4, 2.1, -1.6], targetTo: [-0.4, 2.1, -1.6], fov: 35},
  },
  'phong-sat-vuon-am': {
    'reveal': {from: [5.8, 4.4, 6.0], to: [5.0, 4.2, 5.2], targetFrom: [-0.4, 2.1, -2.2], targetTo: [-0.4, 2.1, -2.2], fov: 35},
    'am-wide-rain': {from: [5.8, 4.4, 6.0], to: [4.8, 4.2, 5.0], targetFrom: [-0.4, 2.1, -2.2], targetTo: [-0.4, 2.1, -2.2], fov: 35},
    'am-stain-closeup': {from: [-2.4, 2.6, 2.2], to: [-2.9, 2.5, 1.4], targetFrom: [-4.1, 1.8, -5.0], targetTo: [-4.1, 1.8, -5.0], fov: 28},
    'am-dehum-insert': {from: [2.4, 2.4, -0.2], to: [2.1, 2.35, -0.6], targetFrom: [0.45, 1.0, -3.55], targetTo: [0.45, 1.0, -3.55], fov: 27},
    'am-plaque-side': {from: [1.4, 2.8, 1.6], to: [1.8, 2.75, 1.2], targetFrom: [4.1, 1.6, -2.5], targetTo: [4.1, 1.6, -2.5], fov: 28},
    'am-high-left': {from: [-5.2, 4.9, 5.8], to: [-4.5, 4.7, 5.2], targetFrom: [0.6, 2.0, -2.0], targetTo: [0.6, 2.0, -2.0], fov: 35},
    'outro': {from: [5.0, 4.4, 5.5], to: [6.4, 4.9, 7.2], targetFrom: [-0.4, 2.1, -2.2], targetTo: [-0.4, 2.1, -2.2], fov: 35},
  },
  // B&W Nha Trang Hotel Flashback camera bank (7 distinct shots — 100% unobstructed!)
  'khach-san-nha-trang': {
    'ht-closeup-vy': {from: [0.35, 3.25, 2.8], to: [0.55, 3.20, 2.3], targetFrom: [0.95, 2.68, -1.85], targetTo: [0.95, 2.68, -1.85], fov: 28},
    'ht-pms-screen': {from: [-0.15, 2.74, 2.05], to: [-0.30, 2.68, 1.70], targetFrom: [-1.05, 2.54, -0.45], targetTo: [-1.05, 2.54, -0.45], fov: 26},
    'ht-side-profile': {from: [4.2, 3.30, 1.6], to: [3.8, 3.25, 1.2], targetFrom: [0.85, 2.55, -1.65], targetTo: [0.85, 2.55, -1.65], fov: 30},
    'ht-lobby-wide': {from: [-3.2, 4.7, 8.2], to: [-2.6, 4.5, 7.5], targetFrom: [0.9, 2.55, -1.5], targetTo: [1.0, 2.55, -1.5], fov: 35},
    'ht-ots-guest': {from: [3.2, 3.35, 3.6], to: [2.8, 3.30, 3.2], targetFrom: [0.95, 2.62, -1.8], targetTo: [0.95, 2.62, -1.8], fov: 28},
    'ht-handoff-wide': {from: [-3.4, 4.5, 7.6], to: [-2.8, 4.4, 7.0], targetFrom: [1.2, 2.55, -1.5], targetTo: [1.5, 2.55, -1.5], fov: 35},
    'ht-evening-pull': {from: [1.4, 4.0, 5.2], to: [2.4, 4.7, 8.6], targetFrom: [0.9, 2.65, -1.8], targetTo: [0.9, 2.65, -1.8], fov: 35},
  },
};

// Reusable staging helpers
const VY_DESK = {vy: {pos: [4.1, 0, -0.35], yaw: -0.45, action: 'write'}};
const VY_DESK_REF = {vy: {pos: [4.1, 0, -0.35], yaw: -0.45, action: 'reflect'}};
const VY_DESK_EXP = {vy: {pos: [4.1, 0, -0.35], yaw: -0.45, action: 'explain'}};
const VY_MOM_BEP = {
  vy: {pos: [4.1, 0, -0.35], yaw: -0.55, action: 'listen'},
  meThu: {pos: [-2.4, 0, -2.0], yaw: 0.35, action: 'explain'},
};
const VY_DUNG_BEP = {
  vy: {pos: [2.6, 0, -2.5], yaw: 0.45, action: 'explain'},
  chiDung: {pos: [4.8, 0, -2.8], yaw: -0.55, action: 'listen'},
};
const FAM_BEP = {
  vy: {pos: [0.6, 0, -1.2], yaw: -0.85, action: 'explain'},
  meThu: {pos: [-2.4, 0, -2.0], yaw: 0.35, action: 'listen'},
  bo: {pos: [-4.4, 0, -0.7], yaw: 1.25, action: 'listen'},
};
const FAM_PORCH = {
  vy: {pos: [1.2, 2.06, -2.5], yaw: 0.42, action: 'reflect'},
  meThu: {pos: [-4.5, 1.60, 1.6], yaw: 0.55, action: 'reflect'},
  bo: {pos: [-2.4, 2.06, -2.6], yaw: 0.22, action: 'reflect'},
};
const VY_BED_CLEAN = {vy: {pos: [-0.2, 0, 0.2], yaw: 0.35, action: 'inspect-piano'}};
const VY_BED_REF = {vy: {pos: [-1.6, 0, 1.2], yaw: 0.55, action: 'reflect'}};
const QUYNH_WORK = {quynh: {pos: [3.2, 0, -0.6], yaw: -0.25, action: 'work-laptop'}};
const VY_QUYNH_BED = {
  vy: {pos: [0.8, 0, 0.5], yaw: 0.72, action: 'explain'},
  quynh: {pos: [3.2, 0, -0.6], yaw: -0.85, action: 'listen'},
};
const VY_THO_AM = {
  vy: {pos: [-1.4, 0, 0.6], yaw: -0.35, action: 'listen'},
  thoSua: {pos: [-3.2, 0, -2.6], yaw: 0.25, action: 'inspect-piano'},
};

// =========================================================================
// COMPLETE 1-TO-1 DIRECTORIAL SHOT PLANS FOR ALL 7 CHAPTERS (C01..C07)
// =========================================================================
const SHOT_PLANS = {
  // ------------------------ CHAPTER 1 (44 live shots) ------------------------
  c01: {
    'c01-s01': {loc: 'hien-vuon-ngo', cam: 'ext-slope', cast: {khachNam: {posFrom: [8.4, slopeY(8.2), 8.2], posTo: [8.4, slopeY(6.0), 6.0], action: 'walk'}, vy: {pos: [1.2, 2.06, -2.5], yaw: 0.42, action: 'listen'}}},
    'c01-s02': {loc: 'bep-phong-khach', cam: 'int-wide-front', cast: VY_DESK},
    'c01-s03': {loc: 'bep-phong-khach', cam: 'int-kitchen-detail', cast: VY_DESK},
    'c01-s04': {loc: 'bep-phong-khach', cam: 'int-dining-low', cast: VY_DESK},
    'c01-s05': {loc: 'bep-phong-khach', cam: 'int-closeup-mom', cast: VY_MOM_BEP, callout: {id: 'meThu', name: 'MẸ THU', role: 'Sống cùng nhà · Chăm vườn', side: 'right'}},
    'c01-s06': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: {vy: {pos: [4.1, 0, -0.35], yaw: -0.45, action: 'explain'}, meThu: {pos: [-2.4, 0, -2.0], yaw: 0.35, action: 'reflect'}}},
    'c01-s07': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_MOM_BEP},
    'c01-s08': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: FAM_PORCH},
    // B&W Nha Trang Flashback (c01-s09..c01-s15)
    'c01-s09': {loc: 'khach-san-nha-trang', cam: 'ht-closeup-vy', monochrome: true, cast: {vy: {pos: [0.95, 0, -1.85], yaw: -0.15, action: 'explain'}}, callout: {id: 'vy', name: 'VY', role: '29 tuổi · 5 năm đặt phòng Nha Trang', side: 'right'}},
    'c01-s10': {loc: 'khach-san-nha-trang', cam: 'ht-pms-screen', monochrome: true, cast: {vy: {pos: [0.95, 0, -1.85], yaw: -0.35, action: 'write'}}},
    'c01-s11': {loc: 'khach-san-nha-trang', cam: 'ht-side-profile', monochrome: true, cast: {vy: {pos: [0.95, 0, -1.85], yaw: -0.20, action: 'explain'}}},
    'c01-s12': {loc: 'khach-san-nha-trang', cam: 'ht-lobby-wide', monochrome: true, cast: {vy: {pos: [0.95, 0, -1.85], yaw: -0.15, action: 'explain'}, khachNam: {pos: [2.2, 0, 1.4], yaw: -2.65, action: 'listen'}, khachNu: {pos: [0.4, 0, 1.6], yaw: -3.0, action: 'listen'}}},
    'c01-s13': {loc: 'khach-san-nha-trang', cam: 'ht-ots-guest', monochrome: true, cast: {vy: {pos: [0.95, 0, -1.85], yaw: -0.10, action: 'explain'}, khachNam: {pos: [2.2, 0, 1.4], yaw: -2.65, action: 'listen'}}},
    'c01-s14': {loc: 'khach-san-nha-trang', cam: 'ht-handoff-wide', monochrome: true, cast: {vy: {pos: [0.95, 0, -1.85], yaw: 0.15, action: 'explain'}, chiDung: {posFrom: [-1.4, 0, 1.2], posTo: [-3.4, 0, 1.6], action: 'walk'}, thoSua: {posFrom: [2.8, 0, 0.9], posTo: [4.8, 0, 1.3], action: 'walk'}}},
    'c01-s15': {loc: 'khach-san-nha-trang', cam: 'ht-evening-pull', monochrome: true, cast: {vy: {pos: [0.95, 0, -1.85], yaw: -0.15, action: 'reflect'}}},
    // Warm Da Lat color returns
    'c01-s16': {loc: 'hien-vuon-ngo', cam: 'ext-aerial', cast: FAM_PORCH},
    'c01-s17': {loc: 'hien-vuon-ngo', cam: 'ext-slope', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.42, action: 'reflect'}, meThu: {pos: [-4.5, 1.60, 1.6], yaw: 0.55, action: 'reflect'}}},
    'c01-s18': {loc: 'hien-vuon-ngo', cam: 'ext-balcony-up', cast: {vy: {pos: [-2.2, 6.36, -2.1], yaw: 0.18, action: 'reflect'}}},
    'c01-s19': {loc: 'hien-vuon-ngo', cam: 'ext-garden-mom', cast: {bo: {pos: [-2.4, 2.06, -2.2], yaw: 0.25, action: 'reflect'}, meThu: {pos: [-4.6, 1.60, 1.6], yaw: 0.55, action: 'explain'}}, callout: {id: 'bo', name: 'BỐ VY', role: 'Chủ căn nhà gia đình', side: 'right'}},
    'c01-s20': {loc: 'phong-ngu-homestay', cam: 'bed-window-pines', cast: VY_BED_REF},
    'c01-s21': {loc: 'hien-vuon-ngo', cam: 'ext-vy-porch', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.42, action: 'explain'}}},
    'c01-s22': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: {vy: {pos: [0.05, 0, -0.35], yaw: 0.35, action: 'reflect'}}},
    'c01-s23': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    'c01-s24': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    'c01-s25': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_MOM_BEP},
    'c01-s26': {loc: 'bep-phong-khach', cam: 'int-closeup-mom', cast: {vy: {pos: [4.1, 0, -0.35], yaw: -0.55, action: 'listen'}, meThu: {pos: [-2.4, 0, -2.0], yaw: 0.55, action: 'question'}}},
    'c01-s27': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: {vy: {pos: [4.1, 0, -0.35], yaw: -0.45, action: 'write'}, meThu: {pos: [-2.4, 0, -2.0], yaw: 0.35, action: 'listen'}}},
    'c01-s28': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK},
    'c01-s29': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    'c01-s30': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK_REF},
    'c01-s31': {loc: 'bep-phong-khach', cam: 'int-wide-front', cast: VY_DESK_REF},
    'c01-s32': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: {vy: {pos: [0.05, 0, -0.35], yaw: 0.35, action: 'explain'}, thoSua: {pos: [-2.6, 0, -1.8], yaw: 0.65, action: 'inspect-piano'}}},
    'c01-s33': {loc: 'phong-ngu-homestay', cam: 'bed-bed-detail', cast: {thoSua: {pos: [-1.8, 0, -1.4], yaw: 0.45, action: 'inspect-piano'}, vy: {pos: [1.0, 0, -0.8], yaw: -0.65, action: 'listen'}}, callout: {id: 'thoSua', name: 'NGƯỜI THỢ', role: 'Kiểm tra điện & nước nóng', side: 'right'}},
    'c01-s34': {loc: 'phong-ngu-homestay', cam: 'bed-outlet-insert', cast: {vy: {pos: [1.8, 0, -1.2], yaw: 0.45, action: 'inspect-piano'}}},
    'c01-s35': {loc: 'phong-ngu-homestay', cam: 'bed-desk-work', cast: {vy: {pos: [3.2, 0, -0.6], yaw: -0.25, action: 'write'}}},
    'c01-s36': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    'c01-s37': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: {vy: {pos: [0.8, 0, 0.4], yaw: -0.35, action: 'listen'}, khachNu: {pos: [-1.4, 0, -0.8], yaw: 0.55, action: 'explain'}}},
    'c01-s38': {loc: 'phong-ngu-homestay', cam: 'bed-bed-detail', cast: {khachNu: {pos: [-1.2, 0, -0.8], yaw: 0.35, action: 'question'}, vy: {pos: [1.2, 0, -0.5], yaw: -0.65, action: 'listen'}}, callout: {id: 'khachNu', name: 'BẠN NGỦ THỬ', role: 'Trải nghiệm phòng đầu tiên', side: 'right'}},
    'c01-s39': {loc: 'phong-ngu-homestay', cam: 'bed-outlet-insert', cast: {vy: {pos: [1.6, 0, -1.2], yaw: 0.55, action: 'inspect-piano'}}},
    'c01-s40': {loc: 'hien-vuon-ngo', cam: 'ext-slope', cast: {vy: {posFrom: [8.4, slopeY(9.2), 9.2], posTo: [8.4, slopeY(5.6), 5.6], yaw: Math.PI, action: 'walk-suitcase'}}},
    'c01-s41': {loc: 'hien-vuon-ngo', cam: 'ext-vy-porch', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.42, action: 'explain'}}},
    'c01-s42': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    'c01-s43': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.35, action: 'reflect'}, meThu: {pos: [-4.5, 1.60, 1.6], yaw: 0.55, action: 'reflect'}}},
    'c01-s44': {loc: 'hien-vuon-ngo', cam: 'ext-aerial', cast: FAM_PORCH},
  },

  // ------------------------ CHAPTER 2 (29 live shots) ------------------------
  c02: {
    // s01: Tết đến, bốn phòng có những đêm cùng sáng đèn
    'c02-s01': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.35, action: 'reflect'}, khachNam: {pos: [-2.6, 6.36, -2.1], yaw: 0.25, action: 'explain'}, khachNu: {pos: [-1.1, 6.36, -2.1], yaw: -0.25, action: 'listen'}}},
    // s02: Buổi tối, tiếng người gọi nhau từ hành lang, dép ngoài cửa, mượn dao cắt trái cây
    'c02-s02': {loc: 'hien-vuon-ngo', cam: 'ext-balcony-up', cast: {khachNam: {pos: [-3.0, 6.36, -2.1], yaw: 0.45, action: 'explain'}, khachNu: {pos: [-1.4, 6.36, -2.1], yaw: -0.45, action: 'listen'}}},
    // s03: Một đôi khách ngồi ngoài hiên tới khi tách trà nguội. Sáng hôm sau hỏi đặt trước lần sau
    'c02-s03': {loc: 'hien-vuon-ngo', cam: 'ext-vy-porch', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: -0.45, action: 'listen'}, khachNam: {pos: [-1.6, 2.06, -2.4], yaw: 0.55, action: 'explain'}, khachNu: {pos: [-0.4, 2.06, -2.8], yaw: 0.35, action: 'listen'}}},
    // s04: Bạn lưu số của họ. Đây là điều bạn đã hình dung: căn nhà người ta nhớ đường quay về
    'c02-s04': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s05: Gần trưa, ba phòng cùng trả. Khách tiếp theo báo đang trên đường tới
    'c02-s05': {loc: 'hien-vuon-ngo', cam: 'ext-slope', cast: {khachNam: {posFrom: [8.4, slopeY(4.8), 4.8], posTo: [8.4, slopeY(8.2), 8.2], yaw: 0, action: 'walk-suitcase'}, vy: {pos: [1.2, 2.06, -2.5], yaw: 0.55, action: 'explain'}}},
    // s06: "Bạn từng nhìn những ô phòng đổi màu trên màn hình rất nhanh" -> B&W flash callback!
    'c02-s06': {loc: 'khach-san-nha-trang', cam: 'ht-pms-screen', monochrome: true, flashBadgeText: 'HỒI ỨC · Ô PHÒNG TRÊN MÀN HÌNH CŨ', cast: {vy: {pos: [0.95, 0, -1.85], yaw: -0.35, action: 'write'}}},
    // s07: Bây giờ một ô màu là chiếc giường vừa tháo ga, phòng tắm còn ướt, thùng rác, cốc sau rèm
    'c02-s07': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: VY_BED_CLEAN},
    // s08: Lau bàn, đổi khăn, bật đèn kiểm. Cúi nhặt nắp chai thấy chiếc tất
    'c02-s08': {loc: 'phong-ngu-homestay', cam: 'bed-bed-detail', cast: {vy: {pos: [-0.6, 0, -0.4], yaw: 0.25, action: 'inspect-piano'}}},
    // s09: Kiểm lại chỗ vừa cho là xong. Chị Dung tới nhận đồ giặt
    'c02-s09': {loc: 'bep-phong-khach', cam: 'int-wide-front', cast: {vy: {pos: [2.4, 0, -1.4], yaw: 0.55, action: 'listen'}, chiDung: {posFrom: [5.6, 0, 0.8], posTo: [4.2, 0, -1.8], action: 'walk'}}},
    // s10: Chị đếm từng món cùng bạn, tách khăn dính màu -> FIRST APPEARANCE CALLOUT CHỊ DUNG!
    'c02-s10': {loc: 'bep-phong-khach', cam: 'int-kitchen-detail', cast: VY_DUNG_BEP, callout: {id: 'chiDung', name: 'CHỊ DUNG', role: 'Giặt ủi & hỗ trợ dọn phòng', side: 'right'}},
    // s11: Bạn hỏi lấy chiều nay không. "Đồ khô mới giao được."
    'c02-s11': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: {vy: {pos: [4.1, 0, -0.35], yaw: -0.35, action: 'question'}, chiDung: {pos: [2.2, 0, -1.4], yaw: 0.65, action: 'explain'}}},
    // s12: "Em cần giờ nào báo trước, chị còn đồ mấy nhà nữa." Bạn lấy bộ dự phòng
    'c02-s12': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: {vy: {pos: [4.1, 0, -0.35], yaw: -0.55, action: 'listen'}, chiDung: {pos: [1.6, 0, -1.5], yaw: 0.75, action: 'explain'}}},
    // s13: Cuối ngày, số khăn sạch trong tủ thấp hơn bạn tưởng
    'c02-s13': {loc: 'phong-ngu-homestay', cam: 'bed-outlet-insert', cast: {vy: {pos: [1.8, 0, -1.2], yaw: 0.45, action: 'reflect'}}},
    // s14: Tấm ga đang phơi không thể thay cho tấm ga khách sắp nằm
    'c02-s14': {loc: 'phong-ngu-homestay', cam: 'bed-window-pines', cast: VY_BED_REF},
    // s15: Những buổi sáng sau chuẩn bị đồ vải theo lượt trả, kiểm nước nóng trước khi khách lên
    'c02-s15': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: VY_BED_CLEAN},
    // s16: Chờ người trong phòng trả lời rồi mới vào. Phía bên kia là chỗ ở của người khác
    'c02-s16': {loc: 'phong-ngu-homestay', cam: 'bed-desk-work', cast: {vy: {pos: [2.4, 0, -0.4], yaw: -0.35, action: 'reflect'}}},
    // s17: Mẹ mang giỏ đi chợ ngang qua. Một vị khách hỏi nhờ mẹ tìm giúp máy sấy tóc
    'c02-s17': {loc: 'hien-vuon-ngo', cam: 'ext-garden-mom', cast: {meThu: {posFrom: [-5.6, 1.60, 2.2], posTo: [-3.2, 1.60, 1.4], action: 'walk'}, khachNu: {pos: [-1.4, 2.06, -2.2], yaw: -0.45, action: 'question'}}},
    // s18: Mẹ gọi bạn xuống rồi đi tiếp. Giờ đón khách và giờ nấu cơm chồng lên nhau
    'c02-s18': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: -0.35, action: 'explain'}, meThu: {posFrom: [-3.4, 1.60, 1.6], posTo: [-6.0, 1.60, 2.4], action: 'walk'}}},
    // s19: Tối ấy, hai mẹ con ăn riêng hai lượt, không ai giận ai
    'c02-s19': {loc: 'bep-phong-khach', cam: 'int-dining-low', cast: {meThu: {pos: [-2.4, 0, -2.0], yaw: 0.25, action: 'reflect'}}},
    // s20: Khi cơm chín bạn còn ở phòng cuối. Hết tháng 2, doanh thu hơn 45 triệu
    'c02-s20': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s21: Bán được 76 đêm phòng
    'c02-s21': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s22: Gia đình 2 phòng 2 đêm = 4 đêm phòng
    'c02-s22': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK},
    // s23: Con số đủ lớn để không còn ngại khi người quen hỏi
    'c02-s23': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_DESK_EXP},
    // s24: Lấy một phần sinh hoạt, giữ lại phần còn lại. Phí kênh, điện nước, giặt dọn, thuế
    'c02-s24': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s25: (tiếp) Phí kênh đặt phòng, điện nước, giặt dọn và tiền dành cho thuế
    'c02-s25': {loc: 'bep-phong-khach', cam: 'int-wide-front', cast: VY_DESK_REF},
    // s26: Chưa có khoản nào trả công những buổi tối chờ khách tới muộn
    'c02-s26': {loc: 'hien-vuon-ngo', cam: 'ext-vy-porch', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.42, action: 'reflect'}}},
    // s27: Người bạn nhắn hỏi: "Ngày nào cũng vậy thì ổn quá còn gì."
    'c02-s27': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK_REF},
    // s28: Định trả lời bằng tấm ảnh 4 cửa sổ sáng đèn. Rồi mở lịch tháng 3
    'c02-s28': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.35, action: 'reflect'}}},
    // s29: Có một tuần, từ thứ 2 đến thứ 5, chưa phòng nào có khách!
    'c02-s29': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK_REF},
  },

  // ------------------------ CHAPTER 3 (29 live shots) ------------------------
  c03: {
    // s01: Hạ giá ngày trống: 500k -> 350k qua kênh đặt
    'c03-s01': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s02: Còn phòng, đồ đã mua, nhà không mất tiền thuê. Để trống cũng chẳng thu được gì
    'c03-s02': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: VY_BED_REF},
    // s03: Có thêm người hỏi. Một đôi khách đặt giữa tuần ở 1 đêm rồi đi
    'c03-s03': {loc: 'hien-vuon-ngo', cam: 'ext-slope', cast: {khachNam: {posFrom: [8.4, slopeY(8.6), 8.6], posTo: [8.4, slopeY(5.6), 5.6], yaw: Math.PI, action: 'walk-suitcase'}, khachNu: {posFrom: [7.6, slopeY(9.2), 9.2], posTo: [7.6, slopeY(6.2), 6.2], yaw: Math.PI, action: 'walk'}}},
    // s04: Vẫn phải đón, kiểm phòng, thay đồ vải, làm lại phòng tắm
    'c03-s04': {loc: 'phong-ngu-homestay', cam: 'bed-bed-detail', cast: VY_BED_CLEAN},
    // s05: Thời gian dành cho căn phòng không ngắn hơn ngày bán giá thường
    'c03-s05': {loc: 'phong-ngu-homestay', cam: 'bed-window-pines', cast: VY_BED_REF},
    // s06: Mở khoản đối soát. 350k chưa phải số tiền mình được dùng hết
    'c03-s06': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s07: Trừ phí kênh, thuế, giặt dọn, điện nước -> còn ~180k
    'c03-s07': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s08: (tiếp) góp vào khoản cả tháng vẫn chi và công của mình
    'c03-s08': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_DESK_REF},
    // s09: Đón thêm lượt này vẫn tốt hơn để trống nếu không mất khách trả cao hơn
    'c03-s09': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK_REF},
    // s10: Không làm tháng 3 giống tháng 2. Thử giữ giá thấp thêm
    'c03-s10': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s11: Khách hỏi đỗ ô tô sát cửa không -> gửi ảnh lối vào -> chọn nơi khác
    'c03-s11': {loc: 'hien-vuon-ngo', cam: 'ext-slope', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.55, action: 'explain'}}},
    // s12: Nhóm muốn đi bộ xuống chợ; gia đình cần người lớn tuổi không leo dốc
    'c03-s12': {loc: 'hien-vuon-ngo', cam: 'ext-aerial', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.42, action: 'reflect'}}},
    // s13: Cuộc hỏi giá không kết thúc ở giá. Nhìn nhà gần trung tâm còn phòng
    'c03-s13': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.35, action: 'reflect'}}},
    // s14: (tiếp) giá chỉ nhỉnh hơn một chút
    'c03-s14': {loc: 'hien-vuon-ngo', cam: 'ext-balcony-up', cast: {vy: {pos: [-2.2, 6.36, -2.1], yaw: 0.25, action: 'reflect'}}},
    // s15: Không biết họ lời bao nhiêu, chi phí nào, chấp nhận rẻ bao lâu
    'c03-s15': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK_REF},
    // s16: Khách có quyền chọn sự tiện của họ
    'c03-s16': {loc: 'hien-vuon-ngo', cam: 'ext-vy-porch', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.42, action: 'reflect'}}},
    // s17: Cuối tháng bán 28 đêm phòng. Hơn 12 triệu doanh thu
    'c03-s17': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s18: Không đủ bù chi vận hành + thuế, chưa tính công bạn
    'c03-s18': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK_REF},
    // s19: Phần thiếu lấy từ tiền đệm để sẵn. Không phải cảnh vỡ nợ
    'c03-s19': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK_REF},
    // s20: Vẫn trả được người giặt, mua vật dụng và ăn cơm
    'c03-s20': {loc: 'bep-phong-khach', cam: 'int-wide-front', cast: VY_DUNG_BEP},
    // s21: Bận gần như mỗi ngày nhưng chưa tạo phần thu nhập bạn tưởng
    'c03-s21': {loc: 'bep-phong-khach', cam: 'int-dining-low', cast: {vy: {pos: [-2.4, 0, -2.0], yaw: 0.25, action: 'reflect'}}},
    // s22: Buổi chiều cất tấm biển giảm giá bên bàn tiếp khách
    'c03-s22': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_DESK},
    // s23: Cần biết mình giảm cho chuyến đi nào. Gọi lại vài người từng ở
    'c03-s23': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK_EXP},
    // s24: Một người nhớ góc vườn; một người cần chỗ ngủ gần điểm đón xe
    'c03-s24': {loc: 'hien-vuon-ngo', cam: 'ext-garden-mom', cast: {meThu: {pos: [-4.5, 1.60, 1.6], yaw: 0.45, action: 'reflect'}, vy: {pos: [1.2, 2.06, -2.5], yaw: -0.25, action: 'listen'}}},
    // s25: Người chưa quay lại Đà Lạt. Lời khen không tự biến thành lần đặt tiếp theo
    'c03-s25': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.35, action: 'reflect'}}},
    // s26: Rồi có tin nhắn của Quỳnh. Chị làm biên tập, muốn ở vài ngày trong tuần, làm việc buổi sáng
    'c03-s26': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s27: Chị không hỏi phòng nào chụp ảnh đẹp nhất. "Có bàn ngồi lâu được không? Ban ngày nhà có yên không?"
    'c03-s27': {loc: 'phong-ngu-homestay', cam: 'bed-desk-work', cast: {vy: {pos: [1.8, 0, -0.4], yaw: 0.55, action: 'reflect'}}},
    // s28: Nhìn chiếc bàn nhỏ đang đặt bình hoa. Lần đầu đo khoảng trống cho hai khuỷu tay
    'c03-s28': {loc: 'phong-ngu-homestay', cam: 'bed-outlet-insert', cast: {vy: {pos: [2.2, 0, -0.8], yaw: 0.55, action: 'inspect-piano'}}},
    // s29: (tiếp) đo khoảng trống cho hai khuỷu tay thay vì góc đặt máy chụp
    'c03-s29': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: {vy: {pos: [2.2, 0, -0.6], yaw: 0.45, action: 'inspect-piano'}}},
  },

  // ------------------------ CHAPTER 4 (42 live shots) ------------------------
  c04: {
    // s01: Quỳnh đặt 5 đêm tháng 4. Buổi đầu kê máy tính lên bàn, chuyển ghế 2 lần -> CALLOUT QUỲNH!
    'c04-s01': {loc: 'phong-ngu-homestay', cam: 'bed-desk-work', cast: QUYNH_WORK, callout: {id: 'quynh', name: 'QUỲNH', role: 'Biên tập viên · Ở 5 đêm', side: 'left'}},
    // s02: Ghế mây nhìn hợp nhưng tựa lưng không hợp buổi làm việc dài
    'c04-s02': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: {quynh: {pos: [3.2, 0, -0.6], yaw: -0.35, action: 'reflect'}, vy: {pos: [0.8, 0, 0.4], yaw: 0.65, action: 'listen'}}},
    // s03: Đổi chiếc ghế chắc hơn từ dưới nhà. Chị ngồi thử, cảm ơn, đóng cửa lại
    'c04-s03': {loc: 'phong-ngu-homestay', cam: 'bed-desk-work', cast: VY_QUYNH_BED},
    // s04: Đến chiều mẹ có 2 người bạn tới chơi. Họ nói chuyện dưới bếp
    'c04-s04': {loc: 'bep-phong-khach', cam: 'int-dining-low', cast: {meThu: {pos: [-2.4, 0, -2.0], yaw: 0.35, action: 'explain'}, khachNu: {pos: [-4.4, 0, -0.7], yaw: 1.25, action: 'listen'}, chiDung: {pos: [-1.0, 0, -0.2], yaw: -1.1, action: 'explain'}}},
    // s05: Đang làm phòng bên cạnh thì nhận tin của Quỳnh: tiếng nói vọng lên trong cuộc họp
    'c04-s05': {loc: 'phong-ngu-homestay', cam: 'bed-bed-detail', cast: {vy: {pos: [-0.2, 0, 0.2], yaw: 0.35, action: 'question'}}},
    // s06: Xuống cầu thang định nhờ nói nhỏ. Mẹ đứng dậy lấy thêm chén, nhường lối
    'c04-s06': {loc: 'bep-phong-khach', cam: 'int-wide-front', cast: {vy: {posFrom: [4.6, 0, 1.2], posTo: [2.6, 0, -0.4], action: 'walk'}, meThu: {pos: [-2.4, 0, -2.0], yaw: 0.55, action: 'explain'}, khachNu: {pos: [-4.4, 0, -0.7], yaw: 1.25, action: 'listen'}}},
    // s07: Mẹ đứng dậy lấy thêm chén rồi quay lại câu chuyện đang dở
    'c04-s07': {loc: 'bep-phong-khach', cam: 'int-closeup-mom', cast: {meThu: {pos: [-2.4, 0, -2.0], yaw: 0.35, action: 'explain'}, vy: {pos: [2.4, 0, -0.4], yaw: -0.85, action: 'reflect'}}},
    // s08: Bạn dừng ở cửa bếp. Đây không phải ba vị khách ồn ào ở sảnh khách sạn
    'c04-s08': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: {vy: {pos: [2.4, 0, -0.4], yaw: -0.85, action: 'reflect'}, meThu: {pos: [-2.4, 0, -2.0], yaw: 0.35, action: 'explain'}}},
    // s09: Tối ấy giải thích với Quỳnh nhà có sinh hoạt chung, không yên tuyệt đối cả ngày
    'c04-s09': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: VY_QUYNH_BED},
    // s10: Chị nói chỉ cần biết trước khoảng nào có tiếng động để thu xếp buổi gọi
    'c04-s10': {loc: 'phong-ngu-homestay', cam: 'bed-desk-work', cast: {vy: {pos: [0.8, 0, 0.5], yaw: 0.72, action: 'listen'}, quynh: {pos: [3.2, 0, -0.6], yaw: -0.85, action: 'explain'}}},
    // s11: Thử đóng cửa cùng chị, nghe lại từ hành lang, đổi chỗ bàn sang phía trong
    'c04-s11': {loc: 'phong-ngu-homestay', cam: 'bed-outlet-insert', cast: {vy: {pos: [1.8, 0, -0.8], yaw: 0.55, action: 'inspect-piano'}, quynh: {pos: [3.2, 0, -0.6], yaw: -0.75, action: 'listen'}}},
    // s12: Phần nào không sửa được bạn nói rõ. Quỳnh ở đủ 5 đêm
    'c04-s12': {loc: 'phong-ngu-homestay', cam: 'bed-window-pines', cast: QUYNH_WORK},
    // s13: Sáng chị rời đi, làm lại phòng rồi nhìn 5 ô liền nhau trên lịch (`LỊCH THÁNG 4 · QUỲNH Ở 5 ĐÊM`)
    'c04-s13': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK},
    // s14: Suốt lượt ở vẫn dọn theo giờ hẹn, bổ sung đồ dùng, xử lý tiếng ồn
    'c04-s14': {loc: 'phong-ngu-homestay', cam: 'bed-bed-detail', cast: VY_BED_CLEAN},
    // s15: Nhưng chỉ một lần đón khách, một lần làm lại phòng sau khi khách trả
    'c04-s15': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s16: Hai buổi sáng không có lượt thay khách, sửa tay nắm phòng bên, đi lấy đồ giặt trước giờ đông
    'c04-s16': {loc: 'bep-phong-khach', cam: 'int-kitchen-detail', cast: VY_DUNG_BEP},
    // s17: Chưa bớt chờ tin nhắn; ít nhất không phải ngày nào cũng bắt đầu bằng tháo ga
    'c04-s17': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK_REF},
    // s18: Quỳnh gửi đường dẫn cho một người bạn kèm lời nhắn riêng về con dốc và giờ sinh hoạt
    'c04-s18': {loc: 'hien-vuon-ngo', cam: 'ext-slope', cast: {quynh: {posFrom: [8.4, slopeY(4.5), 4.5], posTo: [8.4, slopeY(7.8), 7.8], yaw: 0, action: 'walk-suitcase'}, vy: {pos: [1.2, 2.06, -2.5], yaw: 0.45, action: 'explain'}}},
    // s19: Không giới thiệu như văn phòng hoàn hảo giữa đồi thông. Người ấy không đặt
    'c04-s19': {loc: 'hien-vuon-ngo', cam: 'ext-aerial', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.35, action: 'reflect'}}},
    // s20: Một người khác đặt 3 đêm. Bạn sửa phần giới thiệu lần nữa
    'c04-s20': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s21: Không dùng "yên tĩnh tuyệt đối", không hứa thấy sương từ mọi phòng
    'c04-s21': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s22: Ghi phòng nào sáng hơn, phòng nào gần lối sinh hoạt, không cần đi bộ xuống chợ
    'c04-s22': {loc: 'phong-ngu-homestay', cam: 'bed-window-pines', cast: VY_BED_REF},
    // s23: Có người đọc xong sẽ bỏ qua. Chấp nhận việc ấy trước khi họ chuyển tiền
    'c04-s23': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_DESK_REF},
    // s24: Trong tháng 5 và tháng 6, nhà có thêm lượt ở 3, 4 đêm
    'c04-s24': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.35, action: 'explain'}, khachNam: {pos: [-2.2, 6.36, -2.1], yaw: 0.2, action: 'reflect'}}},
    // s25: Không phải ai cũng tới làm việc. Đôi vợ chồng đi bộ từ sáng sớm, về trước khi mưa
    'c04-s25': {loc: 'hien-vuon-ngo', cam: 'ext-slope', cast: {khachNam: {posFrom: [8.6, slopeY(9.0), 9.0], posTo: [8.6, slopeY(5.6), 5.6], yaw: Math.PI, action: 'walk'}, khachNu: {posFrom: [7.6, slopeY(9.4), 9.4], posTo: [7.6, slopeY(6.0), 6.0], yaw: Math.PI, action: 'walk'}}},
    // s26: Hai người bạn đọc sách đi ăn. Gia đình hỏi thuê cuối tuần chọn chỗ khác vì không có sân nướng thịt
    'c04-s26': {loc: 'hien-vuon-ngo', cam: 'ext-vy-porch', cast: {khachNu: {pos: [-0.8, 2.06, -2.4], yaw: 0.35, action: 'reflect'}, quynh: {pos: [1.4, 2.06, -2.5], yaw: -0.35, action: 'reflect'}}},
    // s27: (tiếp) vì bạn không có sân cho cả nhóm nướng thịt
    'c04-s27': {loc: 'hien-vuon-ngo', cam: 'ext-garden-mom', cast: {vy: {pos: [-2.2, 2.06, -2.5], yaw: 0.25, action: 'reflect'}, meThu: {pos: [-4.5, 1.60, 1.6], yaw: 0.55, action: 'reflect'}}},
    // s28: Vẫn bán đêm cuối tuần như trước. Dành một số phòng ngày thường cho gói ở lâu
    'c04-s28': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK},
    // s29: Không mở giá thấp dịp lễ. Khách muốn kéo gói qua cuối tuần, bạn giải thích chênh lệch
    'c04-s29': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK_EXP},
    // s30: (tiếp) giải thích phần chênh lệch trước khi xác nhận
    'c04-s30': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s31: Họ rút ngắn chuyến đi. Để họ rút, không tự tính thêm 2 đêm chưa ai mua
    'c04-s31': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_DESK_REF},
    // s32: Khách ở lâu vẫn mua đồ dùng, giặt khăn, chăm khu chung
    'c04-s32': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: VY_BED_CLEAN},
    // s33: Khoảng rảnh hơn không làm hóa đơn tự giảm. Theo dõi thêm chưa mở cả 4 phòng
    'c04-s33': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s34: (tiếp) chưa mở gói này cho toàn bộ 4 phòng
    'c04-s34': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK_REF},
    // s35: Chị Dung thống nhất lịch nhận đồ. Phân biệt buổi làm khu chung đã hẹn với dọn phát sinh
    'c04-s35': {loc: 'bep-phong-khach', cam: 'int-wide-front', cast: VY_DUNG_BEP},
    // s36: (tiếp) để cuối tháng không bất ngờ gọi thêm bao nhiêu lần
    'c04-s36': {loc: 'bep-phong-khach', cam: 'int-kitchen-detail', cast: {vy: {pos: [2.6, 0, -2.5], yaw: 0.45, action: 'write'}, chiDung: {pos: [4.8, 0, -2.8], yaw: -0.55, action: 'explain'}}},
    // s37: Khi có khoảng trống làm việc trước đây chỉ phát hiện lúc khách phàn nàn: thử tay nắm, vòi sen, rèm
    'c04-s37': {loc: 'phong-ngu-homestay', cam: 'bed-bed-detail', cast: VY_BED_CLEAN},
    // s38: (tiếp) thử tay nắm, kiểm vòi sen, kéo chiếc rèm tới hết đường ray
    'c04-s38': {loc: 'phong-ngu-homestay', cam: 'bed-outlet-insert', cast: {vy: {pos: [1.8, 0, -1.2], yaw: 0.45, action: 'inspect-piano'}}},
    // s39: Một chiều tháng 6 ngồi ngoài hiên cùng bố mẹ. Khách đã ra ngoài, phòng xong
    'c04-s39': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: FAM_PORCH},
    // s40: Không phải trở lại Nha Trang cuối kỳ nghỉ; đây là nơi làm việc và sống
    'c04-s40': {loc: 'hien-vuon-ngo', cam: 'ext-garden-mom', cast: {vy: {pos: [0.4, 2.06, -2.4], yaw: -0.25, action: 'reflect'}, bo: {pos: [-2.4, 2.06, -2.5], yaw: 0.25, action: 'reflect'}, meThu: {pos: [-4.5, 1.60, 1.6], yaw: 0.55, action: 'explain'}}},
    // s41: Mẹ nhờ chuyển chậu cây vào chỗ râm. Lúc cúi xuống thấy mặt tường phía sau sát đất đã sẫm!
    'c04-s41': {loc: 'phong-sat-vuon-am', cam: 'am-stain-closeup', cast: {vy: {pos: [-1.8, 0, -1.6], yaw: -0.45, action: 'inspect-piano'}}},
    // s42: Vệt ấy không nằm trong bất kỳ bức ảnh phòng nào bạn đăng!
    'c04-s42': {loc: 'phong-sat-vuon-am', cam: 'am-wide-rain', cast: {vy: {pos: [-1.6, 0, -1.2], yaw: -0.45, action: 'reflect'}}},
  },

  // ------------------------ CHAPTER 5 (30 live shots) ------------------------
  c05: {
    // s01: Sang tháng 7, mùi ẩm trong căn phòng sát vườn rõ hơn sau những ngày mưa
    'c05-s01': {loc: 'phong-sat-vuon-am', cam: 'am-wide-rain', cast: {vy: {pos: [-1.4, 0, 0.2], yaw: -0.35, action: 'reflect'}}},
    // s02: Mở cửa, thay đồ vải, kiểm phía sau tủ. Sáng hôm sau mùi vẫn còn
    'c05-s02': {loc: 'phong-sat-vuon-am', cam: 'am-stain-closeup', cast: {vy: {pos: [-1.8, 0, -1.4], yaw: -0.45, action: 'inspect-piano'}}},
    // s03: Khách vừa trả phòng nhắn lại chăn khô nhưng phòng có mùi khó chịu
    'c05-s03': {loc: 'phong-sat-vuon-am', cam: 'am-high-left', cast: {vy: {pos: [0.6, 0, -0.4], yaw: -0.55, action: 'question'}}},
    // s04: Gọi người thợ tới xem, dừng nhận lượt mới. Đã sửa phần nhìn thấy trước khi mở cửa
    'c05-s04': {loc: 'phong-sat-vuon-am', cam: 'am-wide-rain', cast: VY_THO_AM},
    // s05: Bây giờ người thợ phải tìm và xử lý đường nước thấm, kiểm chỗ bị che
    'c05-s05': {loc: 'phong-sat-vuon-am', cam: 'am-stain-closeup', cast: {thoSua: {pos: [-3.1, 0, -2.8], yaw: 0.15, action: 'inspect-piano'}, vy: {pos: [-1.2, 0, -0.8], yaw: -0.65, action: 'listen'}}},
    // s06: Không thể hẹn khách xịt thơm rồi tối ổn. Lịch có thêm ô bị khóa (`LỊCH THÁNG 7 · KHÓA P1`)
    'c05-s06': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK},
    // s07: Một phòng không nhận khách 12 đêm. Ba phòng kia đổi giờ làm để sửa không chen khách nghỉ
    'c05-s07': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s08: (tiếp) việc sửa không chen vào lúc khách đang nghỉ
    'c05-s08': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: {vy: {pos: [0.2, 0, -0.2], yaw: 0.35, action: 'reflect'}}},
    // s09: Ngày trước cố lấp chỗ trống, bây giờ tự giữ một phòng trống
    'c05-s09': {loc: 'phong-sat-vuon-am', cam: 'am-plaque-side', cast: {vy: {pos: [1.4, 0, -1.0], yaw: -0.45, action: 'reflect'}}},
    // s10: Khoản sửa 12 triệu + thiết bị kiểm soát ẩm và đồ 8 triệu
    'c05-s10': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s11: Tiền không cạn, chỉ trở thành dây điện, vật liệu, thiết bị
    'c05-s11': {loc: 'phong-sat-vuon-am', cam: 'am-dehum-insert', cast: {vy: {pos: [0.8, 0, -1.2], yaw: -0.35, action: 'inspect-piano'}}},
    // s12: (tiếp) thứ không thể dùng trả bữa ăn tối của bạn
    'c05-s12': {loc: 'bep-phong-khach', cam: 'int-dining-low', cast: {vy: {pos: [-2.4, 0, -2.0], yaw: 0.25, action: 'reflect'}}},
    // s13: Đầu năm có người hỏi đầu tư góc chụp ngoài vườn. Đã lưu mẫu bàn ghế đẹp
    'c05-s13': {loc: 'hien-vuon-ngo', cam: 'ext-garden-mom', cast: {vy: {pos: [-2.0, 2.06, -2.2], yaw: 0.25, action: 'reflect'}}},
    // s14: Tháng này xóa khỏi danh sách mua. Mẹ ra nhìn chỗ tường đang mở. Không hỏi bao giờ hoàn vốn
    'c05-s14': {loc: 'phong-sat-vuon-am', cam: 'am-high-left', cast: {vy: {pos: [-1.2, 0, 0.2], yaw: -0.55, action: 'listen'}, meThu: {pos: [-2.8, 0, -1.8], yaw: 0.45, action: 'explain'}}},
    // s15: Bà hỏi có cần chuyển chậu cây không. Bạn cùng mẹ dời chúng sang bên
    'c05-s15': {loc: 'hien-vuon-ngo', cam: 'ext-garden-mom', cast: {meThu: {pos: [-4.5, 1.60, 1.6], yaw: 0.55, action: 'explain'}, vy: {pos: [-2.8, 1.60, 1.8], yaw: -0.55, action: 'inspect-piano'}}},
    // s16: Lần đầu chịu ngồi xem nước chảy về đâu lúc trời mưa lớn
    'c05-s16': {loc: 'hien-vuon-ngo', cam: 'ext-slope', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.55, action: 'reflect'}, meThu: {pos: [-2.2, 2.06, -2.5], yaw: 0.35, action: 'reflect'}}},
    // s17: (tiếp) thay vì chỉ nhìn xem ảnh ngoài vườn có còn đẹp không
    'c05-s17': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.35, action: 'reflect'}, meThu: {pos: [-2.2, 2.06, -2.5], yaw: 0.35, action: 'reflect'}}},
    // s18: Thợ xong việc chưa bán ngay. Theo dõi, kiểm và tự ngủ ở đó
    'c05-s18': {loc: 'phong-sat-vuon-am', cam: 'am-wide-rain', cast: {vy: {pos: [0.4, 0, -0.4], yaw: -0.35, action: 'inspect-piano'}, thoSua: {posFrom: [-2.2, 0, -1.0], posTo: [-4.0, 0, 1.4], action: 'walk'}}},
    // s19: Đêm đầu nghe nước từ mái; đêm sau để ý chỗ cửa khó khép
    'c05-s19': {loc: 'phong-sat-vuon-am', cam: 'am-plaque-side', cast: {vy: {pos: [1.6, 0, -1.4], yaw: -0.45, action: 'reflect'}}},
    // s20: Dòng "cơ sở vật chất" nay nằm cạnh giường mình. Phòng mở lại
    'c05-s20': {loc: 'phong-ngu-homestay', cam: 'bed-bed-detail', cast: VY_BED_CLEAN},
    // s21: Báo đúng việc đã làm cho khách từng phản ánh, không nhờ đổi nhận xét
    'c05-s21': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s22: Người ấy trả lời cảm ơn. Không biết họ có trở lại không
    'c05-s22': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_DESK_REF},
    // s23: Tháng 7 phần còn lại không đủ bù vận hành, sửa chữa và thuế
    'c05-s23': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s24: (tiếp) vận hành, sửa chữa và khoản dành cho thuế
    'c05-s24': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK_REF},
    // s25: Thiết bị mua thêm lấy phần tiền khác. Những tháng khá trước đó giúp qua đợt này
    'c05-s25': {loc: 'phong-sat-vuon-am', cam: 'am-dehum-insert', cast: {vy: {pos: [0.8, 0, -1.2], yaw: -0.35, action: 'reflect'}}},
    // s26: Không phải mỗi tháng xấu có quỹ dự phòng mới. Tháng 8 khách khá hơn
    'c05-s26': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.42, action: 'explain'}, khachNu: {pos: [-1.4, 2.06, -2.4], yaw: 0.35, action: 'listen'}}},
    // s27: Đưa tiền trở lại quỹ từng lượt một. Tủ mới không xuất hiện. Phòng kiểm kỹ hơn
    'c05-s27': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: VY_BED_CLEAN},
    // s28: Đêm khóa tháng 7 không trở lại. Một chiều nhận lời hỏi thuê trọn nhà mùa cuối năm
    'c05-s28': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK_REF},
    // s29: (tiếp) lời hỏi từ một nhóm muốn thuê trọn nhà trong mùa cuối năm
    'c05-s29': {loc: 'hien-vuon-ngo', cam: 'ext-aerial', cast: FAM_PORCH},
    // s30: Họ thích khoảng sân, dùng chung bếp, trả cao hơn thuê lẻ. Bạn chưa trả lời ngay
    'c05-s30': {loc: 'hien-vuon-ngo', cam: 'ext-vy-porch', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.42, action: 'reflect'}}},
  },

  // ------------------------ CHAPTER 6 (33 live shots) ------------------------
  c06: {
    // s01: Tháng 9, đôi khách hủy chuyến đúng thời hạn hoàn tiền. Trả lại khoản đã chuyển
    'c06-s01': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s02: Không tranh cãi. Chọn điều kiện linh hoạt để người mới dễ đặt hơn
    'c06-s02': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s03: Đêm ấy không có người mua lại. Nhìn điều khoản từng gửi ở khách sạn cũ
    'c06-s03': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK_REF},
    // s04..s05: B&W FLASHBACK — ĐIỀU KHOẢN KHÁCH SẠN CŨ NHA TRANG!
    'c06-s04': {loc: 'khach-san-nha-trang', cam: 'ht-pms-screen', monochrome: true, flashBadgeText: 'HỒI ỨC · ĐIỀU KHOẢN KHÁCH SẠN CŨ', cast: {vy: {pos: [0.95, 0, -1.85], yaw: -0.35, action: 'reflect'}}},
    'c06-s05': {loc: 'khach-san-nha-trang', cam: 'ht-closeup-vy', monochrome: true, flashBadgeText: 'HỒI ỨC · ĐIỀU KHOẢN KHÁCH SẠN CŨ', cast: {vy: {pos: [0.95, 0, -1.85], yaw: -0.15, action: 'question'}}},
    // s06: Return to Da Lat color: ngày cũ đi qua, đêm khác lại phải giữ chỗ nếu đổi miễn phí
    'c06-s06': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK_REF},
    // s07: Hiểu thêm cái giá lời đồng ý. Chưa muốn biến thay đổi thành lỗi khách
    'c06-s07': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_DESK_REF},
    // s08: Thử hai lựa chọn: giá thấp hơn hủy chặt; giá cao hơn linh hoạt
    'c06-s08': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s09: (tiếp) giá cao hơn nếu cần linh hoạt
    'c06-s09': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK},
    // s10: Viết rõ trước thanh toán, giữ điều kiện đã hứa với người đặt trước
    'c06-s10': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s11: Người chọn linh hoạt; người nói đợi sát ngày rồi tính
    'c06-s11': {loc: 'phong-ngu-homestay', cam: 'bed-desk-work', cast: {vy: {pos: [3.0, 0, -0.5], yaw: -0.35, action: 'reflect'}}},
    // s12: Không có cách nào vừa chắc khách đến vừa không ai chịu rủi ro
    'c06-s12': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_DESK_REF},
    // s13: Chưa chốt thì chưa tính tiền vào tháng tới. Nhóm thuê trọn nhà gọi lại
    'c06-s13': {loc: 'hien-vuon-ngo', cam: 'ext-aerial', cast: FAM_PORCH},
    // s14: Họ nói tự lo ăn uống, chủ nhà đi chơi 2 đêm
    'c06-s14': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.42, action: 'listen'}, bo: {pos: [-2.4, 2.06, -2.6], yaw: 0.25, action: 'reflect'}}},
    // s15: Hỏi cụ thể giờ sinh hoạt, số người và không gian muốn dùng
    'c06-s15': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK_EXP},
    // s16: Họ cần đúng thứ bạn không bán: căn nhà không có người khác. Đem chuyện xuống bếp
    'c06-s16': {loc: 'bep-phong-khach', cam: 'int-wide-front', cast: VY_MOM_BEP},
    // s17: Mẹ đang chia cành cây vừa tỉa. Nghe xong hỏi: "Bố mẹ đi đâu?"
    'c06-s17': {loc: 'bep-phong-khach', cam: 'int-closeup-mom', cast: {meThu: {pos: [-2.4, 0, -2.0], yaw: 0.45, action: 'question'}, vy: {pos: [4.1, 0, -0.35], yaw: -0.55, action: 'listen'}}},
    // s18: Định nói ở nhờ nhà cô -> nhìn phần lịch gia đình vẫn để trống từ đầu
    'c06-s18': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_MOM_BEP},
    // s19: Hai đêm giá tốt không làm bạn có thêm quyền với căn phòng bố mẹ
    'c06-s19': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_MOM_BEP},
    // s20: Những vị khách thuê lẻ đã nhận trước không thể bị chuyển đi vì khoản cao hơn
    'c06-s20': {loc: 'bep-phong-khach', cam: 'int-dining-low', cast: {meThu: {pos: [-2.4, 0, -2.0], yaw: 0.35, action: 'reflect'}, vy: {pos: [1.0, 0, -1.2], yaw: -0.75, action: 'reflect'}}},
    // s21: Trả lời nhóm nhà không nhận nguyên căn, gửi phạm vi 4 phòng. Họ chọn nơi khác
    'c06-s21': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK_EXP},
    // s22: Không được bù ngay bằng khách tốt hơn. Có đêm vẫn trống phòng
    'c06-s22': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.35, action: 'reflect'}}},
    // s23: Kiểm lại những lời mời nhỏ hơn: cùng ăn tối, đi chợ, trò chuyện khuya
    'c06-s23': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s24: (tiếp) có thể làm khi muốn, không ghi như phần chắc chắn kèm giá phòng
    'c06-s24': {loc: 'bep-phong-khach', cam: 'int-dining-low', cast: {vy: {pos: [0.6, 0, -1.2], yaw: -0.75, action: 'explain'}, meThu: {pos: [-2.4, 0, -2.0], yaw: 0.35, action: 'listen'}}},
    // s25: Mẹ có hôm vẫn mang ra ít trái cây cho khách. Để đó là việc mẹ chọn làm
    'c06-s25': {loc: 'hien-vuon-ngo', cam: 'ext-garden-mom', cast: {meThu: {pos: [-4.2, 1.60, 1.6], yaw: 0.55, action: 'explain'}, khachNu: {pos: [-1.8, 2.06, -2.2], yaw: -0.35, action: 'listen'}}},
    // s26: Tháng 10, tháng 11 lượt ở ngày thường trở lại chậm
    'c06-s26': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK},
    // s27: Một số khách cũ, một số qua kênh đặt, một số hỏi trực tiếp
    'c06-s27': {loc: 'hien-vuon-ngo', cam: 'ext-slope', cast: {khachNu: {posFrom: [8.4, slopeY(8.4), 8.4], posTo: [8.4, slopeY(5.6), 5.6], yaw: Math.PI, action: 'walk-suitcase'}, vy: {pos: [1.2, 2.06, -2.5], yaw: 0.45, action: 'explain'}}},
    // s28: Không bỏ bên nhận đặt phòng vì trả phí; họ đưa tới người chưa từng nghe tên nhà
    'c06-s28': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s29: Chỉ đối chiếu mỗi lượt đặt thực sự để lại bao nhiêu, kể cả thời gian tự tìm khách
    'c06-s29': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s30: Một buổi chiều rời nhà đi gặp bạn cũ. Kiểm phòng xong; khách tới sau giờ về
    'c06-s30': {loc: 'hien-vuon-ngo', cam: 'ext-vy-porch', cast: {vy: {posFrom: [1.2, 2.06, -2.5], posTo: [4.2, 1.60, 1.8], action: 'walk'}}},
    // s31: Chị Dung làm phần khu chung đúng lịch đã hẹn
    'c06-s31': {loc: 'bep-phong-khach', cam: 'int-kitchen-detail', cast: {chiDung: {posFrom: [3.2, 0, -2.6], posTo: [5.0, 0, -2.6], action: 'walk'}}},
    // s32: Kiểm điện thoại một lần ở quán rồi cất đi. Hai tiếng ra ngoài không làm doanh thu tăng
    'c06-s32': {loc: 'hien-vuon-ngo', cam: 'ext-balcony-up', cast: {vy: {pos: [-2.2, 6.36, -2.1], yaw: 0.20, action: 'reflect'}}},
    // s33: Nhận ra mở homestay để sống ở Đà Lạt, nhưng có tuần chưa đi xa hơn chỗ giao đồ giặt
    'c06-s33': {loc: 'hien-vuon-ngo', cam: 'ext-aerial', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.35, action: 'reflect'}, meThu: {pos: [-4.5, 1.60, 1.6], yaw: 0.55, action: 'reflect'}}},
  },

  // ------------------------ CHAPTER 7 (34 live shots) ------------------------
  c07: {
    // s01: Cuối năm lịch đặt dày hơn. Một đôi khách tới đã đọc kỹ đường vào
    'c07-s01': {loc: 'hien-vuon-ngo', cam: 'ext-aerial', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.45, action: 'explain'}, khachNam: {pos: [8.4, slopeY(8.4), 8.4], yaw: Math.PI, action: 'walk-suitcase'}, khachNu: {pos: [7.5, slopeY(9.0), 9.0], yaw: Math.PI, action: 'walk'}}},
    // s02: Dựng xe đúng chỗ, kéo vali lên dốc và hỏi phòng của mình ở phía nào
    'c07-s02': {loc: 'hien-vuon-ngo', cam: 'ext-slope', cast: {khachNam: {posFrom: [8.5, slopeY(9.0), 9.0], posTo: [8.5, slopeY(5.6), 5.6], yaw: Math.PI, action: 'walk-suitcase'}, khachNu: {posFrom: [7.6, slopeY(9.5), 9.5], posTo: [7.6, slopeY(6.1), 6.1], yaw: Math.PI, action: 'walk'}, vy: {pos: [1.2, 2.06, -2.5], yaw: 0.55, action: 'explain'}}},
    // s03: Không phải giải thích lại nhà này có bố mẹ đang sống
    'c07-s03': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.35, action: 'explain'}, bo: {pos: [-2.4, 2.06, -2.6], yaw: 0.22, action: 'reflect'}, meThu: {pos: [-4.5, 1.60, 1.6], yaw: 0.55, action: 'reflect'}}},
    // s04: Buổi sáng họ ngồi ngoài hiên, đi chơi rồi trở về
    'c07-s04': {loc: 'hien-vuon-ngo', cam: 'ext-vy-porch', cast: {khachNam: {pos: [-0.8, 2.06, -2.4], yaw: 0.45, action: 'explain'}, khachNu: {pos: [0.8, 2.06, -2.5], yaw: -0.35, action: 'listen'}}},
    // s05: Không có chuyện gì đặc biệt xảy ra. Một phần công việc mất cả năm để làm cho bình thường
    'c07-s05': {loc: 'hien-vuon-ngo', cam: 'ext-garden-mom', cast: {vy: {pos: [0.6, 2.06, -2.5], yaw: 0.35, action: 'reflect'}, meThu: {pos: [-4.5, 1.60, 1.6], yaw: 0.55, action: 'reflect'}}},
    // s06: Tổng hợp đêm khách thực sự ở. Cả năm tiền phòng gần 300 triệu
    'c07-s06': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s07: Một phần chờ kênh đặt chuyển. Tiền tháng 1 năm sau chưa nằm trong đó
    'c07-s07': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s08: (tiếp) bạn còn nợ họ những đêm ở
    'c07-s08': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK},
    // s09: Sau vận hành, sửa phòng, dự phòng thuế còn hơn 90 triệu
    'c07-s09': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s10: Chưa trừ công bạn hay hao mòn đồ. Đã rút 60 triệu để sống cả năm
    'c07-s10': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_DESK_REF},
    // s11: (tiếp) chưa để dành thêm tiền riêng như dự định
    'c07-s11': {loc: 'bep-phong-khach', cam: 'int-dining-low', cast: {vy: {pos: [-2.4, 0, -2.0], yaw: 0.25, action: 'reflect'}}},
    // s12: Thiết bị mua thêm trả từ tiền kinh doanh. Giữ tiền khách ứng trước & nhà cung cấp
    'c07-s12': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK},
    // s13: Phần dùng được trong tài khoản vận hành còn gần 100 triệu (so với 80tr lúc mở cửa)
    'c07-s13': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: VY_DESK},
    // s14: Đó vẫn là tiền để căn nhà đón những lượt khách tiếp theo
    'c07-s14': {loc: 'bep-phong-khach', cam: 'int-wide-front', cast: VY_DESK_REF},
    // s15: 60 triệu đã dùng sống không tính thêm thành vốn thu hồi
    'c07-s15': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: VY_DESK_REF},
    // s16: Bốn phòng còn giường, đệm, rèm, thiết bị. Tiền sửa nằm trong nhà bố mẹ
    'c07-s16': {loc: 'phong-ngu-homestay', cam: 'bed-wide-right', cast: VY_BED_REF},
    // s17: (tiếp) nếu dừng chưa biết bán lại đồ bao nhiêu
    'c07-s17': {loc: 'phong-ngu-homestay', cam: 'bed-window-pines', cast: VY_BED_REF},
    // s18: Nhà chưa bao giờ là tài sản mua bằng vốn kinh doanh. Đánh dấu buổi nhận tin, kiểm phòng...
    'c07-s18': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: FAM_PORCH},
    // s19: (tiếp) chờ khách, gọi thợ, đi mua đồ và đối soát
    'c07-s19': {loc: 'bep-phong-khach', cam: 'int-kitchen-detail', cast: VY_DUNG_BEP},
    // s20: Có ngày không đón ai vẫn phải chăm nhà. Nếu thuê người làm thay hay thuê cả nhà thì khác
    'c07-s20': {loc: 'phong-ngu-homestay', cam: 'bed-bed-detail', cast: VY_BED_CLEAN},
    // s21: (tiếp) số tiền còn lại sẽ khác
    'c07-s21': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK_REF},
    // s22: Không dòng tính nào trả lại buổi tối đã dùng. Cũng không dòng nào ghi khách cũ gọi tên mẹ
    'c07-s22': {loc: 'hien-vuon-ngo', cam: 'ext-garden-mom', cast: {meThu: {pos: [-4.4, 1.60, 1.6], yaw: 0.55, action: 'explain'}, khachNu: {pos: [-2.2, 1.60, 1.8], yaw: -0.45, action: 'listen'}}},
    // s23: Hay những buổi ăn cơm cùng bố sau nhiều năm ở xa
    'c07-s23': {loc: 'bep-phong-khach', cam: 'int-dining-low', cast: FAM_BEP},
    // s24: Đem kết quả nói với bố mẹ. Không dùng tháng Tết thuyết phục, không chỉ kể tháng sửa phòng
    'c07-s24': {loc: 'bep-phong-khach', cam: 'int-wide-front', cast: FAM_BEP},
    // s25: Một năm có cả hai. Tiền sinh hoạt tự lo được, tiết kiệm riêng chưa có thêm
    'c07-s25': {loc: 'bep-phong-khach', cam: 'int-closeup-vy', cast: {vy: {pos: [4.1, 0, -0.35], yaw: -0.55, action: 'explain'}, meThu: {pos: [-2.4, 0, -2.0], yaw: 0.35, action: 'listen'}, bo: {pos: [-4.4, 0, -0.7], yaw: 1.25, action: 'listen'}}},
    // s26: Nhà đã có người tìm đến vì cách nó vận hành. Muốn làm tiếp phải giữ điều ấy
    'c07-s26': {loc: 'bep-phong-khach', cam: 'int-reverse-vy', cast: FAM_BEP},
    // s27: (tiếp) mà không lấy thời gian của mọi người làm chi phí bằng không
    'c07-s27': {loc: 'bep-phong-khach', cam: 'int-closeup-mom', cast: FAM_BEP},
    // s28: Mẹ hỏi năm sau có ngày nào cả nhà đi thăm cô không. Bạn mở lịch
    'c07-s28': {loc: 'bep-phong-khach', cam: 'int-dining-low', cast: {vy: {pos: [0.6, 0, -1.2], yaw: -0.85, action: 'listen'}, meThu: {pos: [-2.4, 0, -2.0], yaw: 0.35, action: 'question'}, bo: {pos: [-4.4, 0, -0.7], yaw: 1.25, action: 'listen'}}},
    // s29: Những ngày đã nhận khách phải giữ. Còn một khoảng 3 ngày chưa bán giữa tuần (`LỊCH NĂM SAU · KHÓA 3 NGÀY`)
    'c07-s29': {loc: 'bep-phong-khach', cam: 'int-calendar-insert', cast: VY_DESK},
    // s30: Khóa 4 phòng khoảng đó trước khi nhận đặt chỗ. Chị Dung hẹn lịch chăm khu chung riêng
    'c07-s30': {loc: 'bep-phong-khach', cam: 'int-wide-front', cast: VY_DUNG_BEP},
    // s31: Chưa biết vừa bỏ qua bao nhiêu tiền, hay mở bán có ai mua không
    'c07-s31': {loc: 'bep-phong-khach', cam: 'int-ledger-top', cast: VY_DESK_REF},
    // s32: Chỉ biết lần này cả nhà sẽ đi cùng nhau, không phải một người ở lại chờ điện thoại
    'c07-s32': {loc: 'hien-vuon-ngo', cam: 'ext-porch-hero', cast: FAM_PORCH},
    // s33: Ngoài hiên khách hỏi đường về. Bạn chỉ chỗ rẽ, nhắc đoạn dốc, nhìn họ đi qua cổng
    'c07-s33': {loc: 'hien-vuon-ngo', cam: 'ext-slope', cast: {vy: {pos: [1.2, 2.06, -2.5], yaw: 0.55, action: 'explain'}, khachNam: {posFrom: [8.4, slopeY(4.4), 4.4], posTo: [8.4, slopeY(8.2), 8.2], yaw: 0, action: 'walk-suitcase'}, khachNu: {posFrom: [7.5, slopeY(4.8), 4.8], posTo: [7.5, slopeY(8.6), 8.6], yaw: 0, action: 'walk'}}},
    // s34: Căn nhà vẫn có khách. Ba ngày trên lịch năm sau, nó sẽ chỉ là nhà.
    'c07-s34': {loc: 'hien-vuon-ngo', cam: 'ext-aerial', cast: FAM_PORCH},
  },
};

function blinkWave(t, period, phase) {
  const local = ((t + phase) % period + period) % period;
  if (local > 0.17) return 0;
  return Math.sin((local / 0.17) * Math.PI);
}

function talkPulse(t, isTalking, idx) {
  if (!isTalking) return false;
  return Math.sin(t * 7.8 + idx * 1.3) + 0.5 * Math.sin(t * 13.1 + idx) > 0.12;
}

function buildExpression(id, tLive, action, isTalking, moodArc, idx) {
  const period = 3.8 + (id.charCodeAt(0) % 5) * 0.35;
  const phase = (id.length * 1.17 + idx * 0.53) % period;
  const blink = blinkWave(tLive, period, phase);

  let squint = 0.08;
  let gazeX = Math.sin(tLive * 0.45 + idx) * 0.28;
  let gazeY = 0;
  let mouthShape = 'neutral';
  let browTiltL = 0;
  let browTiltR = 0;
  let browLiftL = 0;
  let browLiftR = 0;

  if (action === 'write' || action === 'work-laptop' || action === 'inspect-piano') {
    squint = 0.16; gazeY = -0.52; mouthShape = 'neutral'; browTiltL = -0.05; browTiltR = 0.05;
  } else if (action === 'question') {
    gazeY = 0.06;
    mouthShape = talkPulse(tLive, isTalking, idx) ? 'talk' : 'concern';
    browTiltL = 0.12; browTiltR = -0.16; browLiftL = 0.036; browLiftR = -0.005;
  } else if (action === 'reflect') {
    squint = 0.26; gazeY = -0.22;
    mouthShape = (moodArc === 'resolved' || moodArc === 'warm' || moodArc === 'hopeful') ? 'smile' : 'pursed';
    browTiltL = -0.09; browTiltR = 0.09;
  } else if (action === 'explain') {
    mouthShape = talkPulse(tLive, isTalking, idx) ? 'talk' : (moodArc === 'strained' || moodArc === 'tense' ? 'concern' : 'smile');
    browLiftL = 0.018; browLiftR = 0.016;
  } else if (action === 'listen') {
    mouthShape = moodArc === 'strained' ? 'concern' : (idx % 2 === 0 ? 'smile' : 'neutral');
  } else if (action === 'walk' || action === 'walk-suitcase') {
    mouthShape = 'neutral'; gazeY = 0.08;
  }
  return {blink, squint, gazeX, gazeY, mouthShape, browTiltL, browTiltR, browLiftL, browLiftR};
}

function getRevealStage(cid) {
  if (cid === 'c01' || cid === 'c02' || cid === 'c07') {
    return {
      loc: 'hien-vuon-ngo',
      cast: {
        vy: {pos: [1.2, 2.06, -2.5], yaw: 0.42, action: 'explain'},
        meThu: {pos: [-4.5, 1.60, 1.6], yaw: 0.55, action: 'reflect'},
        quynh: {pos: [-2.2, 6.36, -2.1], yaw: 0.18, action: 'reflect'},
        khachNu: {pos: [8.4, slopeY(7.4), 7.4], yaw: -2.7, action: 'walk-suitcase'},
      },
    };
  }
  if (cid === 'c04') return {loc: 'phong-ngu-homestay', cast: QUYNH_WORK};
  if (cid === 'c05') return {loc: 'phong-sat-vuon-am', cast: VY_THO_AM};
  return {loc: 'bep-phong-khach', cast: VY_MOM_BEP};
}

export function evaluate(frame, timeline) {
  const fps = timeline.fps || 30;
  let shotIdx = timeline.shots.findIndex(s => frame >= s.start_frame && frame < s.end_frame);
  if (shotIdx < 0) shotIdx = timeline.shots.length - 1;
  const shot = timeline.shots[shotIdx];
  const cid = timeline.chapter || shot.chapter || 'c01';
  const meta = CHAPTER_META[cid] || CHAPTER_META.c01;

  const shotDurFrames = Math.max(1, shot.end_frame - shot.start_frame);
  const shotDurSec = shotDurFrames / fps;
  const localSec = (frame - shot.start_frame) / fps;
  const uLinear = Math.max(0, Math.min(1, (frame - shot.start_frame) / shotDurFrames));
  const u = smooth(uLinear);

  const liveShots = timeline.shots.filter(s => s.kind === 'live' || (!s.kind && s.id.includes('-s')));
  const firstLive = liveShots[0] || timeline.shots[0];
  const tLive = Math.max(0, (frame - firstLive.start_frame) / fps);

  let location, cast, angleKind, monochrome = false, flashBadgeText = null, calloutSpec = null;

  if (shot.kind === 'opening' || shot.kind === 'reveal') {
    const rev = getRevealStage(cid);
    location = rev.loc;
    cast = rev.cast;
    angleKind = shot.kind;
  } else if (shot.kind === 'outro') {
    const rev = getRevealStage(cid);
    location = rev.loc;
    cast = cid === 'c07' ? FAM_PORCH : rev.cast;
    angleKind = 'outro';
  } else if (SHOT_PLANS[cid]?.[shot.id]) {
    const plan = SHOT_PLANS[cid][shot.id];
    location = plan.loc;
    cast = plan.cast;
    angleKind = plan.cam;
    monochrome = Boolean(plan.monochrome);
    flashBadgeText = plan.flashBadgeText || null;
    if (plan.callout) {
      const aIn = smooth((localSec - 0.35) / 0.50);
      const aOut = 1 - smooth((localSec - Math.max(1.2, shotDurSec - 0.55)) / 0.45);
      const alpha = Math.max(0, Math.min(1, aIn * aOut));
      if (alpha > 0.01) {
        calloutSpec = {
          id: plan.callout.id,
          name: plan.callout.name,
          role: plan.callout.role,
          side: plan.callout.side || 'right',
          alpha,
          progress: aIn,
        };
      }
    }
  } else {
    // Fallback strictly for synthetic test timelines
    const rev = getRevealStage(cid);
    location = rev.loc;
    cast = rev.cast;
    angleKind = 'reveal';
  }

  const bank = CAMERA_BANKS[location] || CAMERA_BANKS['hien-vuon-ngo'];
  const camSpec = bank[angleKind] || Object.values(bank)[0];
  const camera = {
    pos: [lerp(camSpec.from[0], camSpec.to[0], u), lerp(camSpec.from[1], camSpec.to[1], u), lerp(camSpec.from[2], camSpec.to[2], u)],
    target: [lerp(camSpec.targetFrom[0], camSpec.targetTo[0], u), lerp(camSpec.targetFrom[1], camSpec.targetTo[1], u), lerp(camSpec.targetFrom[2], camSpec.targetTo[2], u)],
    fov: camSpec.fov || 34,
  };

  // Overlay & typography (negative-space framed!)
  let overlay = {kind: 'none'};
  if (shot.kind === 'opening') {
    const openU = smooth(localSec / 1.1);
    const txtIn = smooth((localSec - 0.55) / 0.9);
    const txtOut = 1 - smooth((localSec - 4.7) / 1.1);
    const textAlpha = Math.max(0, Math.min(1, txtIn * txtOut));
    overlay = {
      kind: 'opening-3d',
      darkAlpha: 1 - openU,
      scrimAlpha: textAlpha * 0.72,
      textAlpha,
      driftY: lerp(22, 0, txtIn),
      lineU: smooth((localSec - 0.95) / 0.85),
    };
  } else if (shot.kind === 'reveal') {
    const dur = Math.max(2.6, shotDurSec);
    const txtIn = smooth((localSec - 0.25) / 0.75);
    const txtOut = 1 - smooth((localSec - (dur - 0.95)) / 0.75);
    const textAlpha = Math.max(0, Math.min(1, txtIn * txtOut));
    const darkIn = cid === 'c01' ? 0 : (1 - smooth(localSec / 0.6));
    overlay = {
      kind: 'chapter-3d',
      layout: 'lower-left',
      number: meta.number,
      title: meta.title,
      meta: meta.meta,
      darkAlpha: darkIn,
      scrimAlpha: textAlpha * 0.66,
      textAlpha,
      driftY: lerp(18, 0, txtIn),
      lineU: smooth((localSec - 0.5) / 0.7),
    };
  } else if (shot.kind === 'outro') {
    const dur = Math.max(2.0, shotDurSec);
    const fadeOut = smooth((localSec - Math.max(0.2, dur - 1.3)) / 1.25);
    overlay = {
      kind: 'chapter-3d',
      layout: 'center',
      number: meta.number,
      title: cid === 'c07' ? 'Hết' : '',
      meta: cid === 'c07' ? 'Bốn phòng, một căn nhà · Đà Lạt 2024' : '',
      darkAlpha: fadeOut,
      scrimAlpha: cid === 'c07' ? smooth(localSec / 0.8) * 0.45 : 0,
      textAlpha: cid === 'c07' ? smooth(localSec / 0.8) * (1 - fadeOut * 0.8) : 0,
      driftY: 0,
      lineU: 1,
    };
  }

  if (monochrome) {
    overlay = {
      ...overlay,
      flashbackBadge: {text: flashBadgeText || 'HỒI ỨC · NHA TRANG (5 NĂM TRƯỚC)', alpha: 0.92},
    };
  }

  const activeCue = (timeline.cues || []).find(c => frame >= c.start_frame && frame < c.end_frame);
  const isTalking = Boolean(activeCue);

  const ALL_CHARS = ['vy', 'meThu', 'bo', 'chiDung', 'quynh', 'thoSua', 'khachNam', 'khachNu'];
  const visibleChars = {};
  const poses = {};
  const expressions = {};

  ALL_CHARS.forEach((id, idx) => {
    const spec = cast[id];
    visibleChars[id] = Boolean(spec);
    let pos = [0, 0, 0];
    let yaw = 0;
    const action = spec ? spec.action : 'reflect';

    if (spec) {
      if (spec.posFrom && spec.posTo) {
        pos = [
          lerp(spec.posFrom[0], spec.posTo[0], uLinear),
          lerp(spec.posFrom[1], spec.posTo[1], uLinear),
          lerp(spec.posFrom[2], spec.posTo[2], uLinear),
        ];
        yaw = spec.yaw !== undefined ? spec.yaw : Math.atan2(spec.posTo[0] - spec.posFrom[0], spec.posTo[2] - spec.posFrom[2]);
      } else {
        pos = spec.pos;
        yaw = spec.yaw ?? 0;
      }
    }
    const basePose = act(action, tLive, {pos, yaw, phaseOffset: idx * 0.95});
    poses[id] = basePose;
    expressions[id] = buildExpression(id, tLive, action, isTalking && id === 'vy', meta.moodArc, idx);
  });

  return {
    frame,
    chapter: cid,
    shot: shot.id,
    shotKind: shot.kind || 'live',
    angleKind,
    location,
    monochrome,
    tLive,
    camera,
    overlay,
    calloutTarget: calloutSpec,
    visibleChars,
    poses,
    expressions,
  };
}
