# Design — Người viết phần tiếp theo

G1 đã PASS trong phạm vi research.md. AUTHOR SIMULATION toàn bộ plot/nhân vật/nghiệp vụ. Câu trung tâm: khi có thể tạo phần mềm nhanh hơn khả năng tự hiểu hết, Minh sẽ dùng lợi thế ấy để thành người như thế nào trong nghề?

## Concept và khác biệt

Chọn career ownership trong nhóm sản phẩm có sẵn. Hai phương án bỏ: freelancer cạnh tranh báo giá (kéo về startup/economics giống004); thi tuyển với AI (ngắn hơn nhưng dễ thành luận đề mất việc, thiếu thời gian sống với hậu quả). Concept chọn có cả công việc thuận lợi và giá của thiếu hiểu biết; AI vẫn được dùng hữu ích đến cuối.

Đối chiếu có giới hạn với actual FLAGSHIP-004: đã đọc mở đầu C1, C2 và các đoạn cuối C9–10; không tuyên bố đọc lại toàn004. Có motif chung là quy tắc ngoài ticket và kiểm bằng người khác. Engine khác:004 đổi quyền sở hữu để bán/định giá/bàn giao;014 vẫn nhân viên, không định giá hợp đồng hoặc tuyển người bằng vốn mình. Quyền phân công thuộc Hương, quan hệ học giữa Minh/An và việc chứng minh năng lực qua AI là chuỗi chính. Không tái dùng cuộc gọi phiếu xuất trùng, sự cố mạng, khách lớn/công nợ hay runway chủ doanh nghiệp.

## Nhân vật và quyền

Minh28, bốn năm phát triển backend, quen codebase và sửa việc phạm vi nhỏ. Muốn sở hữu một mảng từ đầu tới cuối; sợ mãi là người được gọi sửa lỗi lặt vặt. Tin tốc độ mới cho phép chứng minh ngay khả năng đó. Không toàn năng: quyền phát hành do lead duyệt, không biết lịch đã hẹn riêng nếu không đọc dữ liệu/hỏi người dùng.

Hương: lead, muốn giao được việc và giữ lịch phát hành; từng bỏ sót cùng Minh, không là người khôn hoàn hảo. An: junior muốn tự giải được việc, dùng AI thành thạo nhưng có chỗ chưa hiểu, có quyền không nhận lời giải hộ. Thảo: vận hành trung tâm nhạc, cần lịch không làm mất thỏa thuận, không có bổn phận dạy programmer và không chịu gọi lại phụ huynh mãi. Quan hệ có lịch và ưu tiên riêng, không làm gia đình bệnh hay sa thải để tăng áp lực.

## Outline, progression và deletion test

|Chương / thời điểm|Chức năng và chuỗi hệ quả|Tri thức / quyền biết|Ngân sách đọc|
|---|---|---|---|
|1. Việc xong trước bữa trưa — tháng1|Minh dùng AI làm phần xuất lịch vốn quen, kết quả hữu ích; xin phụ trách thay lịch cả khóa.|Tool giúp thực hiện; tham vọng dựa năng lực thật. Bỏ chương mất lý do tự tin.|450–500 units|
|2. Những ô đã chuyển màu — tháng3–4|Nhận nhiều việc, dùng mẫu lặp để dựng lại lịch, cả test/duyệt thiếu ngoại lệ. Bản pilot chỉ đổi phòng nhưng trả buổi đã dời về giờ cũ.|Test theo cùng mô hình sai. Bỏ chương mất cause của lỗi.|600–650|
|3. Lịch hẹn không nằm trong đề bài — tháng4–5|Dừng tính năng, đối chiếu trước/sau, thông báo đã gửi phải xử lý; sửa ca hồi quy trước. Minh mất việc mới muốn nhận.|Code rollback khác khôi phục dữ liệu/niềm tin; giữ quyết định khách. Không trả sạch hậu quả.|600–650|
|4. Phần việc không được tính — tháng6–7|Bản sửa ổn nhưng queue review tăng; An không hiểu code được làm hộ. Hương chốt thời gian review/mentoring bằng cắt scope.|Hoàn thành khác hiểu; quản lý công suất; người mới có ambition riêng. Bỏ mất causal career change.|500–550|
|5. Đến lượt người khác cầm bàn phím — tháng9|Một đợt chuyển lịch thật buộc Minh/An kiểm giới hạn mới: dữ liệu đã đổi sau preview. AI giúp dựng thử; người dùng quyết định ngoại lệ.|Tiến bộ thêm ở stale preview/concurrency, không lặp cùng buổi học đạo đức. Thu hẹp phạm vi có giá tiến độ.|550–600|
|6. Buổi tối vẫn còn việc — tháng11|Minh chưa có title mong muốn, mảng mới đã giao người khác; có quyền nhỏ hơn nhưng thực, tối dành tập đàn quay lại. Kết ở hành động học dở dang, không quyết định hộ tương lai nghề.|Tri thức vẫn cần tập, lợi thế AI vẫn còn; không bảo đảm giữ việc. Bỏ mất life/career đối chiếu.|550–600|

Target3.300–3.550 units ≈13,2–16,1phút ở220–250 units/phút. Không đủ thì sửa chức năng, không thêm triết lý. Thời gian4/2026 cần tiến triển gấp,6–7 kể lược,9 cảnh thử tương tác,11 có chậm lại. Hook hiện tại, không flash-forward trùng004.

## Continuity / expected outcome oracle

Cùng một buổi lớp có ID bất biến, ví dụ buổi thứtư đã được đổi riêng từ17giờ sang19giờ. Thao tác bulk đổi phòng phải giữ19giờ; code sai dựng từ mẫu17giờ. Lịch thử đơn giản không có trường hợp đó nên pass. Phụ huynh nhận thông báo trước buổi học; Thảo gọi xác nhận để tránh tới sai giờ. Không phải thực tế đã xảy ra, không bảo chương trình toàn hệ thống an toàn.

Về sau, preview09/2026 chỉ là ảnh chụp trước thao tác. Nếu Thảo sửa giờ giữa preview và confirm, commit phải yêu cầu xem lại; không tự ghi đè bằng ảnh cũ. Đây là quy tắc mô phỏng đủ kiểm logic, không triển khai code/benchmark. Tên/địa điểm/tháng thống nhất; không có ledger tiền do không plot tài chính.

## G2 assessment

PASS-scope tự đánh giá: lời hứa nghề AI rõ; ambition/vision/gap thể hiện bằng nhận trách nhiệm; causal link giữ cơ hội đã mất và lao động đối chiếu; thế giới có lịch người dùng và roadmap riêng. Kết không thăng chức cứu toàn bộ hay kết luận con người luôn hơn AI. Cần critic actual draft đánh giá lại tính tự nhiên, density kỹ thuật và closure. Đây chưa là bằng chứng đã viết hay.
