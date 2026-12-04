# Review hình độc lập — Phase 02.12.2

**Verdict: PARTIAL.** Cánh/khuôn cửa và mép các bậc nhìn rõ; ngưỡng cửa cùng điểm nối cầu thang–chiếu nghỉ **NOT_VERIFIED**. Hai crop trung tâm chưa phủ đủ mục tiêu. Đây là thiếu hụt bằng chứng, chưa phải lỗi thiết kế.

Reviewer: generic AI visual reviewer, chat `01a23f08-2799-72f2-9a32-bdcac389f909`, khác producer `01a23ef5-d266-7281-96f7-97e91436f6a4`. Context mới, trực tiếp xem đúng ba ảnh một lần; không nhập chat/ảnh cũ, không gọi custom role/model. Nhãn: **independent AI visual review**, chỉ trong scope đã nhìn.

## Kiểm tra cửa/ngưỡng

Trên sheet 1280×720, ô trên phải: cửa xanh và khuôn sáng phân biệt rõ với tường, người và lan can. Các đường mép song song, mặt trim sáng/tối tạo cảm giác có chiều sâu phù hợp phong cách giấy. Crop 480×270 làm rõ khuôn đứng, cánh, tay nắm; đây là điểm mạnh của crop.

Tuy nhiên, crop chỉ tương ứng sheet `[800,90,1120,270]`. Chân cửa–sàn nằm thấp hơn, khoảng `[910,295,982,342]`, lại bị lan can che một phần trên sheet. Crop kết thúc trước ngưỡng và chân người. Vì vậy, xác nhận được cửa đọc rõ và trim gợi độ dày; chưa đủ để xác nhận ngưỡng, độ dày thực của cánh hay toàn tiết diện tường là hợp lý.

**VIS-02122-CROP-001 — MAJOR / evidence gap / OPEN.** Vùng liên quan: crop `[125,0,278,270]`, đặc biệt mép dưới `[135,228,278,270]`; mục tiêu thiếu tại sheet như trên. Hệ quả: không trả kết luận đầy đủ cho câu hỏi ngưỡng/độ dày. Đề nghị producer chọn lại crop bao chân cửa, mép cánh/khuôn và sàn tiếp giáp. Nếu vẫn che khuất, giữ NOT_VERIFIED; không mặc định sửa hình học.

## Kiểm tra cầu thang–chiếu nghỉ

Sheet, ô dưới trái, cho đọc hướng các vế thang và lan can. Crop tương ứng sheet `[160,450,480,630]`: tập trung vào phần giữa vế thang chéo và lan can phía trước. Trong crop, vùng `[145,19,467,211]` cho thấy mặt bậc màu giấy, dải mép nâu và khoảng sáng giữa bậc; phân lớp giấy tại những mép lộ ra đọc được. Các đường tay vịn và trụ giúp hiểu hướng thang.

Crop không bao trọn chiếu nghỉ phía trên (sheet khoảng `[108,376,254,460]`) hoặc vùng đổi hướng phía dưới phải (`[438,570,537,670]`). Phần góc phải dưới crop `[376,160,480,270]` bị giới hạn bởi mép ảnh và lan can. Sheet cho định hướng, nhưng độ nhỏ và che khuất chưa đủ xác nhận mối nối. Không suy giao cắt vật lý từ những đường chồng nhau trên ảnh.

**VIS-02122-CROP-002 — MAJOR / evidence gap / OPEN.** Hệ quả: mép bậc giữa vế được đánh giá, mối nối chiếu nghỉ vẫn NOT_VERIFIED. Đề nghị crop riêng từng đầu nối, gồm toàn chiếu nghỉ và bậc kề; giữ đủ ngữ cảnh để nhận ra đầu/cuối vế. Không yêu cầu sửa source dựa riêng vào ảnh này.

## Bằng chứng và giới hạn

HEAD, state/index SHA và ba ảnh khớp; `review_pack.py check` PASS chỉ về hash và ngân sách. Đã thực sự base64-encode file trước xem; payload trả về được đo và chặn cap trước từng lần phát ảnh: tổng 731.680/2.000.000 byte, dư 1.268.320. File gốc tổng 548.757 byte; chi tiết SHA, camera, lighting, occurrence ledger và telemetry nằm trong `evidence.json`.

Các bbox là pixel ước lượng từ ảnh đã xem, dạng `[x0,y0,x1,y1]`, không phải phép đo hình học. Frame theo index: NOT_RECORDED. Ảnh door/stairs gốc quá cap vẫn NOT_VIEWED; không có so sánh với bản gốc chưa xem. Camera/lighting là metadata index, chưa xác minh provenance capture.

Hai MAJOR chỉ chặn kết luận đầy đủ cho hai câu hỏi coverage; không tự tạo hay thay gate production. Không review full narrative/art, motion/audio, collision hoặc runtime geometry. Design approval, source approval và human acceptance: **NOT_GRANTED**. Coordinator nhận báo cáo để reconcile; repo/state/gates/media giữ nguyên.
