# Phase 02.12.2 — review-pack r2

Ngày 04/12/2026. **Đã sửa và kiểm chứng phạm vi crop; toàn phase vẫn PARTIAL.** Review-pack r2 được tạo từ originals R4/pass04 hiện có, không render cảnh hay sửa geometry. HEAD đầu vào `0b5e161b175294e830082d3f0119c15e21ea1a95`; film state giữ rev3/B, pilot-only, `sequence:n015-threshold`.

Thay hai crop giữa ảnh bằng crop cửa kéo xuống sàn và hai crop riêng cho đầu trên/dưới cầu thang. Các tọa độ dựa trên locator r1; phép kiểm rectangle containment chỉ hỗ trợ chọn vùng, không thay visual review. Bộ r1, originals và receipts cũ giữ nguyên.

Reviewer mới `01a23f43-cc88-7022-b3db-922e1d75da31` đã xem đúng bốn ảnh một lần, khác context producer. [Review thực tế](reviewer/review.md) xác nhận chân cửa, phần sàn liền kề và cả hai chuyển tiếp cầu thang nằm trong crop. Mép bậc và các dải giấy đọc được. Không có finding mới về khung crop trong mẫu đã xem.

Hai finding `VIS-02122-CROP-001` và `VIS-02122-CROP-002` được đánh dấu **RESOLVED_CROP_FRAMING** trong [resolution](resolution.json), chỉ cho đúng phạm vi này. Lan can/cột vẫn che một phần các mối nối; tiếp xúc khuất, độ dày vật lý và geometry/runtime parity vẫn NOT_VERIFIED. Không coi đây là lỗi hình học đã chứng minh hoặc phê duyệt thiết kế. Findings cũ không bị sửa; resolution mới chưa được director đăng ký vào state.

Ngân sách đo thực: 1.082.391 file bytes; **1.443.192 base64 bytes** cho cả dữ liệu trả về và ảnh đã phát; 4 loads/4 returns/4 emissions, không lặp, dư **556.808 byte** dưới cap 2.000.000. Chỉ đổi MIME header để công cụ hiển thị PNG/JPEG, giữ payload. Coordinator không nạp ảnh. Transport bytes và active-context tokens: NOT_MEASURED.

Last-input proxy của reviewer: 29.485 lúc bắt đầu, 35.733 trước ảnh, 51.264 sau ảnh và 62.786 trước final; đã ghi checkpoint 60k, không đọc lớn thêm. Đây không phải token tích lũy hay occupancy. Lỗi metadata/report-size trong quá trình làm được ghi ở receipt; không có lần nạp ảnh lặp. Vi phạm context policy của các phiên trước vẫn NOT_MET.

Pack hash/binding, đối soát byte và receipt validator PASS. Helper/code không đổi; không chạy lại Python suite, giữ evidence 216 tests của implementation hiện có. [Checks](checks.json) ghi kiểm tra package và integrity lần này. Door/stairs/kitchen originals chưa được xem trực tiếp; không claim so sánh đầy đủ chi tiết với các originals đó.

[Handoff sinh từ state](state-handoff-observed.json) trả `AWAIT_PACKET_REGISTRATION`, `dispatch=false` sau kiểm tra process/lock hiện tại. Đây là projection chỉ đọc, chưa adopt output hay cấp quyền. Observation có hạn 300 giây; phải kiểm lại khi resume.

[Bước kế tiếp](next-packet.json): director chuẩn bị packet mới và đối soát/đăng ký các output đã biết bằng contract hiện có. .3 vẫn chưa bắt đầu. Source approval, R4 design approval, R2 reuse/media, ownership lịch sử và canonical layout/parity không được đóng bằng review crop này. Không push/merge.
