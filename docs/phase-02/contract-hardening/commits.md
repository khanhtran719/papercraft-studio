# Commit và phạm vi bàn giao F13/F14

- Nhánh: `main`; không push.
- Baseline render/runtime: `7d713714eb16d4ac7aaae56e2063987c06a844bb`.
- Code, tests, contracts và dossier metadata: `45c02f19e1e769eb1d4242794971f69c24bcbd57`.
- Commit bằng chứng/báo cáo: tra bằng `git log -1 --format=%H -- docs/phase-02/contract-hardening/commits.md`; không nhúng hash tự tham chiếu.

Bằng chứng ở [evidence.json](evidence.json) gắn bytes/hash của code và hồ sơ đã kiểm, không suy PASS từ commit message. Kiểm tra receipt freshness sau commit không chạy lại render. Các MP4/WAV/cache nằm ngoài Git; không thay media.

Checkpoint tiếp theo: review độc lập đúng snapshot và xem/nghe pilot toàn bộ ở tốc độ thực. Nếu cần chứng minh capture dưới input manifest mới, tạo revision render mới; không cập nhật hash vào receipt cũ. Kids vẫn hoãn, Phase 02 PARTIAL, chưa tự ghi G4 acceptance.
