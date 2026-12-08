// Directorial motion planner for Quán của những người quay lại (FLAGSHIP-016, C01–C08).
// Applies all 4 studio visual standards + animation continuity polish:
// - Upper-left negative-space Opening + uniform lower-left chapter reveals (C01..C08)
// - 3D-tracked slanted first-appearance character callouts for all 7 roles
// - Monochrome B&W flashback grading for Linh's 4-year-ago dishwashing/order-slip history
// - Continuous harmonic acting (zero %6 snaps) + real walking posFrom->posTo travel
// NOTE: Exact per-shot 1-to-1 maps for each chapter are locked right after measured LucyLab voice timelines are compiled.
import {act} from './acting.mjs';
import {lerp} from '../../../runtime/animation/math.mjs';

const smooth = u => {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
};

export const CHAPTER_META = {
  c01: {number: 1, title: 'Ly cà phê bị để lại', meta: 'Đà Lạt · Mùa hè 2023 · Ca dẫn quầy & xưởng rang', defaultLocation: 'quan-cu-nha-linh', moodArc: 'hopeful'},
  c02: {number: 2, title: 'Những buổi sáng đi đếm', meta: 'Cuối 2023 · Chọn phố, sửa quán & mở cửa 6:00', defaultLocation: 'pho-quan-ca-phe', moodArc: 'warm'},
  c03: {number: 3, title: 'Sáu giờ bốn mươi', meta: 'Tháng 1 – Tháng 3/2024 · Khách quen & 1.900 ly', defaultLocation: 'quay-bar-quan', moodArc: 'warm'},
  c04: {number: 4, title: 'Cái máy xay thứ hai', meta: 'Tháng 4 – Tháng 5/2024 · Đào tạo Vy & 2.500 ly', defaultLocation: 'quay-bar-quan', moodArc: 'hopeful'},
  c05: {number: 5, title: 'Bốn mươi ký', meta: 'Tháng 6 – Tháng 7/2024 · Lô hạt tồn & điều chỉnh giá', defaultLocation: 'xuong-rang-anh-thanh', moodArc: 'strained'},
  c06: {number: 6, title: 'Người đứng bên kia quầy', meta: 'Tháng 8 – Tháng 9/2024 · Phân quyền & buông dấu tay', defaultLocation: 'quay-bar-quan', moodArc: 'warm'},
  c07: {number: 7, title: 'Một buổi chiều không bán vội', meta: 'Tháng 10 – Tháng 11/2024 · Cà phê lọc chiều thứ Tư', defaultLocation: 'ban-thu-ca-phe-chieu', moodArc: 'warm'},
  c08: {number: 8, title: 'Quán còn mở', meta: 'Tháng 12/2024 · Tổng kết năm đầu & lời hẹn rõ', defaultLocation: 'quay-bar-quan', moodArc: 'resolved'},
};

export const CAMERA_BANKS = {
  'pho-quan-ca-phe': {
    // Upper-left sky negative space framing café & neighbors cleanly lower-right!
    'opening': {from: [12.5, 5.2, 22.0], to: [11.2, 4.9, 19.6], targetFrom: [-5.5, 4.8, -4.0], targetTo: [-5.0, 4.6, -4.0], fov: 36},
    'reveal': {from: [-2.8, 3.8, 13.4], to: [-1.4, 3.6, 12.2], targetFrom: [0.0, 2.8, -4.0], targetTo: [0.2, 2.8, -4.0], fov: 36},
    'st-wide': {from: [1.5, 5.0, 21.6], to: [0.5, 4.8, 19.6], targetFrom: [0, 3.1, -4.2], targetTo: [0, 3.1, -4.2], fov: 38},
    'st-front-cafe': {from: [-2.6, 3.5, 11.0], to: [-1.8, 3.4, 9.8], targetFrom: [0.2, 2.7, -4.0], targetTo: [0.2, 2.7, -4.0], fov: 35},
    'st-slope-right': {from: [14.8, 4.2, 11.4], to: [13.2, 4.0, 10.2], targetFrom: [-1.5, 2.8, -4.0], targetTo: [-1.0, 2.8, -4.0], fov: 35},
    'st-laundry-left': {from: [-15.2, 4.0, 10.6], to: [-13.6, 3.8, 9.6], targetFrom: [-3.8, 2.7, -4.2], targetTo: [-3.4, 2.7, -4.2], fov: 35},
    'outro': {from: [-1.5, 4.4, 14.5], to: [-3.2, 5.6, 20.5], targetFrom: [0, 3.0, -4.0], targetTo: [0, 3.2, -4.0], fov: 36},
  },
  'quay-bar-quan': {
    'reveal': {from: [-6.8, 4.6, 8.8], to: [-5.8, 4.4, 7.8], targetFrom: [0.8, 2.4, -1.8], targetTo: [1.0, 2.4, -1.8], fov: 36},
    'bar-wide': {from: [-6.8, 4.6, 8.8], to: [-5.6, 4.4, 7.8], targetFrom: [0.8, 2.5, -1.8], targetTo: [1.0, 2.5, -1.8], fov: 36},
    'bar-closeup': {from: [0.6, 3.1, 4.2], to: [1.0, 3.05, 3.5], targetFrom: [1.8, 2.4, -2.0], targetTo: [1.8, 2.4, -2.0], fov: 33},
    'bar-espresso': {from: [-3.2, 3.0, 3.0], to: [-2.6, 2.95, 2.4], targetFrom: [-0.4, 2.2, -1.8], targetTo: [-0.2, 2.2, -1.8], fov: 30},
    'bar-ledger-top': {from: [4.2, 3.8, 0.2], to: [4.35, 3.35, -0.2], targetFrom: [4.65, 1.82, -1.38], targetTo: [4.65, 1.82, -1.38], fov: 25},
    'bar-menu-board': {from: [1.2, 4.9, 1.4], to: [1.5, 4.9, 0.4], targetFrom: [1.6, 5.6, -6.0], targetTo: [1.6, 5.6, -6.0], fov: 30},
    'bar-reverse-seat': {from: [5.6, 3.6, 4.8], to: [4.8, 3.5, 4.0], targetFrom: [-2.4, 2.2, 0.8], targetTo: [-2.6, 2.2, 0.8], fov: 34},
    'outro': {from: [-5.4, 4.6, 8.2], to: [-7.0, 5.2, 10.6], targetFrom: [0.8, 2.5, -1.8], targetTo: [0.8, 2.5, -1.8], fov: 36},
  },
  'xuong-rang-anh-thanh': {
    'reveal': {from: [-2.2, 4.6, 8.8], to: [-1.4, 4.4, 7.8], targetFrom: [0.4, 2.4, -2.0], targetTo: [0.4, 2.4, -2.0], fov: 36},
    'roast-wide': {from: [-2.2, 4.6, 8.8], to: [-1.2, 4.4, 7.8], targetFrom: [0.4, 2.4, -2.0], targetTo: [0.4, 2.4, -2.0], fov: 36},
    'roast-cupping': {from: [0.8, 3.4, 4.6], to: [0.8, 3.2, 3.8], targetFrom: [0.8, 2.2, -0.4], targetTo: [0.8, 2.2, -0.4], fov: 30},
    'roast-drum': {from: [0.4, 3.4, 2.6], to: [-0.2, 3.3, 1.8], targetFrom: [-3.8, 2.1, -3.0], targetTo: [-3.8, 2.1, -3.0], fov: 32},
    'roast-sacks': {from: [1.8, 3.0, 1.4], to: [2.4, 2.9, 0.4], targetFrom: [5.0, 1.2, -4.0], targetTo: [5.0, 1.2, -4.0], fov: 30},
    'outro': {from: [-1.5, 4.5, 8.4], to: [-2.8, 5.1, 10.5], targetFrom: [0.4, 2.4, -2.0], targetTo: [0.4, 2.4, -2.0], fov: 36},
  },
  'quan-cu-nha-linh': {
    'reveal': {from: [-6.8, 4.2, 7.8], to: [-5.8, 4.0, 6.8], targetFrom: [-0.5, 2.3, -1.0], targetTo: [-0.5, 2.3, -1.0], fov: 36},
    'old-wide': {from: [-6.8, 4.2, 7.8], to: [-5.6, 4.0, 6.8], targetFrom: [-0.5, 2.3, -1.0], targetTo: [-0.5, 2.3, -1.0], fov: 36},
    'old-cup-table': {from: [-4.4, 3.2, 7.6], to: [-3.8, 3.1, 6.8], targetFrom: [-3.2, 2.35, 1.2], targetTo: [-3.0, 2.35, 1.2], fov: 35},
    'old-bar-close': {from: [-0.4, 3.2, 4.0], to: [0.2, 3.1, 3.3], targetFrom: [1.4, 2.5, -3.0], targetTo: [1.4, 2.5, -3.0], fov: 32},
    'old-bw-bar': {from: [-0.4, 3.2, 4.0], to: [0.1, 3.1, 3.3], targetFrom: [1.4, 2.5, -3.0], targetTo: [1.4, 2.5, -3.0], fov: 32},
    'old-bw-orders': {from: [4.2, 3.6, 2.6], to: [3.6, 3.5, 1.8], targetFrom: [1.4, 2.8, -2.2], targetTo: [1.4, 2.8, -2.2], fov: 31},
    'outro': {from: [-5.6, 4.2, 7.6], to: [-7.0, 4.8, 9.8], targetFrom: [-0.5, 2.3, -1.0], targetTo: [-0.5, 2.3, -1.0], fov: 36},
  },
  'ban-thu-ca-phe-chieu': {
    'reveal': {from: [-5.2, 4.0, 6.4], to: [-4.4, 3.8, 5.6], targetFrom: [0.0, 2.3, -0.8], targetTo: [0.0, 2.3, -0.8], fov: 35},
    'slow-wide': {from: [-5.2, 4.0, 6.4], to: [-4.2, 3.8, 5.4], targetFrom: [0.0, 2.3, -0.8], targetTo: [0.0, 2.3, -0.8], fov: 35},
    'slow-pour': {from: [2.8, 3.2, 2.8], to: [2.2, 3.1, 2.1], targetFrom: [-0.3, 2.2, -0.6], targetTo: [-0.3, 2.2, -0.6], fov: 29},
    'slow-window': {from: [4.8, 3.6, 5.2], to: [4.0, 3.5, 4.4], targetFrom: [0.0, 2.4, -1.2], targetTo: [0.0, 2.4, -1.2], fov: 34},
    'outro': {from: [-4.4, 4.0, 6.0], to: [-5.8, 4.6, 8.2], targetFrom: [0.0, 2.3, -0.8], targetTo: [0.0, 2.3, -0.8], fov: 35},
  },
};

// Per-chapter 1-to-1 shot maps (locked directly to measured LucyLab voice timelines!)
const OLD_LINH_QL = {
  linh: {pos: [1.3, 0, -3.6], yaw: -0.20, action: 'espresso-pull'},
  chiQuanLy: {pos: [3.5, 0, -3.6], yaw: -0.45, action: 'explain'},
};
const ROAST_PAIR = {
  anhThanh: {pos: [-0.8, 0, -0.8], yaw: 0.40, action: 'explain'},
  linh: {pos: [2.1, 0, -0.5], yaw: -0.45, action: 'cupping-taste'},
};
const SLOW_TRIAL = {
  linh: {pos: [-0.3, 0, -2.2], yaw: 0.10, action: 'pour-v60'},
  chiHoa: {pos: [-1.5, 0, 1.3], yaw: 2.9, action: 'cupping-taste'},
  chuKhach: {pos: [1.5, 0, 1.3], yaw: -2.9, action: 'listen'},
};

export const SHOT_PLANS = {
  c01: {
    // s01: Chiếc ly còn quá nửa khi người khách đứng dậy. Đợi ông bước ra mới cầm lên
    'c01-s01': {loc: 'quan-cu-nha-linh', cam: 'old-cup-table', cast: {chuKhach: {posFrom: [-2.8, 0, -0.1], posTo: [-6.2, 0, 0.4], action: 'walk'}, linh: {pos: [1.2, 0, -3.6], yaw: -0.35, action: 'reflect'}}},
    // s02: Không có gì lạ ở màu cà phê. Nhớ đã cân hạt, chỉnh máy, nếm thử đầu ca
    'c01-s02': {loc: 'quan-cu-nha-linh', cam: 'old-bar-close', cast: {linh: {pos: [1.3, 0, -3.6], yaw: -0.20, action: 'espresso-pull'}}},
    // s03: Một mẻ rang mới có vị chua nhẹ cả nhóm pha chế vừa thích thú nói với nhau
    'c01-s03': {loc: 'quan-cu-nha-linh', cam: 'old-wide', cast: {linh: {pos: [1.3, 0, -3.6], yaw: -0.15, action: 'explain'}, chiQuanLy: {pos: [3.5, 0, -3.6], yaw: -0.45, action: 'listen'}}},
    // s04: Ông khách quay lại lấy nón bỏ quên. "Chú muốn đắng hơn." -> CALLOUT CHÚ KHÁCH!
    'c01-s04': {loc: 'quan-cu-nha-linh', cam: 'old-cup-table', cast: {chuKhach: {posFrom: [-5.4, 0, -0.6], posTo: [-3.4, 0, 0.5], action: 'walk'}, linh: {pos: [-1.4, 0, 0.4], yaw: -0.75, action: 'question'}}, callout: {id: 'chuKhach', name: 'CHÚ KHÁCH', role: 'Khách phố · Để lại quá nửa ly', side: 'right'}},
    // s05: "Với lại cho chú ít sữa." Định giải thích loại hạt này uống vậy mới rõ vị
    'c01-s05': {loc: 'quan-cu-nha-linh', cam: 'old-bar-close', cast: {linh: {pos: [1.3, 0, -3.6], yaw: -0.25, action: 'explain'}, chuKhach: {pos: [-2.6, 0, 1.6], yaw: 0.45, action: 'listen'}}},
    // s06: Chị quản lý đi ngang, lấy ly khác: "Để em làm lại kiểu chú hay uống." -> CALLOUT CHỊ QUẢN LÝ!
    'c01-s06': {loc: 'quan-cu-nha-linh', cam: 'old-wide', cast: {chiQuanLy: {pos: [3.2, 0, -3.6], yaw: -0.45, action: 'explain'}, linh: {pos: [1.0, 0, -3.6], yaw: 0.35, action: 'listen'}, chuKhach: {pos: [-2.8, 0, 1.8], yaw: 0.45, action: 'listen'}}, callout: {id: 'chiQuanLy', name: 'CHỊ QUẢN LÝ', role: 'Quản lý quán cà phê cũ', side: 'left'}},
    // s07: Mang ly cũ vào trong, hơi tiếc. Chị quản lý không hỏi hạt trồng ở đâu
    'c01-s07': {loc: 'quan-cu-nha-linh', cam: 'old-cup-table', cast: {linh: {pos: [-2.0, 0, 0.4], yaw: -0.65, action: 'reflect'}, chiQuanLy: {pos: [-0.2, 0, -3.6], yaw: -0.35, action: 'explain'}}},
    // s08: Chị hỏi ông có kịp chuyến xe không. Mùa hè 2023, bạn tên Linh, 29 tuổi...
    'c01-s08': {loc: 'quan-cu-nha-linh', cam: 'old-wide', cast: OLD_LINH_QL},
    // s09: Mùa hè năm 2023, bạn tên Linh, 29 tuổi, đang dẫn ca ở Đà Lạt -> CALLOUT LINH!
    'c01-s09': {loc: 'quan-cu-nha-linh', cam: 'old-bar-close', cast: {linh: {pos: [1.3, 0, -3.6], yaw: -0.15, action: 'explain'}}, callout: {id: 'linh', name: 'LINH', role: '29 tuổi · Barista dẫn ca Đà Lạt', side: 'right'}},
    // s10..s11: MONOCHROME B&W FLASHBACK (4 năm trước: rửa ly, ghi món, sữa trào, nhầm đơn!)
    'c01-s10': {loc: 'quan-cu-nha-linh', cam: 'old-bw-bar', monochrome: true, flashBadgeText: 'HỒI ỨC · 4 NĂM TRƯỚC · RỬA LY & GHI MÓN', cast: {linh: {pos: [1.3, 0, -3.6], yaw: -0.15, action: 'inspect'}, chiQuanLy: {pos: [3.5, 0, -3.6], yaw: -0.55, action: 'explain'}}},
    'c01-s11': {loc: 'quan-cu-nha-linh', cam: 'old-bw-orders', monochrome: true, flashBadgeText: 'HỒI ỨC · 4 NĂM TRƯỚC · RỬA LY & GHI MÓN', cast: {linh: {pos: [1.3, 0, -3.6], yaw: 0.25, action: 'question'}, chiQuanLy: {pos: [3.5, 0, -3.6], yaw: -0.65, action: 'explain'}}},
    // s12: Return to color — Bây giờ nghe tiếng máy xay khác đi, nhìn dòng cà phê chảy
    'c01-s12': {loc: 'quan-cu-nha-linh', cam: 'old-bar-close', cast: {linh: {pos: [1.3, 0, -3.6], yaw: -0.25, action: 'espresso-pull'}}},
    // s13: Thích lúc một thứ vừa lệch được đưa về đúng. Cùng túi hạt, cùng chiếc máy ấy
    'c01-s13': {loc: 'quan-cu-nha-linh', cam: 'old-wide', cast: {linh: {pos: [1.3, 0, -3.6], yaw: -0.15, action: 'cupping-taste'}}},
    // s14: (tiếp) chỉ cần làm cẩn thận hơn, ly sau đã khác ly trước
    'c01-s14': {loc: 'quan-cu-nha-linh', cam: 'old-cup-table', cast: {linh: {pos: [-2.2, 0, 0.4], yaw: -0.55, action: 'explain'}}},
    // s15: Tiền lương 9 triệu mỗi tháng không khiến bạn muốn bỏ việc ngay
    'c01-s15': {loc: 'quan-cu-nha-linh', cam: 'old-bar-close', cast: OLD_LINH_QL},
    // s16: Có ca làm, đồng nghiệp thay mình, buổi tối đi ăn cùng bạn bè
    'c01-s16': {loc: 'ban-thu-ca-phe-chieu', cam: 'slow-wide', cast: {linh: {pos: [-0.3, 0, -2.2], yaw: 0.15, action: 'explain'}, vy: {pos: [-1.5, 0, 1.3], yaw: 2.9, action: 'listen'}, anhPhuc: {pos: [1.5, 0, 1.3], yaw: -2.9, action: 'listen'}}},
    // s17: Ở quán những món muốn thử phải nhường chỗ cho món bán nhanh. Khách cuối tuần đứng đợi
    'c01-s17': {loc: 'quan-cu-nha-linh', cam: 'old-wide', cast: {linh: {pos: [1.3, 0, -3.6], yaw: -0.20, action: 'espresso-pull'}, chuKhach: {pos: [-2.8, 0, 1.8], yaw: 0.45, action: 'question'}, anhPhuc: {pos: [3.2, 0, 1.6], yaw: -0.55, action: 'listen'}}},
    // s18: Khách trong đoàn nhìn đồng hồ. Ly cà phê lọc làm kỹ chiếm tay lúc 4 tờ ghi món trước mặt
    'c01-s18': {loc: 'quan-cu-nha-linh', cam: 'old-bw-orders', cast: {linh: {pos: [1.3, 0, -3.6], yaw: 0.15, action: 'pour-v60'}, chiQuanLy: {pos: [3.5, 0, -3.6], yaw: -0.45, action: 'explain'}}},
    // s19: (tiếp) bốn tờ ghi món khác đã nằm trước mặt
    'c01-s19': {loc: 'quan-cu-nha-linh', cam: 'old-bar-close', cast: {linh: {pos: [1.3, 0, -3.6], yaw: -0.20, action: 'reflect'}}},
    // s20: Bắt đầu nghĩ về một quán của riêng mình. Không cần vườn rộng, góc chụp ảnh theo mùa
    'c01-s20': {loc: 'pho-quan-ca-phe', cam: 'st-wide', cast: {linh: {pos: [-3.0, 0.18, -2.5], yaw: 0.30, action: 'reflect'}}},
    // s21: Muốn người sống quanh đó có chỗ ghé thường xuyên
    'c01-s21': {loc: 'pho-quan-ca-phe', cam: 'st-front-cafe', cast: {linh: {pos: [-3.0, 0.18, -2.5], yaw: 0.35, action: 'explain'}, chiHoa: {pos: [-5.4, 0.28, -1.6], yaw: 0.65, action: 'listen'}}},
    // s22: Ai muốn tìm hiểu cà phê có người kể; ai cần ly trước giờ làm cũng được uống tử tế
    'c01-s22': {loc: 'quay-bar-quan', cam: 'bar-wide', cast: {linh: {pos: [1.8, 0, -3.2], yaw: -0.25, action: 'pour-v60'}}},
    // s23: Dành buổi nghỉ tới chỗ anh Thành, người rang hạt quen -> CALLOUT ANH THÀNH!
    'c01-s23': {loc: 'xuong-rang-anh-thanh', cam: 'roast-wide', cast: ROAST_PAIR, callout: {id: 'anhThanh', name: 'ANH THÀNH', role: 'Chủ xưởng rang hạt cà phê', side: 'right'}},
    // s24: Anh đặt mấy mẫu lên bàn. Mẫu uống đen ngon nhưng thêm sữa vị gần như biến mất
    'c01-s24': {loc: 'xuong-rang-anh-thanh', cam: 'roast-cupping', cast: ROAST_PAIR},
    // s25: Mẫu uống riêng không chú ý, pha cùng sữa lại rõ ràng hơn
    'c01-s25': {loc: 'xuong-rang-anh-thanh', cam: 'roast-drum', cast: {anhThanh: {pos: [-0.8, 0, -0.8], yaw: 0.45, action: 'explain'}, linh: {pos: [2.1, 0, -0.5], yaw: -0.45, action: 'listen'}}},
    // s26: Hỏi loại nào ngon nhất mở quán. Anh kéo hai ly về phía bạn: "Em định bán ly nào?"
    'c01-s26': {loc: 'xuong-rang-anh-thanh', cam: 'roast-wide', cast: {anhThanh: {pos: [-0.8, 0, -0.8], yaw: 0.45, action: 'question'}, linh: {pos: [2.1, 0, -0.5], yaw: -0.45, action: 'reflect'}}},
    // s27: Uống lại cả hai khi nguội. Bắt đầu ghi nhớ người sẽ uống, không chỉ tên hạt
    'c01-s27': {loc: 'xuong-rang-anh-thanh', cam: 'roast-cupping', cast: {anhThanh: {pos: [-0.8, 0, -0.8], yaw: 0.35, action: 'listen'}, linh: {pos: [2.1, 0, -0.5], yaw: -0.45, action: 'cupping-taste'}}},
    // s28: Nhưng lúc phác thực đơn vẫn dành nhiều chỗ nhất cho món bản thân thích làm
    'c01-s28': {loc: 'quay-bar-quan', cam: 'bar-menu-board', cast: {linh: {pos: [1.8, 0, -3.2], yaw: -0.25, action: 'write'}}},
    // s29: Bạn có 360 triệu tích lũy. Số tiền đến chậm qua nhiều năm ở trọ, nhận thêm ca
    'c01-s29': {loc: 'quay-bar-quan', cam: 'bar-ledger-top', cast: {linh: {pos: [3.8, 0, -3.0], yaw: -0.20, action: 'ledger'}}},
    // s30: Định dùng 290 triệu cho quán, giữ 70 triệu riêng cho đời sống
    'c01-s30': {loc: 'quay-bar-quan', cam: 'bar-closeup', cast: {linh: {pos: [2.6, 0, -3.2], yaw: -0.25, action: 'ledger'}}},
    // s31: Nếu thử sẽ thuê một chỗ vừa phải, không vay thêm để có mặt tiền lớn
    'c01-s31': {loc: 'pho-quan-ca-phe', cam: 'st-slope-right', cast: {linh: {pos: [-3.0, 0.18, -2.5], yaw: 0.55, action: 'reflect'}}},
    // s32: Chị quản lý biết chuyện khi hỏi bán thử menu nhỏ vào những chiều vắng
    'c01-s32': {loc: 'quan-cu-nha-linh', cam: 'old-bar-close', cast: {linh: {pos: [1.3, 0, -3.6], yaw: 0.25, action: 'question'}, chiQuanLy: {pos: [3.5, 0, -3.6], yaw: -0.55, action: 'listen'}}},
    // s33: Quán đứng ra bán, thu tiền, tính nguyên liệu theo thỏa thuận. Chị đồng ý thử vài buổi
    'c01-s33': {loc: 'quan-cu-nha-linh', cam: 'old-wide', cast: OLD_LINH_QL},
    // s34: "Đừng chỉ mời bạn bè tới khen." Gửi lời mời cho cả khách thường hỏi về hạt
    'c01-s34': {loc: 'quan-cu-nha-linh', cam: 'old-bar-close', cast: {chiQuanLy: {pos: [3.5, 0, -3.6], yaw: -0.55, action: 'explain'}, linh: {pos: [1.3, 0, -3.6], yaw: 0.20, action: 'listen'}}},
    // s35: Buổi đầu họ ngồi lâu, hỏi nhiều, uống hết ly. Có người mua thêm so vị
    'c01-s35': {loc: 'ban-thu-ca-phe-chieu', cam: 'slow-wide', cast: SLOW_TRIAL},
    // s36: Khi rửa những chiếc ly trống, nhớ chiếc ly còn quá nửa hồi đầu hè
    'c01-s36': {loc: 'ban-thu-ca-phe-chieu', cam: 'slow-pour', cast: SLOW_TRIAL},
    // s37: Bạn nghĩ mình đã tìm được người uống của mình
    'c01-s37': {loc: 'ban-thu-ca-phe-chieu', cam: 'slow-window', cast: {linh: {pos: [-0.3, 0, -2.2], yaw: 0.15, action: 'reflect'}}},
  },
  c02: {}, c03: {}, c04: {}, c05: {}, c06: {}, c07: {}, c08: {},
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

  let squint = 0.08, gazeX = Math.sin(tLive * 0.45 + idx) * 0.28, gazeY = 0;
  let mouthShape = 'neutral', browTiltL = 0, browTiltR = 0, browLiftL = 0, browLiftR = 0;

  if (action === 'write' || action === 'ledger' || action === 'pour-v60' || action === 'espresso-pull' || action === 'inspect') {
    squint = 0.16; gazeY = -0.48; mouthShape = 'neutral'; browTiltL = -0.05; browTiltR = 0.05;
  } else if (action === 'question') {
    gazeY = 0.06;
    mouthShape = talkPulse(tLive, isTalking, idx) ? 'talk' : 'concern';
    browTiltL = 0.12; browTiltR = -0.16; browLiftL = 0.036; browLiftR = -0.005;
  } else if (action === 'reflect' || action === 'cupping-taste') {
    squint = 0.24; gazeY = -0.20;
    mouthShape = (moodArc === 'resolved' || moodArc === 'warm' || moodArc === 'hopeful') ? 'smile' : 'pursed';
    browTiltL = -0.08; browTiltR = 0.08;
  } else if (action === 'explain') {
    mouthShape = talkPulse(tLive, isTalking, idx) ? 'talk' : (moodArc === 'strained' ? 'concern' : 'smile');
    browLiftL = 0.018; browLiftR = 0.016;
  } else if (action === 'listen') {
    mouthShape = moodArc === 'strained' ? 'concern' : (idx % 2 === 0 ? 'smile' : 'neutral');
  }
  return {blink, squint, gazeX, gazeY, mouthShape, browTiltL, browTiltR, browLiftL, browLiftR};
}

function getRevealStage(cid) {
  if (cid === 'c01') {
    return {loc: 'pho-quan-ca-phe', cast: {linh: {pos: [-3.0, 0.18, -2.5], yaw: 0.30, action: 'explain'}, chiHoa: {pos: [-8.4, 0.42, -2.4], yaw: 0.45, action: 'reflect'}, anhPhuc: {pos: [3.4, 0.10, 1.5], yaw: -0.55, action: 'listen'}}};
  }
  if (cid === 'c02') {
    return {loc: 'pho-quan-ca-phe', cast: {linh: {pos: [-3.0, 0.18, -2.5], yaw: 0.35, action: 'reflect'}, chiHoa: {pos: [-5.2, 0.28, -1.6], yaw: 0.65, action: 'explain'}}};
  }
  if (cid === 'c05') {
    return {loc: 'xuong-rang-anh-thanh', cast: {anhThanh: {pos: [-0.8, 0, -0.8], yaw: 0.35, action: 'explain'}, linh: {pos: [2.2, 0, -0.4], yaw: -0.45, action: 'listen'}}};
  }
  if (cid === 'c07') {
    return {loc: 'ban-thu-ca-phe-chieu', cast: {linh: {pos: [-0.3, 0, -2.2], yaw: 0.10, action: 'pour-v60'}, chiHoa: {pos: [-1.5, 0, 1.3], yaw: 2.9, action: 'listen'}}};
  }
  return {loc: 'quay-bar-quan', cast: {linh: {pos: [1.8, 0, -3.2], yaw: -0.20, action: 'espresso-pull'}, vy: {pos: [3.8, 0, -3.2], yaw: -0.35, action: 'explain'}}};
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

  if (shot.kind === 'opening' || shot.kind === 'reveal' || shot.kind === 'outro') {
    const rev = getRevealStage(cid);
    location = rev.loc;
    cast = rev.cast;
    angleKind = shot.kind;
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
          id: plan.callout.id, name: plan.callout.name, role: plan.callout.role,
          side: plan.callout.side || 'right', alpha, progress: aIn,
        };
      }
    }
  } else {
    const rev = getRevealStage(cid);
    location = rev.loc;
    cast = rev.cast;
    angleKind = 'reveal';
  }

  const bank = CAMERA_BANKS[location] || CAMERA_BANKS['pho-quan-ca-phe'];
  const camSpec = bank[angleKind] || Object.values(bank)[0];
  const camera = {
    pos: [lerp(camSpec.from[0], camSpec.to[0], u), lerp(camSpec.from[1], camSpec.to[1], u), lerp(camSpec.from[2], camSpec.to[2], u)],
    target: [lerp(camSpec.targetFrom[0], camSpec.targetTo[0], u), lerp(camSpec.targetFrom[1], camSpec.targetTo[1], u), lerp(camSpec.targetFrom[2], camSpec.targetTo[2], u)],
    fov: camSpec.fov || 34,
  };

  let overlay = {kind: 'none'};
  if (shot.kind === 'opening') {
    const openU = smooth(localSec / 1.1);
    const txtIn = smooth((localSec - 0.55) / 0.9);
    const txtOut = 1 - smooth((localSec - 4.7) / 1.1);
    const textAlpha = Math.max(0, Math.min(1, txtIn * txtOut));
    overlay = {kind: 'opening-3d', darkAlpha: 1 - openU, scrimAlpha: textAlpha * 0.72, textAlpha, driftY: lerp(22, 0, txtIn), lineU: smooth((localSec - 0.95) / 0.85)};
  } else if (shot.kind === 'reveal') {
    const dur = Math.max(2.6, shotDurSec);
    const txtIn = smooth((localSec - 0.25) / 0.75);
    const txtOut = 1 - smooth((localSec - (dur - 0.95)) / 0.75);
    const textAlpha = Math.max(0, Math.min(1, txtIn * txtOut));
    const darkIn = cid === 'c01' ? 0 : (1 - smooth(localSec / 0.6));
    overlay = {kind: 'chapter-3d', layout: 'lower-left', number: meta.number, title: meta.title, meta: meta.meta, darkAlpha: darkIn, scrimAlpha: textAlpha * 0.66, textAlpha, driftY: lerp(18, 0, txtIn), lineU: smooth((localSec - 0.5) / 0.7)};
  } else if (shot.kind === 'outro') {
    const dur = Math.max(2.0, shotDurSec);
    const fadeOut = smooth((localSec - Math.max(0.2, dur - 1.3)) / 1.25);
    overlay = {
      kind: 'chapter-3d', layout: 'lower-left', number: meta.number,
      title: cid === 'c08' ? 'Hết' : '', meta: cid === 'c08' ? 'Quán của những người quay lại · Đà Lạt 2024' : '',
      darkAlpha: fadeOut, scrimAlpha: cid === 'c08' ? smooth(localSec / 0.8) * 0.65 : 0,
      textAlpha: cid === 'c08' ? smooth(localSec / 0.8) * (1 - fadeOut * 0.8) : 0, driftY: 0, lineU: 1,
    };
  }

  if (monochrome) {
    overlay = {...overlay, flashbackBadge: {text: flashBadgeText || 'HỒI ỨC · 4 NĂM TRƯỚC · RỬA LY & GHI MÓN', alpha: 0.92}};
  }

  const activeCue = (timeline.cues || []).find(c => frame >= c.start_frame && frame < c.end_frame);
  const isTalking = Boolean(activeCue);

  const ALL_CHARS = ['linh', 'vy', 'chiHoa', 'chiQuanLy', 'anhThanh', 'anhPhuc', 'chuKhach'];
  const visibleChars = {}, poses = {}, expressions = {};

  ALL_CHARS.forEach((id, idx) => {
    const spec = cast[id];
    visibleChars[id] = Boolean(spec);
    let pos = [0, 0, 0], yaw = 0;
    const action = spec ? spec.action : 'reflect';
    if (spec) {
      if (spec.posFrom && spec.posTo) {
        pos = [lerp(spec.posFrom[0], spec.posTo[0], uLinear), lerp(spec.posFrom[1], spec.posTo[1], uLinear), lerp(spec.posFrom[2], spec.posTo[2], uLinear)];
        yaw = spec.yaw !== undefined ? spec.yaw : Math.atan2(spec.posTo[0] - spec.posFrom[0], spec.posTo[2] - spec.posFrom[2]);
      } else {
        pos = spec.pos;
        yaw = spec.yaw ?? 0;
      }
    }
    poses[id] = act(action, tLive, {pos, yaw, phaseOffset: idx * 0.95});
    expressions[id] = buildExpression(id, tLive, action, isTalking && id === 'linh', meta.moodArc, idx);
  });

  return {frame, chapter: cid, shot: shot.id, shotKind: shot.kind || 'live', angleKind, location, monochrome, tLive, camera, overlay, calloutTarget: calloutSpec, visibleChars, poses, expressions};
}
