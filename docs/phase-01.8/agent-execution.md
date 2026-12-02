# Actual agent execution — r3

Production vẫn **coordinator-direct** cho Director, Adaptation, Storyboard/Editor, Art/Performance, Sound và Pipeline. Có bảy TOML trong project; không có bằng chứng native named custom-role dispatch. Không giả định cấu hình đồng nghĩa invocation.

Follow-up phát hiện Codex CLI hỗ trợ fresh `exec --ephemeral --sandbox read-only`. Đã thực thi ba lượt reviewer riêng: engineering ban đầu, recheck engineering và encoded-stills review. Một lần khởi tạo đầu thất bại; retry có log riêng, không chạy trùng job. Không tạo sidebar chat bền vững hoặc sửa global config.

[Execution receipts](agent-execution-evidence.json) lưu context IDs từ `thread.started`, input/output hashes, raw JSONL events, exit/outcome và runtime-reported usage. Recheck: 307,36s; art: 249,20s từ `/usr/bin/time -l`. Đây là end-to-end process duration gồm startup/inference/tools/I/O; không phải orchestration overhead. Lần đầu không có stopwatch → không suy từ mtime. Không xác nhận model ID/effort vì event stream không cung cấp.

[Review đầu](revision-followup/independent-engineering.md) tìm thêm hai lỗi MAJOR. [Recheck](revision-followup/independent-engineering-recheck.md) xác nhận đóng cả hai, PASS engineering. [Review hình](revision-followup/independent-art-review.md) PASS_WITH_NOTES trong still/pose scope. Các raw reports giữ nguyên, kể cả câu reviewer không tự kiểm được launcher identity; coordinator có bằng chứng actual fresh contexts ở receipt riêng. Đây không phải tự-review của producer được đổi nhãn.

Chưa có full-speed audiovisual review hoặc human acceptance. Không tuyên bố đủ bảy agents đã chạy, không biến review kỹ thuật/ảnh thành G2/G4 PASS. Model calls dùng môi trường Codex hiện có; không render cloud hoặc upload media lên dịch vụ lưu trữ.
