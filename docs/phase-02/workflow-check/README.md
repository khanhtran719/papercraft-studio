# Kiểm workflow Narrative — 02/12/2026

Baseline: 419ed81; làm trực tiếp main. Phạm vi được người dùng giao: cập nhật hồ sơ giọng, review pilot hiện có và kiểm khởi tạo một phim mới. Ghép hai câu thoại An vào pilot DEFERRED_BY_USER. Kids và Phase 03 ngoài scope.

## Hồ sơ giọng

Hai mẫu raw c0001/c0002 đã được người dùng chấp nhận tạm, có quote/scope/hash trong profiles/channels/narrative/dialogue-sample-decision.json. Không thay profile narrator hoặc media. Registry/skill/index đã đồng bộ.

Trial evidence ở docs/voice-trial/voice-list-and-dialogue/ thuộc commit 419ed81. Registry/skill mới làm freshness của record lịch sử thay đổi; không sửa receipts hoặc đổi nhãn PASS. Snapshot registry trước cập nhật giữ tại dialogue-voices-before.json. Audio không đổi; kết quả giải mã lịch sử vẫn là kết quả của các WAV đã ghim đó.

## Phần triển khai tiếp

Review độc lập chưa có native dispatch khả dụng trong tool discovery; coordinator sẽ chỉ ghi self-review. Playback/audio perception chưa được xác minh, không coi screenshot/metadata là đã xem nghe toàn clip. Thử phim mới dùng source excerpt riêng để kiểm workflow và preview silent; không tạo canonical story mới hoặc gọi thêm TTS.
