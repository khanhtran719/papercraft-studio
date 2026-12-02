# Kiểm workflow Narrative — 02/12/2026

Baseline: 419ed81; làm trực tiếp main. Phạm vi được người dùng giao: cập nhật hồ sơ giọng, review pilot hiện có và kiểm khởi tạo một phim mới. Ghép hai câu thoại An vào pilot DEFERRED_BY_USER. Kids và Phase 03 ngoài scope.

## Hồ sơ giọng

Hai mẫu raw c0001/c0002 đã được người dùng chấp nhận tạm, có quote/scope/hash trong profiles/channels/narrative/dialogue-sample-decision.json. Không thay profile narrator hoặc media. Registry/skill/index đã đồng bộ.

Trial evidence ở docs/voice-trial/voice-list-and-dialogue/ thuộc commit 419ed81. Registry/skill mới làm freshness của record lịch sử thay đổi; không sửa receipts hoặc đổi nhãn PASS. Snapshot registry trước cập nhật giữ tại dialogue-voices-before.json. Audio không đổi; kết quả giải mã lịch sử vẫn là kết quả của các WAV đã ghim đó.

## Kết quả kiểm pilot và workflow mới

Review độc lập chưa có native dispatch khả dụng trong tool discovery; coordinator sẽ chỉ ghi self-review. Playback/audio perception chưa được xác minh, không coi screenshot/metadata là đã xem nghe toàn clip. Thử phim mới dùng source excerpt riêng để kiểm workflow và preview silent; không tạo canonical story mới hoặc gọi thêm TTS.


Đã hoàn thành scope kỹ thuật của bài thử: [báo cáo r3](probe-report.md), [evidence](probe-evidence.json), [QA](probe-technical-qa.json), [metrics](probe-metrics.json). Source ở films/muoi-mot-hai-muoi-probe; preview8giây silent dùng lại Minh/office/laptop và absolute action clock qua2shot. Source commit aadf12f. Một lỗi sổ chồng laptop đã sửa trong adapter.

[Review pilot hiện có](pilot-review.md) vẫn là self-review ảnh. Phần review độc lập/playback chưa kiểm chứng được giữ rõ; không giả PASS để đóng Phase02. G2 của probe NOT_VERIFIED, G4 NOT_REQUESTED. Giọng mới vẫn chưa ghép; không TTS bổ sung.
