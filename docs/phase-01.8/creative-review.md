> **Lịch sử r3 — đã bị người dùng từ chối.** Tài liệu dưới đây không nghiệm thu source r4. Theo dõi sửa tại [r4](revision-r4/report.md).

# Creative review & reconciliation — phase-01.8-r3

Target MP4 `a6faaebb663ff305efb9840c6e8f78b7bb9f615c51a186c2403e855571e66f47`. Review engineering độc lập PASS; [review hình độc lập](revision-followup/independent-art-review.md) **PASS_WITH_NOTES cho STILL/POSE SAMPLES**. Overall pilot **HOLD**, vì chưa xem/nghe trọn video ở tốc độ thật. Không có human acceptance.

## Evidence quan sát

Coordinator xem preview sáu mốc, character/environment boards, 24 encoded keyframes trên contact sheet, handoff pose sheet và cut boundaries; ảnh lớn f1071/1937. Reviewer riêng xem ba ảnh đính kèm và ảnh lớn 0/849/901/1071/1518/1937. Raw review đối chiếu target hash với metadata; coordinator delivery verifier tự hash MP4 và receipts. Phạm vi hai việc khác nhau.

Cửa hàng sáng ấm giữa phố tối đọc được; paper identity/trang phục giữ qua shot, An tách khỏi nền. Ảnh contact thể hiện cùng túi từ quầy tới An và khách, không thấy duplicate tại samples. Hai endpoint có miệng/brow/hand khác nhau. Những nhận xét này không khẳng định animation mượt, narration tự nhiên hoặc tác động cảm xúc khi xem trọn phim.

## Findings và disposition

| ID | Trạng thái r3 | Evidence / giới hạn |
|---|---|---|
| C01 MAJOR | RESOLVED trong still scope | Phố xanh tối / practical warm shop; encoded f0/901/2355 |
| C02 MAJOR | RESOLVED lỗi endpoint giữ nụ cười | f1518 smile, f1937/2355 questioning mouth/hand-on-chest; diễn tiến emotion chưa kiểm ở C05 |
| C03 MINOR | DISCLOSED phần còn lại | Nhân viên không che An; tangency tay Huyền/nhân viên còn ở R3-STILL-02 |
| C04 MINOR | OPEN | Locomotion/continuity toàn đoạn chưa xem real-time |
| C05 MAJOR | OPEN — verification blocker | Full-speed audiovisual review chưa có; independent still review chỉ đóng phần independence cho ảnh |
| R3-STILL-01 MINOR | DISCLOSED | f1518: gaze pride nhìn trái thay vì cửa hàng/Huyền; sắc thái pride chưa đặc hiệu |
| R3-STILL-02 MINOR | DISCLOSED | f1071/2355: tay hai nhân vật nền chồng; không che chủ thể An |

Không mở thêm vòng mỹ thuật ngoài focused follow-up được giao. Hai notes mới không blocking theo reviewer; giữ chúng công khai cho playback review. Nếu playback cho thấy lỗi có tác động lớn hơn, sửa có phạm vi trên revision mới, không sửa lén bản đang được review.

## Rubric

Raw reviewer chấm **Art 4/5**, **Composition 4/5**, **Static poses/contact/endpoints 3/5**, và giới hạn ba tiểu mục tĩnh, 30/100 weight chưa phải ba category được kiểm hoàn chỉnh. Báo cáo gate bảo thủ chỉ ghi **Art Direction 4/5, observed weight 10/100**, 90/100 chưa kiểm đủ; không đưa overall film score. Actual animation, narration, pacing và emotional impact không chấm. [Machine-readable reconciliation](review-verdict.json).

## Bước còn lại

[Review request](review-request.md) có đúng file/hash, intervals và nội dung cần nghe/xem. Runtime hiện chỉ cung cấp static-image perception, không có continuous audiovisual perception. G2 HOLD, G3 NOT_PROMOTED dù raw mechanical PASS, G4 PENDING. Đây là giới hạn chưa hoàn thành nghiệm thu Phase 01.8, không có nghĩa được bắt đầu Phase 02.
