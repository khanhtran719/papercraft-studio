# EXP-AV01 — Phase 02 performance implementation

Task `phase02_av01_performance`. Owner: delegated implementation context hiện tại; không tự nhận custom agent/model hay independent reviewer. Chỉ sở hữu `assets.js`, `motion.mjs`, `scene.js`, `index.html`, `asset-registry.json`, `performance-plan.md`, `check_motion.mjs`. Không commit/push, cài đặt, upload, gọi trả phí, capture/render hoặc sửa shared runtime/vendor/readiness. Task contract là yêu cầu trực tiếp của người dùng. A/C1 r5 là experimental working art, **không canonical, không art approval, không human acceptance**.

Đã đọc toàn C01 P01–P17, adaptation/continuity/performance/beat-map AV01 và các production/art/storyboard input. Scope phim chỉ P02 opening context + P03–P14. Không có lời kể, dialogue, overlay hoặc kết P15–P17. Input SHA-256 cụ thể nằm trong `asset-registry.json`; effective profile content hash `7bc1632bc9ba66115067a677b68099d1b1d6ad8190ba8559ed166c2c9ea77178`. Không sửa nguồn lịch sử.

## Art, assets và ánh sáng

Safe adaptation: chỉ trích các factory hình từ visuals-r5 vào factory film-local; không import/chạy scene lịch sử. Giữ C1 tai lá, quần yếm và tỷ lệ đầu/thân, bối cảnh garden, rùa mai gấp bốn chân. Không xác nhận loài Clover thành canon. Clover cao khoảng 4,2 đơn vị kể cả tai; rùa có mặt đỡ 1,455. Thân/đầu có mặt trước, mặt sau và folded side strips; tay mới dùng shared layered rig, chân gập hai đoạn để hạ thân mà giữ bàn chân. Rùa dùng bốn foot nodes riêng và stance anchors theo clock tuyệt đối.

Profile thực được áp dụng: palette[0] `#F0D892` vào khăn, palette[1] `#729F97` vào áo/ghế, palette[2] `#C87964` vào điểm nhấn hoa/paw; không đổi màu nhân vật Narrative rồi gọi kênh mới. Matte grain seed 13201, thickness 0,026, edge 0,004, fibre 0,12; hậu cảnh và tỷ lệ dựa A/C1. Key 1,45 hướng [-1,3;1,7;1,1], fill 0,55, sky 0,6; soft shadow 0,3, không gloss. Profile lighting/material là chỉ dẫn định tính được chuyển thành các tham số này, chưa có kiểm ảnh mới. Intensity 1,25 áp vào phản ứng đầu/nhai, không nhân tốc độ toàn hành động. Camera khóa trong shot, tốc độ 0 ≤ max_speed 1,5; cut thấp A9 có động cơ reveal. Draft 960×540 là override đúng task; profile delivery 1920×1080 chưa render.

Registry dùng shared `createRegistry`, paper primitives, layered rig, math và camera helpers. Nhân vật, basket, hai cup IDs, plate/sandwiches, jug/daisies, stool, cloth-yellow và loose-leaf giữ identity. Bunch bốn lá gắn trong basket; loose-leaf là instance riêng duy nhất, không spawn bản sao sau bite. Không promote library. Khăn có top và bốn mép gập; đây là authored paper rig, không cloth simulation. Neck là cầu giấy nối shell/head có thay đổi chiều dài; cần xem để loại cảm giác kéo giãn.

## Action beats và clock

68 giây / 2040 frames / 30fps, half-open [0,2040). Kéo A8 thêm 1s và A10 thêm 11s so với estimate 56s để giữ tip/bite và sáu lần unload. Đây là **draft authored timeline**, chưa measured/verified pilot. Coordinator sinh timeline từ exports; không lấy bảng này làm gate evidence.

|Beat|Giây|Intent → action → reaction/settle|
|---|---|---|
|A1|0–4|Sửa daisy, head/nose hướng lettuce; Clover chưa nhìn rùa|
|A2|4–8|Lùi → table theo → cup/tummy contact anchor ở 6,8 → blink|
|A3|8–14|Reach ghế → nâng/đặt → quay lại → đặt lần hai; basket vẫn held|
|A4|14–19|Vòng stool → dừng → hai bên nheo mắt; Clover chưa biết rùa|
|A5|19–26|Giỏ sau lưng → quay ngoái đầu → rùa đuổi target quanh người|
|A6|26–30|Mang basket tới shell → contact/transfer 27,5 → khoanh tay/nod|
|A7|30–35|Nose lên/ra cạnh rim, chưa tới leaf → bắt đầu quay 33s|
|A8|35–43|Cup/plate/jug cùng support quay; reach hụt dừng ở giới hạn tay → chase → tip 40,4–41,8 → bite 42|
|A9|43–49|Foot touch 43,4 → nhìn xuống/crouch → face rồi picnic; knowledge đổi đúng tại 43,4|
|A10|49–68|Tai qua mặt → basket → cup-1 → cup-2 → plate → jug → cloth cuối; rùa quay về rau|

Các unload intervals (grasp/di chuyển tới settle): basket 51–53; cup-1 54–56; cup-2 56,4–58,4; plate 59–61; jug 61,6–63,6; cloth 64,2–67,2. Anticipation reach bắt đầu trước grasp 0,55s; release kéo dài 0,35s. Flowers theo jug, sandwiches theo plate. Owner hand trong carry; sau settle là ground. Props không bị ẩn để giả unload.

## Interfaces ổn định và microtrials

`motion.mjs`: exports `FPS=30`, `DURATION_SECONDS=68`, `TOTAL_FRAMES=2040`, `evaluate(frame)`, `SHOTS`, `SOUND_EVENTS`, `TRIALS` (thêm BEATS/UNLOAD/GRIPS cho chẩn đoán). `evaluate` thuần, làm tròn frame rồi clamp 0…2039; input NaN/Infinity bị từ chối. Trả `frame,time_seconds,beat,shot,camera,clover,tortoise,props,action,profile`. Shot IDs/ranges half-open; sound events có `id,time,time_seconds,frame,type`, đều absolute. Không phụ thuộc timeline.json hay audio.

- `?trial=mt1`: absolute start **900**, 240 local frames, giây 30–38. Tiền điều kiện: basket đã đặt ở 27,5s, picnic được đỡ trên cloth/shell, Clover đang tin đã giải quyết; leaf chưa bị cắn. Covers A7 và đầu A8. Không nén A1–A6 vào trial.
- `?trial=mt2`: absolute start **1200**, 240 local frames, giây 40–48. Tiền điều kiện: rotation/chase đã bắt đầu; basket trên shell, leaf vẫn basket. Local f12 bắt đầu tip, f60 bite, f102 foot touch, sau đó gaze/crouch/reveal. Không cover toàn A8/A9 hoặc A10.
- `TRIALS.*.shots` là clipped **local** ranges; `SHOTS` là **absolute**. Cộng offset một lần khi compile/capture. `pilotSeek(localFrame)` tự cộng offset, không truyền absolute frame vào trial.
- Browser: `window.__pilotCapture={ready,hasHero:false,fps,total_frames,absolute_start_frame,restart,step(seconds),snapshot}`; `window.pilotSeek(frame)`; `window.pilotDiagnostics(frame)`. `restart` chuẩn bị f0; lần `step(1/30)` đầu cũng chụp f0 theo pattern probe hiện có. Step không tích lũy simulation; mỗi seek restart harness và evaluate trực tiếp absolute clock.
- `?mode=front/rear/side/expressions/environment`: assets thật, không overlay. Expressions đổi phase mỗi 45 frames. `?size=960x540` mặc định; coordinator có thể chỉ định size khác.

Diagnostics schema v1: `frame` absolute, `local_frame`, `trial`, `state`; `actualHands.{left,right}`; `footBottoms.{clover[2],tortoise[4]}`; `props[id].{owner,support,base,grip,target,contact_error,support_point,support_gap}`; `mouth`, `leafTip`, `leaf_contact_error`; `tummy`, `cupContact`, `cup_tummy_error`; `foot_contact_error`; `leaf_instances`, `finite_transforms`, `mesh_count`, `registry_ids`, `profile_hash`, `render_size`. Vị trí contact/feet lấy từ Object3D/mesh transforms sau pose, không sao chép desired targets. Contact errors là khoảng cách world, không tự verdict; support_gap là độ lệch Y so với anchor đỡ. Tummy/cup chỉ mong gần nhau ở 6,8s, leaf/mouth chỉ sau 42s, foot contact chỉ quanh 43,4s. Mesh finite check gồm vertices và matrixWorld. Numeric oracle chưa xác nhận visibility hoặc collision-free.

## Kiểm tra và giới hạn thật

Risk MEDIUM: reversible film-local experimental implementation; failure chính là continuity/contact sai hoặc hiểu nhầm performance đã verified. Matrix: clock/seek/boundaries → pure evaluation ngẫu nhiên/đảo chiều; identity/ownership → source A6/A8/A10 oracle; finite/reach → rig lengths; camera → profile 1,5; rendered contact/occlusion → browser/media của coordinator, NOT_RUN. Không có persistence/network/concurrency behavior mới.

`node --check` trên ba module scene/assets/motion và `node films/exp-av01/check_motion.mjs` đã chạy. Numeric check quét 2040 frames: finite, deterministic seek, knowledge reveal, một leaf tip đúng mouth sau bite, thứ tự owner unload, camera speed, không desired hand vượt 1,04, không prop translation jump >0,23/frame. Các ngưỡng sau chỉ là screening; không chứng minh diễn xuất đẹp hoặc tất cả derivatives liên tục. Những lần check đầu phát hiện out-of-reach và leaf rotation transfer jump; đã sửa rồi chạy lại. Self-check của implementer, không independent review. Receipt validator chạy riêng bằng hồ sơ tạm; coordinator cần freeze/handoff hash của revision hiện tại trước capture.

**PARTIAL — media/performance chưa verified.** Không G1/G2/G3/G4. Những gap còn cần chủ đích xử lý/xem:

1. A10 feet Clover hiện bám root khi carry; vẫn có nguy cơ trượt chân, chưa có bước stance hoàn chỉnh cho đoạn này. Đây là thiếu implementation locomotion, không chỉ thiếu review.
2. A1 hand hướng daisy và bouquet nghiêng được author riêng; chưa có oracle tiếp xúc daisy thực, cần nối/điều chỉnh contact bằng browser. Daisies nod theo parent turn, chưa có follow-through riêng A3.
3. A5 có circle/gaze/basket target nhưng chưa có contact oracle bum-bump; A4 low eyes và A9 cả bốn chân có thể bị che. Không được đánh dấu source action completed chỉ dựa state label.
4. Props quay theo thứ tự bố trí nhưng tính đọc được cups → sandwiches → daisies và một lượt daisies trở lại chưa được quan sát. Cần check 1× MT1 rồi full A8; không suy từ SHOTS.
5. Microtrials chưa chạy browser nên actual grip errors, shell/cloth load penetration, neck extension, tissue folds/tai phủ mắt và leaf bite/reveal chưa có evidence hình. Camera không zoom để bù hành động thiếu.
6. Chưa chạy full collision/mesh intersection oracle, audio, capture/encode/decode/PTS, hoặc review độc lập. Không chạy helper test suites vì không sửa helper và scope chỉ cho syntax/numeric own files.

Next owner coordinator: đọc exports, compile timeline, capture preflight/MT1/MT2 với current input binding, lưu diagnostics và real-speed audio/media evidence; giao lại sửa gap cụ thể nếu cần. Full sequence vẫn draft ngay cả khi hai trials đạt; riêng A10 cần thêm locomotion/contact/visibility evidence. Human G4 thuộc người dùng.

Receipt số học/cú pháp hiện hành: `/private/tmp/av01-evidence-nssn69ra/record.json` (temporary, coordinator cần giữ lại nếu đưa vào handoff). Lần wrapper đầu thiếu `cwd`, KeyError xảy ra trước tạo attempt/chạy command; đã đọc record xác nhận chưa khởi chạy rồi sửa cấu hình record và retry một lần. Không gọi lỗi wrapper là code failure hay browser evidence. Các lệnh Node trực tiếp trước đó exit 0.
