# S4 — Final integrity, phạm vi và giới hạn

Actor `author`, coordinator/lead writer; **self-audit** sau sửa, không independent final review. Đã đọc liền toàn final203 dòng, đối chiếu research.md, design.md, raw review, diff và actual files. Final: [Người viết phần tiếp theo](final-script.md), SHA-256 `7687f09c36f98f6007af5a26ba375355c2b77f8f7cd7cc5c7b077d76b6def4e5`.

## Claim / continuity review

|Scope, locator final|Oracle và nhãn|Kết quả trong phạm vi|
|---|---|---|
|C1 L19, C2 L43, C5 L151/167: trợ lý sửa nhiều tệp, chạy thử, giải thích|SOURCE S05 overview/process; hoạt động và tốc độ của nhóm này SIMULATION A01/A05.|PASS-scope: capability chung có nguồn; không quảng bá hãng/phiên bản hoặc hệ số năng suất.|
|C2 L43–73: mẫu lịch và đáp án cùng bỏ ngoại lệ|A02/A03, đọc trace17→19→17; S04/S05 chỉ hỗ trợ giới hạn của kiểm, không xác nhận sự cố.|PASS logical simulation: đổi phòng đáng lẽ giữ19; code được kể trả về17. Lỗi trong truyện có chủ ý, không phải kết quả được tác giả chấp nhận là đúng.|
|C3 L77–103: dừng feature không khôi phục được thông báo; có cập nhật hợp lệ cùng tồn tại|A04/A06 và actual script: giới hạn một trung tâm, trước buổi học, đối chiếu rồi sửa từng phạm vi.|PASS continuity: sáu buổi thay đổi không bị đồng nhất với sáu lỗi; không chép đè dữ liệu mới; không xóa cuộc gọi cần làm.|
|C4 L117–141: chờ duyệt, hiểu lời giải, học của An|S01 giới hạn phép đo năng suất; S03 học ngắn hạn; S02 self-report; outcomes của Minh/An là SIMULATION.|PASS scoped claims. Không suy AI luôn gây mất kỹ năng hoặc việc hướng dẫn chắc chắn tạo tiến bộ dài hạn.|
|C4 L119–125: diễn biến sau revision|Diff đúng một đoạn; đọc cả đoạn họp và đoạn code.|PASS N014-EDR-001 đã rõ tham chiếu; không đổi data/decision.|
|C5 L145–175: prototype tạo yêu cầu mới, stale preview|A01, design continuity. Preview cũ được kể ghi lại dữ liệu sau thay đổi của người khác; đây là luồng mới, khác lỗi dựng từ lịch mẫu ởC2. Guard kiểm/ghi cùng thao tác và yêu cầu xem lại nằm trongL163.|PASS logic fiction ở mức kể; không có implementation để kiểm isolation, versioning hoặc race khác. Không tuyên bố đã kiểm phần mềm chạy thật. Giữ đây là câu hỏi cần người làm nghề nhận xét độ thuyết phục.|
|C1→C6: tuổi/kinh nghiệm/quyền/vị thế|Actual script và outline:28tuổi/bốn năm nghề; Minh đề xuất/viết, Hương giao/duyệt, Thảo xác nhận vận hành; An giữ quyền tự làm.|PASS: không tự phong founder/lead, không quyết định thay người dùng; chuyển tháng1→3→4→6→9→11. Học nhiều tuần và một năm công việc được kể lược, không tính là một lượt sửa.|
|C3 L107 và C6 L187: cơ hội đã mất|Hai passage đối chiếu, cùng mảng thông báo giao người khác.|PASS: cuối không trả lại cơ hội để bù mọi thiệt hại. Luồng lịch nhỏ hơn tham vọng đầu được nói rõ.|
|FramingL3, C6 L195–203|Fiction note; sources không cấp dự báo lao động; hoạt động học nhạc là mô phỏng.|PASS: nghề tương lai chưa biết; Minh quyết định cá nhân chưa bỏ nghề. Không kết luận AI không thay được con người hoặc ai dùngAI cũng giữ được việc.|
|Tiền, luật, dữ liệu riêng|Không lương/giá/thuế/số tài chính quyết định plot; chính sách quyền công ty A05 hư cấu.|Không cần ledger tài chính hoặc audit luật; không tuyên bố cơ sở tuân thủ đầy đủ pháp luật. Nguồn công khai chỉ paraphrase/pointer, không commit raw transcript hay dữ liệu khách.|

## Tính nguyên gốc và lời dẫn

Tác giả viết mới toàn manuscript. Không dùng câu thoại/plot của một real practitioner; không tái đọc/sao chép transcript gold. So sánh hẹp với các đoạn004 được nêu ởdesign.md: có motif nghiệp vụ ngoài ticket, nhưng nhân vật làm thuê và chuyển cách học/nhận việc; không tái dùng business founding/công nợ/định giá. Không thực hiện plagiarism scan toàn web/corpus, không claim bằng chứng tuyệt đối về originality.

Textual narration: đã đọc toàn văn; phần thuật ngữ gắn việc làm, không tên framework/hãng. C5 có mật độ kỹ thuật cao hơn các đoạn khác, là trade-off còn lại; người nghe phổ thông có thể cần đọc chậm. Đây chưa là measured read-aloud. Counts/range nằm ởverification.json; tốc độ220–250 đơn vị cách trắng/phút giữ từbrief, không chỉnh để báo đạt. “Đơn vị cách trắng” không tương đương từ ngôn ngữ học tiếng Việt.

## Kết luận

**PASS trong phạm vi trên**: không phát hiện confirmed Critical hoặc material HOLD còn mở. G4 chỉ phản ánh internal integrity; không phải chất lượng đã được người dùng chấp thuận. NOT RUN: người đọc bấm giờ, listener comprehension, practitioner review Việt Nam, thực nghiệm AI productivity, kiểm ứng dụng phần mềm thật. Các giới hạn không được dùng để giấu factual claim trọng yếu; script không chứa các claim rộng ấy.
