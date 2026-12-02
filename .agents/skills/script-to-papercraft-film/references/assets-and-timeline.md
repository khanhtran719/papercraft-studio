# Registry, storyboard và continuity

## Tái sử dụng đúng phần

Từ project root: `vendor/papercraft/skills/papercraft/assets/templates/popup-3d/` là điểm bắt đầu. Đọc `three-js.md`, `structures.md`, `procedural-art.md`, `look.md`, `palettes.md` và `motion.md` phần 11 trong references upstream khi thiết kế scene. `assets/lib/` cung cấp chất liệu, paper geometry, hinge, motion, life và sound. Giữ plumbing; silhouette, props, palette, layout và hành vi phải hợp kịch bản.

Source tham chiếu: `examples/cho-trong-tren-chuyen/source/src/registry.js`, `characters.js`, `environment.js`, `pose-math.js`; `cut2/motion.js`, `rig.js`, `timeline.js`. Chỉ lấy cấu trúc phù hợp. Nhân sự, máy may, 206 đoạn/516 cues và các duration trong đó là dữ liệu của phim cũ.

Khi lập assets, chọn rõ **dùng lại / tạo biến thể / thiết kế mới** theo identity, bối cảnh và hành động của kịch bản. Ghi parent/version/provenance và preview cần kiểm vào registry hoặc asset plan hiện có; không ép tài sản cũ vào câu chuyện mới. [Hướng dẫn và mẫu r3](reusable-production.md) mô tả lựa chọn, preview cho asset mới và kỹ thuật giữ action clock qua cut.

## Hợp đồng authoring

Các file JSON trong skeleton là sổ authoring, chưa phải schema renderer. Điền các trường sau rồi viết adapter scene cho phim, giữ logic đơn giản và cục bộ:

| Dữ liệu | Trường cần có khi đưa vào sản xuất |
| --- | --- |
| Character | `id`, `displayName`, `assetVersion`, `scale`, `palette`, `rig`, `actions`, `initialState` |
| Environment | `id`, `assetVersion`, `layout`, `anchors`, `light`, `cameraBounds`, `instances` |
| Prop | `id`, `assetId`, `initialOwner`, `initialTransform`, `states` |
| Action run | `id`, `actorId`, `action`, `startFrame`, `endFrame`, `targetId`, `contactPhases`, `stateChanges` |
| Narration cue | `id`, `sourceParagraphId`, `sourceText`, `spokenText`, `startFrame`, `endFrame`, `pauseAfterFrames`, `audioRef` |
| Shot | `id`, `startFrame`, `endFrame`, `cueIds`, `environmentId`, `actorIds`, `actionRunIds`, `camera`, `entryState`, `exitState` |
| Camera | `position`, `target`, `fov`, `focus`, `move`, `cutIn`, `cutOut`; đường keyframe hoặc evaluator theo frame |
| State event | `frame`, `entityId`, `property`, `from`, `to`, `reason` |

Khung thời gian là `[startFrame, endFrame)`, end không được capture thêm lần nữa. FPS nằm trong brief/metadata; số giây = frame/FPS. Chọn seed tường minh; không đọc wall clock hay `Math.random()` cho state cần tái lập. ID độc lập tên hiển thị để sửa lời không làm mất cache/continuity một cách ngầm định.

`sourceParagraphId` được tác giả/agent xác định sau khi đọc nguồn. Với kịch bản Markdown, headings và chỉ dẫn sân khấu không mặc nhiên là lời đọc: ghi rõ phần nào đọc, phần nào được thể hiện qua hình. Mọi khác biệt `spokenText` so với nội dung đã chọn cần có trong `edit-decisions.json` cùng lý do và căn cứ cho phép. Giữ bản `source.txt` nguyên byte.

## State liên tục

Thời gian task = `(frame - actionRun.startFrame) / fps`, không dùng `(frame - shot.startFrame) / fps` cho hành động đang diễn ra. Một run có thể xuất hiện trong nhiều shot. Camera thay đổi góc nhìn, không tái tạo người/đạo cụ theo mỗi shot. Mỗi instance giữ state riêng, chia sẻ geometry/material nhưng không dùng chung transform động.

Ví dụ đưa vật: trước contact vật thuộc bàn; lúc nắm thuộc tay A; khi bàn giao thuộc tay B; kết thúc thuộc vị trí đích. Mỗi mốc có đúng một owner. Dùng anchor thế giới và local transform để bàn tay không xuyên/trượt; settle sau tiếp xúc. Không thêm IK/physics framework nếu rig hiện có đủ.

Kiểm tra cùng thời điểm sau seek theo thứ tự khác nhau; nếu evaluator thuần thì kết quả bằng nhau, nếu simulation stateful thì restart và replay fixed-step từ trạng thái đã định. Kiểm tra frame trước/sau mỗi cut: vị trí nhân vật/đạo cụ, tiến độ công việc, ánh sáng, cửa, quần áo và số người. Chỉ cho phép gián đoạn truyện có chủ ý và được ghi trong storyboard.

## Diễn xuất và bố cục

Định nghĩa ý định, anticipation, action, contact và settle cho từng beat. Thân, đầu, mắt và tay cùng hướng tới mục tiêu; secondary motion nhỏ hơn hành động chính. Loop ngắn dùng cho công việc lặp có thật; cắt biến thể theo tiến độ, không reset cả thế giới. Lựa chọn camera phải làm rõ hành động hoặc thông tin mới. Một shot khóa máy có diễn xuất rõ có thể phù hợp hơn việc di chuyển camera liên tục.

Review wide/medium/close-up, pose sheet ở các contact phase và clip chạy tốc độ thật. Numeric continuity chỉ phát hiện nhảy/NaN; không chứng minh diễn xuất tự nhiên.
