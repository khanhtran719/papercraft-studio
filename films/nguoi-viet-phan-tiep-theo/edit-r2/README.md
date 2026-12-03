# Bản dựng r2 — mở đầu và tên chương

**03/12/2026:** đã xuất [hai demo A/B](demos/README.md) theo yêu cầu mới nhất. Full-film r2 vẫn chưa xuất; đây là checkpoint preview để chọn treatment.

Scoped creative revision theo yêu cầu người dùng ngày 03/12/2026. Bỏ hai câu framing u002 khỏi lời đọc; giữ source canonical và bản r1. Người dùng chọn tên chương trên cảnh rồi mờ dần.

Mở đầu 6 giây: Minh đang làm việc, máy quay tiến chậm; tên phim hiện trên cảnh rồi tan. Sau đó bắt đầu “Mười một giờ hai mươi, bạn hết việc để gõ.” Chuyển động tiếp tục xuyên điểm bắt đầu lời kể. Tên sáu chương nhỏ ở phần dưới khung hình, có fade; không dùng bảng nền sáng. Không tạo voice mới hoặc đổi tốc độ.

Chỉ capture các shot bị ảnh hưởng. Các shot còn lại giữ nguyên encoded segments với dependency/hash proof; nối trên cùng lưới 30 fps. Audio sau phần mở đầu giữ nguyên từng mẫu PCM của master r1; 270 cue còn lại chỉ dịch thời gian. Media mới ở `../media/edit-r2/`; source cũ và delivery r1 không thay đổi.

Risk MEDIUM: mapping frame/cue sai, bỏ nhầm lời, reuse stale pixels hoặc title che diễn xuất. Kiểm pure timeline và motion; input hashes; actual rig contacts/seek; encoded samples; full decode/PTS/subtitle/audio; decoded frame order so từng segment. Phép kiểm số không thay xem/nghe tốc độ thật hoặc human acceptance. G4 của r2 PENDING.

Coordinator tự thực hiện; không nhận là independent review. Trạng thái hoàn thành và kết quả thực tế được ghi sau khi xuất và kiểm tra.
