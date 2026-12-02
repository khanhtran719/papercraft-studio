# Voice list và thử thoại An — 02/12/2026

Risk MEDIUM: thêm một RPC chỉ đọc dùng bearer; giữ giới hạn response, chặn redirect, lỗi không lộ secret và không tự retry. Không thay state machine TTS. Phân trang riêng `--page-size` / `--page`, `--limit` vẫn chỉ số câu TTS, cả hai mode mặc định dry-run.

| ID | Invariant / failure | Technique, boundary và oracle | Check |
|---|---|---|---|
| L1 | Đúng getUserVoices, limit/page; một page mỗi lệnh | Contract test theo JSON literal người dùng cung cấp; không giả định tên field trong result | focused + live |
| L2 | Pagination invalid và mixed mode dừng trước mạng | Unit + CLI boundary cases; integer dương, TTS limit giữ mặc định 3 | focused + regression |
| L3 | Auth/malformed/oversized/timeout không lộ token hoặc tự retry | Fault injection; 401/403 AUTH_REQUIRED, lỗi khác LIST_FAILED; max 1 MiB | focused |
| L4 | TTS/cache/CDN/lock/hidden input không hồi quy | Suite cũ có localhost redirect, PTY, disk recovery và subprocess lock | regression |
| L5 | Đúng hai câu An, giữ narrator và delivery r1 | Source-slice oracle, cue map và measured PCM/full decode; không synthesis 12 câu narration | trial artifacts |
| L6 | Skill/registry và pinned source hợp lệ | JSON/YAML/link readback + package checker | package/static |

Self-review bởi coordinator. Live response schema chưa biết trước; output giữ `result` JSON thay vì tự đặt tên voice. Chọn mã giọng là quyền thử và lưu candidate, chưa là nghe đạt. Không sửa delivery r1 hoặc ghi human acceptance mới.
