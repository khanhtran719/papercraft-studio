# Quy tắc phối hợp

1. Director tạo task: purpose, role/actor, input snapshots, expected outputs, allowed write paths, acceptance criteria, limits, retry/stop conditions và evidence requirements.
2. Kiểm input fresh và single writer trước dispatch. Không có tool: ghi execution_mode=coordinator-direct; không tạo chat thay cho worker.
3. Producer nhận context cần thiết, tạo output. Timeout/interrupt giữ PARTIAL và gaps; output tồn tại không là COMPLETE.
4. Reviewer ghi report riêng, producer không sửa raw review. Reviewer được quyền HOLD/BLOCKED.
5. Director reconcile findings; producer revise owned artifact; reviewer/recheck bind hash mới. Không đổi severity để đạt điểm.
6. Checkpoint ghi stage, task outstanding, source revision và decisions. Resume đọc actual files trước cached gate labels.

Art và narration planning có thể song song sau treatment ổn định. Storyboard cần beat/treatment, performance cần shot/assets. Producer/reviewer không đồng thời ghi canonical artifact. Một coordinator ghi state; file contract không khóa process hoặc ngăn writer ngoài hệ thống.

Internal gates không tự yêu cầu xin phép. G4 cần user acceptance thực cho đúng revision; upstream chưa duyệt vẫn được pre-production validation. Không chờ G4 để lập kế hoạch hay tự nâng nó khi tasks đã COMPLETE.
