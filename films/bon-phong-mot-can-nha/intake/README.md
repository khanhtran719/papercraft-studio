# FLAGSHIP-015 — Bốn phòng, một căn nhà

**Đọc [kịch bản cuối](final-script.md) trước.** Kịch bản tiếng Việt, ngôi thứ hai, về kinh tế một homestay bốn phòng trong căn nhà gia đình ở Đà Lạt. Vy từng làm đặt phòng khách sạn; một năm tự đón khách khiến cô phải cân lại giá phòng, tiền, công và quyền sống của những người cùng nhà.

Bàn giao ngày 03/12/2026. Bối cảnh truyện: chuẩn bị cuối2023, vận hành2024; không mô tả giá hay pháp luật hiện tại. Toàn bộ nhân vật, nhà, giao dịch, điều khoản và số tiền là hư cấu. Nhà được gia đình cho sử dụng, không vay hoặc thuê nguyên căn; kết quả không đại diện mô hình thuê villa, mua đất hay mọi homestay.

**Thời lượng ước tính:17,89–20,33phút**, từ4.472đơn vị cách trắng của lời dẫn, tốc độ250–220đơn vị/phút, chưa tính nhịp nghỉ. Chưa có đọc/nghe đo thời gian. Tên chương và lời framing không nằm trong phép tính.

## Hồ sơ cần thiết

|Muốn xem|Tài liệu|
|---|---|
|Câu chuyện sạch để đọc|[Final script](final-script.md)|
|Brief, nhân vật và chuỗi quyết định|[Brief](brief.md), [thiết kế](design.md)|
|Nguồn, câu hỏi nghiên cứu, giả định|[Research](research.md) **bắt buộc đọc cùng [đính chính phạm vi L01](research-correction.md)**|
|Tiền và công thức|[Ledger](ledger.json), [kết quả replay](ledger-verification.json)|
|Hai lượt độc lập và phạm vi thực|[Editorial review](editorial-review.md); raw/execution receipts được liên kết trong báo cáo|
|Bản trước sửa và quyết định biên tập|[Draft](draft-v1.md), [revision log](revision-log.md)|
|Kiểm tra đúng bản cuối|[Integrity audit](integrity-audit.md), [verification](verification.json)|
|Trạng thái và evidence binding|[Project state](project-state.json), [G4 assessment](g4-final-assessment.json)|

## Đã hoàn tất và giới hạn

S1 tổng hợp sáu nhóm xuất xứ hữu ích với nguồn thuận/nghịch và giới hạn; không coi số phòng/giá trên báo là input mô hình. S2 thiết kế và viết toàn bản bởi một tác giả. S3 critic context mới đọc đủ bảy chương, ghi ba Minor và các điểm mạnh cần giữ. S4 auditor khác đọc draft/ledger/research, kiểm số học độc lập; không mở lại nguồn gốc. Cả hai runtime có kết quả và receipt thật.

Tác giả thực hiện một vòng sửa: gieo nhu cầu thu nhập riêng, cho thấy công việc thực tế của lượt ở dài, gọn phần tổng kết tiền. Các chương2,3,5,6 nguyên trạng. Bản cuối được coordinator đọc lại toàn văn và kiểm diff, số liệu, thời gian, fact/fiction và giới hạn claim. Đây là self-review cuối, không giả làm lượt đọc final của hai reviewer.

Một lỗi provenance được đính chính: research gốc ghi đã đọc Điều8 NĐ142 nhưng ảnh không hiển thị; nhận định này bị rút. Bản đã gửi reviewer giữ nguyên bytes, addendum có quyền ưu tiên, G1 mới và G4 tiêu thụ correction. Không có claim trong script dựa Điều8. Thuế trong ledger là quỹ dự trữ mô phỏng, không nghĩa vụ thuế thực được xác nhận.

G1–G4 PASS **trong phạm vi hồ sơ**; G5 PENDING chờ bạn nghiệm thu đúng bản cuối. Không có confirmed Critical/material HOLD còn mở trong claim đang giữ. 165 phép kiểm số học native đạt; 923 tệp baseline được xác nhận không đổi. Số học không chứng minh chất lượng nghệ thuật, khả năng sinh lời hoặc tuân thủ pháp lý thực tế.

Hạn chế còn lại: chưa có trải nghiệm người vận hành được phỏng vấn trực tiếp, listener/practitioner review, thời lượng đo thật, audit thủ tục từng địa chỉ, quyết toán thuế, dòng tiền/đặt phòng từng ngày, giá thanh lý hoặc chi phí cơ hội căn nhà. Chương7 vẫn cần người nghe thật đánh giá việc theo dõi các đại lượng. Bằng chứng so portfolio chỉ là các đoạn mở đã chọn, không audit toàn corpus.

## Kiểm lại

Từ repo root:

```sh
python3 projects/FLAGSHIP-015/verify-ledger.py
python3 studio/foundation.py check projects/FLAGSHIP-015
python3 studio/foundation.py resume projects/FLAGSHIP-015
```

Ledger replay xác nhận số học mô phỏng; foundation check xác nhận state/hash/evidence ở stage hiện tại. Hai lệnh không chấm văn chương hoặc thay nghiệm thu. `resume` phải dừng ở `AWAIT_DESIGNATED_HUMAN`.

Final SHA-256: `005da22f402c0e24031256aac950f97ad4d647fa1bd60a25d8af9c7b4a5eb2e8`.
Baseline: `7d08f37ee6c4121f1d829f4236dcea9bf447b2dc`; commit nghiên cứu/draft: `8d6c67b`. Commit bàn giao nằm sau commit này trong lịch sử Git cục bộ. Không push/publish và không đổi architecture, agents, skills hoặc standards.

Đã dừng ở bản này để người dùng nghiệm thu. Khi đọc, phản hồi hữu ích nhất là chỗ mất mạch ở phần tiền, mức tự nhiên của lời dẫn và việc các quyết định của Vy có khiến kinh tế homestay trở nên dễ hiểu hay không. Chưa suy rằng người nghe thực sự có các trải nghiệm mong muốn ấy.
