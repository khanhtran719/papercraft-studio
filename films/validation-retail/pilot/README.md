> **Cập nhật sau phản hồi người dùng:** r3 bị từ chối vì giọng đọc và hướng quay nhân vật. Source đang sửa r4; MP4 và các checks r3 bên dưới là lịch sử, không xác minh source mới. Xem [tiến độ r4](../../../docs/phase-01.8/revision-r4/report.md) và [phản hồi](../../../docs/phase-01.8/revision-r4/user-feedback.json).

# r-open — experimental production pilot

Pilot Phase 01.8 của **Cửa hàng ở bên kia đường**, FLAGSHIP-010. Năm shot dùng chung một thế giới, một registry và một action clock. Source u004–u007 giữ nguyên; đây không phải phê duyệt canonical toàn phim.

- [Xem pilot.mp4](media/pilot.mp4): 1920×1080, 30 FPS, 2.356 frame, **78,533333 giây**, H.264/AAC stereo 48 kHz; phụ đề tiếng Việt có thể bật trong player.
- [Storyboard](storyboard.md), [camera timeline](camera-timeline.json), [narration đo thực](timeline.json), [subtitle](subtitle.srt).
- [Visual test card](previews/visual-test.jpg), [character sheet](previews/character-sheet.jpg), [environment](previews/environment.jpg).
- [Contact sheet](contact-sheet.jpg), [trao túi](handoff-poses.jpg), [cut boundaries](cut-boundaries.jpg), [keyframes](keyframes/).
- [Báo cáo Phase 01.8](../../../docs/phase-01.8/README.md), [technical checks](technical-qa.json), [delivery checks](delivery-check.json).

**Tình trạng r3:** mechanical QA **PASS**; engineering reviewer **PASS**, independent still/pose review **PASS_WITH_NOTES**. Full-speed audiovisual review **NOT_VERIFIED**, G2 **HOLD**, human acceptance **PENDING**. [Bước review cuối](../../../docs/phase-01.8/review-request.md). Những score/ảnh không thay nghiệm thu phim.

Delivery SHA-256: `a6faaebb663ff305efb9840c6e8f78b7bb9f615c51a186c2403e855571e66f47`. R2 được giữ trong `media/revisions/r2/`; current file là r3. Hai notes minor về gaze pride và tangency tay nhân vật nền được công khai trong creative review.

## Source và cấu trúc

`assets.js` dựng layered paper characters và cửa hàng mới; `motion.mjs` là evaluator theo frame tuyệt đối; `scene.js` nối với harness Papercraft đã ghim. `assets/registry.json` mô tả nhân vật, môi trường và contact anchors. Những shot khác nhau chỉ đổi camera và đọc cùng world state. Không có năm scene độc lập.

`prepare.py` tách 17 câu, tạo giọng macOS Linh và đo sample counts. `sound.mjs` tổng hợp score/ambience/SFX. `render.py` là adapter cục bộ của upstream capture cho năm segments. `finish.py` concat, mix, mux và kiểm tra output. `verify_delivery.py` kiểm trực tiếp media đã encode, subtitle, voice hashes và rendered contact samples.

Toàn bộ tài liệu, source, assets, media nằm trong repo theo yêu cầu mới nhất. `media/` và PNG làm việc được Git-ignore; JPEG review được version hóa. Git clone **không chứa** MP4, WAV, AIFF, H.264 hoặc cache. `.gitignore` không điều khiển dịch vụ đồng bộ cloud. Không có thao tác upload trong phase này.

## Tái dựng trên máy hiện tại

Chạy từ root repo. Phụ thuộc đã có: Node 24.17.0, Chrome/Playwright, FFmpeg/ffprobe, Python với numpy/Pillow. Python đã sử dụng ở `/Users/trankhanh/Movies/Papercraft/work/venv/bin/python`; đây là môi trường thực thi có sẵn, **không phải thư mục lưu media của pilot**. Không tự cài dependency hoặc tải voice khi thiếu.

```sh
mkdir -p films/validation-retail/pilot/media films/validation-retail/pilot/previews
/Users/trankhanh/Movies/Papercraft/work/venv/bin/python films/validation-retail/pilot/prepare.py --voice
node films/validation-retail/pilot/sound.mjs
node --test films/validation-retail/pilot/motion.test.mjs
/Users/trankhanh/Movies/Papercraft/work/venv/bin/python films/validation-retail/pilot/render.py
/Users/trankhanh/Movies/Papercraft/work/venv/bin/python films/validation-retail/pilot/finish.py
python3 films/validation-retail/pilot/verify_delivery.py
```

Trước khi render lại, kiểm tra process/job và receipts; không chạy hai job cùng ghi thư mục. Adapter hiện render lại cả năm segments, không có scheduler/resume tổng quát. `prepare.py` tái dùng cue WAV đã tồn tại; khi đổi text/voice/settings, cần đưa cache cũ sang một thư mục revision rồi tạo lại cue và timeline, không tin cache dựa vào tên file. Thay đổi timing cần sửa blocking trong `motion.mjs`; code này chỉ dành cho pilot đã khóa 78,53 giây.

Đường capture cần localhost/Chrome; sandbox có thể yêu cầu quyền. Offline imports lấy Three.js r187 đã ghim trong `examples/cho-trong-tren-chuyen/source/vendor/three/`. Chỉ import thư viện, không chạy historical server. Papercraft 0.7.0 harness/lib/capture nguyên trạng trong `vendor/`; các bước render không cần internet.

## Provenance và giới hạn tái sử dụng

Papercraft/PaperKit upstream theo license MIT đã giữ trong vendor; Three.js giữ license của bản ghim. Nhân vật/cửa hàng và nhạc nền procedural được author riêng cho pilot, không sao chép assets xưởng may. Voice dùng giọng Linh được cài sẵn của macOS, không paid provider; không đóng gói/redistribute voice engine hoặc system font. Nhãn hàng “HÀNG NHÀ” là giả định staging.

Seed 1807; pose seek deterministic và pixel repeat đã kiểm trên Chrome 158.0.8127.38 của máy này. Font `sans-serif` và GPU/browser không được freeze thành môi trường portable; không hứa byte-identical render trên máy khác. Library promotion và Phase 02 chưa thực hiện.
