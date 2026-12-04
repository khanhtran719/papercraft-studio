# Phase 02.12.2 — visual review bổ sung

Ngày 04/12/2026. **PARTIAL/HOLD**: đã xem hình thật trong hai chat mới; review pack r1 chưa đủ để kiểm hết các câu hỏi. HEAD được review: `7ac6221ca3d830ccb9e4eaa7e88828149768e5da`. State giữ rev3/B, pilot-only, `sequence:n015-threshold`.

Hai reviewer có execution/context riêng, khác producer; coordinator chỉ tổng hợp, không xem ảnh. Đây là independent AI visual review, chưa là human/design approval. [Evidence tổng hợp](evidence.json) lưu binding và bản sao nguyên byte của receipts. Các receipt cũ của .1/.2 giữ nguyên.

| Selection / context | Payload ảnh đã phát | Dư cap 2.000.000 byte |
|---|---:|---:|
| Overview gốc + sheet / `01a23f07-cce2-73f1-99a2-e72a3a5af75e` | 1.971.928 | 28.072 |
| Sheet + hai crop / `01a23f08-2799-72f2-9a32-bdcac389f909` | 731.680 | 1.268.320 |

Mỗi ảnh được phát một lần trong từng context; sheet xuất hiện ở cả hai context và được tính riêng. Overview có thêm hai lần nạp không phát ảnh khi xử lý schema/MIME. Tổng byte trả về của mọi lần nạp là NOT_MEASURED, nên không claim toàn bộ quá trình đạt cap. Transport và active-context tokens đều NOT_MEASURED; file bytes, base64 bytes và token counters được tách riêng.

[Review overview](overview/review.md): sheet giữ khối nhà, màu chính và quan hệ lối vào. Mép bậc, khung cửa sổ và texture giảm khả năng đọc. Mái/tường che phòng và vị trí cầu thang ngay trong ảnh gốc; đây không phải lỗi do sheet và chưa chứng minh layout sai. Finding `OVR-VIS-001` MAJOR chỉ chặn claim đã kiểm bố trí nội thất; `OVR-VIS-002` MINOR ghi giới hạn chi tiết ở sheet.

[Review crop](crops/review.md): cánh/khuôn cửa và mép các bậc giữa đọc được. `VIS-02122-CROP-001` MAJOR: crop cắt mất chân cửa–sàn. `VIS-02122-CROP-002` MAJOR: crop thiếu toàn bộ chỗ nối chiếu nghỉ. Đây là thiếu hụt evidence; không suy thành lỗi va chạm. Door/stairs/kitchen originals chưa được xem, nên chưa có so sánh bảo toàn chi tiết với các original đó.

Các finding còn OPEN trong [findings.json](findings.json), **chưa đăng ký vào production state**. R4 approval, source full-film approval, R2 reuse proof/media, canonical layout/parity và ownership lịch sử vẫn chưa được giải quyết.

Telemetry reviewer: overview 48.646 last-input tokens trước phát ảnh, checkpoint sau review ở 62.757; crop 35.897 trước ảnh, 44.800 sau ảnh, 58.133 tại phép đo cuối. Đây là proxy từ log, không phải occupancy hay token tích lũy. Coordinator lưu checkpoint và ngừng đọc lớn ở ngưỡng; không nạp ảnh. Vi phạm context policy ở các phiên .1/.2 trước vẫn **NOT_MET**, không được sửa bằng kết quả lần này.

Pack check và validator của engineering receipt đã chạy lại PASS. Không đổi helper/code; giữ evidence 216 tests từ commit đầu vào, không nhận là đã chạy lại suite. [Checks mới](checks.json) ghi package, integrity và giới hạn của validation. Không render, sửa state/gates/media, push/merge hoặc mở .3.

Bước tiếp theo duy nhất trong [next packet](next-packet.json): tạo **revision review-pack mới** từ originals hiện có, crop đúng chân cửa và các đầu chiếu nghỉ rồi review lại theo cùng câu hỏi/cap. Vùng vẫn bị che phải giữ NOT_VERIFIED; không tự dựng hay chỉnh layout để lấp bằng chứng.
