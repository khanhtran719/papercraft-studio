# Điều chỉnh phạm vi theo người dùng — 03/12/2026

Người dùng xác nhận: “Phần liên quan đến rùa và thỏ này không phải trong phase hiện tại nên bạn bỏ qua đi.”

Chỉ đạo này thay thế cách diễn giải trước đó của coordinator rằng yêu cầu hoàn tất Phase 02 mở lại Kids AV01. Cách diễn giải đó sai phạm vi. Dừng công việc AV01 trong chat này; không lấy AV01 làm điều kiện chặn nghiệm thu phần runtime/Narrative hiện tại, không tự tiếp tục, render, sửa hoặc xóa các thử nghiệm đó.

Đã kiểm tra không còn process production.py/diagnostic probe/Codex CLI của lượt này chạy. Lượt vừa rồi tạo MT1-r1 và MT2-r1, mỗi clip 240 frames/8 giây, technical QA PASS nhưng creative findings còn mở. Chỉ chuẩn bị và kiểm ảnh tĩnh full-r1; chưa capture full sequence. Các sửa nháp tiếp theo còn chưa qua kiểm reach tay A10 (33 frames); không coi chúng là bản đã kiểm chứng. Giữ các artifact/receipts để truy vết; không commit phần AV01 trong đợt chốt Phase 02.

Phần đúng phạm vi tiếp tục từ shared runtime commit 02e1e0c và bằng chứng Narrative phase02-completion-r1. Hai pilot 2.479 decoded frames khớp baseline; hồ sơ và review cần đối chiếu đúng revision trước final disposition. Không thay phim Narrative đầy đủ đã bàn giao. Không mở Phase 03.

Workspace có commit mới từ công việc khác sau handoff; coordinator chỉ ghi điều chỉnh phạm vi này, không reset/revert hoặc nhận các commit đó là sản phẩm của lượt này.
