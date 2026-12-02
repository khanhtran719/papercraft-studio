# R4 — orientation repair và voice options

## Kết quả và trạng thái

Người dùng từ chối r3 vì giọng và hướng quay. Đã sửa source và xuất **preview không tiếng 15 giây, 1920×1080, 30 FPS, 450 frames**; chưa có final r4. G2 HOLD, G3 r4 NOT_VERIFIED, G4 r3 REJECTED / r4 NOT_SUBMITTED. Phase 01.8 chưa hoàn thành nghiệm thu. Không mở Phase 02.

[Preview](../../../films/validation-retail/pilot/media/revisions/r4/orientation-preview.mp4), [character front/profile/rear](../../../films/validation-retail/pilot/previews/r4/character-turn-sheet.jpg), [khách quay vào kệ](../../../films/validation-retail/pilot/previews/r4/rear-customer.jpg), [An nhìn vào shop](../../../films/validation-retail/pilot/previews/r4/rear-an.jpg), [góc phản ứng](../../../films/validation-retail/pilot/previews/r4/frame-01937.jpg).

## Sửa và evidence

- R4-FACING CONFIRMED: rig cũ không apply bodyYaw, mặt sau mirror hình trước. Có regression RED trước sửa. Body yaw nay chạy theo frame tuyệt đối, không theo camera; tay worldToLocal sau root transform. Mặt sau đầu/áo được author riêng, nối bằng giấy gấp mỏng.
- Test reach mới tìm thêm tay An không với được target sau transfer ở f1088. Sửa rút tay từ điểm trao, không chạy theo túi đang hạ. Giữ một owner/event transfer.
- Góc cũ shot 05 che mặt khi body quay đúng. Regression camera RED; nay camera phía trong shop thấy mặt, cùng phía trục An–Huyền, không xoay diễn viên theo máy. Điện thoại quay cùng thân và nằm phía trước lòng bàn tay. [Storyboard](../../../films/validation-retail/pilot/storyboard.md), [camera timeline](../../../films/validation-retail/pilot/camera-timeline.json).
- 355 rendered owning-hand samples, max distance 0.060000 unit (designed palm layer offset .06); reverse-seek pixels identical; zero page errors; MP4 full decode/frame count PASS. [Raw checks](../../../films/validation-retail/pilot/previews/r4/verification.json), [input manifest](../../../films/validation-retail/pilot/previews/r4/inputs.json).
- Engineering checks: 10 Node tests, 57 Python tests, package validation; receipts in [evidence.json](evidence.json). Voice/source text unchanged, absolute clock retains old measured r3 narration provisionally.

## Review hình và giới hạn

Coordinator self-review nhìn front/profile/rear sheet, các stills quầy/ngoài cửa/phản ứng và frame trích từ MP4. Mặt sau không có mắt/miệng/cúc áo mặt trước. Lượt đầu profile hở, đã nối cạnh bằng mảnh giấy; góc diagnostic đã giữ ánh sáng phim. Profile còn mỏng theo thiết kế cutout; chưa chấm diễn xuất thực, emotional impact hay full film quality. Bối cảnh phía ngoài ở reverse angle còn đơn giản; full-speed locomotion và hướng mang sản phẩm cần review trong bản có tiếng mới. Không claim toàn bộ collision đã kiểm.

Preview gồm khách f780–990 (7s, camera chẩn đoán riêng để thấy quay vào kệ) và An f1380–1620 (8s, camera phim, có cut s04→s05). Đây là hai đoạn kiểm hình, không phải edit liên tục toàn sequence. Chưa nghe/xem full-speed bằng perceptual runtime; không independent review mới, không human acceptance. Các CLI reviews lịch sử chỉ áp r3.

## Giọng đọc

R4-VOICE BLOCKED_PROVIDER_ACCESS: người dùng đã chọn Lê Minh; chưa lấy được audio vì browser origin permission bị từ chối và không có API key trong cấu hình project/process. [Yêu cầu và phản hồi hình](leminh-request.json), [lời đọc sẵn](../../../films/validation-retail/pilot/narration-leminh.txt). Máy chỉ expose một tên giọng vi_VN Linh (hai dòng trùng tên). [Mẫu mộc 16s](../../../films/validation-retail/pilot/media/auditions/linh-current-dry.mp3) trích từ r3, không phải giọng mới. [Inventory và demo công khai](voice-options.json): FPT Lê Minh/Linh San, Thu Minh/Gia Huy; trang thử Viettel. Chỉ tra nguồn công khai, không gọi TTS bên ngoài/trả phí, không tải video bên ngoài, không giả đã nghe. Provider FPT và giọng Lê Minh đã được người dùng chọn để thử; chưa có audio, chưa gọi TTS hay phát sinh phí. Quyền truy cập origin hiện bị từ chối.

Sau khi chọn nguồn giọng: tạo audition bằng đúng source, sửa cache identity text+voice+settings trước tạo cue, đo audio mới, retime motion/camera/cues, rồi render/review đầy đủ. Không tái dùng nguyên clock 78.53s cho giọng khác hoặc time-stretch.

## Metrics và handoff

Một focused r4 theo yêu cầu mới; 5 preview runs đo thực (bao gồm passes phục vụ sửa profile/camera), không phải 5 final-film revisions. Run cuối 46.085s gồm contact tests, stills, capture/encode/decode; không gọi đây là pure render time. Active authoring/orchestration overhead NOT_MEASURED. Coordinator-direct, không có agent invocation mới. Một attempt chạy test song song trên cùng evidence record bị lock từ chối; đã đợi browser job hoàn tất rồi chạy tuần tự, không xóa lock.

Current preview SHA-256: `12093eb71bd36002cfa9a3ede99ce7c1408549e16158b18cf0bf82e9c0e31f06`. Media ở `films/validation-retail/pilot/media/revisions/r4/`, Git-ignored; r3 giữ tại `media/revisions/r3/` và source tại commit `a847fca`. [Immutable r3 reports](../history-r3/INDEX.md); r3 manifest không áp vào current worktree. Commit r4 xác định bằng `git log -1 -- films/validation-retail/pilot/orientation_preview.py`, tránh tự ghi hash của commit chưa tồn tại.

Next owner: user cung cấp audio Lê Minh hợp lệ hoặc khôi phục quyền truy cập FPT; coordinator hoàn thiện audition, retime và review có tiếng. Người dùng phản hồi đồ họa ổn, chưa nghiệm thu toàn phim. Không coi preview này là hoàn thành Phase 01.8.
