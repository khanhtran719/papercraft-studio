# Baseline audit — Phase 01.0

Ngày 2026-12-01. HEAD `fb8b22d3fa00851e032e2999199b14ce7f302837` đúng baseline yêu cầu; working tree sạch trước chỉnh sửa. 199 tracked files, khoảng 18 MB gồm Git. Execution mode: coordinator-direct; không có spawn/followup subagent tool trong phiên. Review dưới đây là self-review.

| Công đoạn V1 | Input → output; owner hiện tại | Dependency / kiểm tra có sẵn | Thiếu và failure mode |
|---|---|---|---|
| Intake | UTF-8 → source/hash/brief; director | initializer, 9 Python tests | Chưa đọc trạng thái duyệt upstream; chưa beat traceability; judgment quyết định toàn coverage |
| Assets | brief → registries; director | identity/pose tests trong phim mẫu | Không có art bible chung hoặc promotion policy; dễ mang tỷ lệ/nghề xưởng may sang phim khác |
| Narration | script → cues/audio; director | hướng dẫn sample, ngắt nghỉ, mix | Full voice trước pilot tốn chi phí sửa; chưa có approval/duration conflict contract |
| Storyboard | cues → shots/timeline; director | coverage/state tests riêng phim mẫu | Camera có thể đổi mà không có thông tin mới; chưa emotion/scene/beat hierarchy |
| Animation/capture | assets+timeline → segments; director | deterministic seek, contact, frame assertions; receipts được mô tả | Runtime vẫn per-film; chưa general validator; retry/state phụ thuộc judgment |
| Post/delivery | segments/stems → MP4/manifests; director | PTS/decode/audio/chapter checklist | Không có creative rubric, gate evidence hoặc human acceptance revision binding |

Agent `papercraft_film_director` có phạm vi quá rộng cho review độc lập: tự adaptation, animation, capture và đánh giá. Context đã định tuyến đúng qua skill nhưng output/authority/stop chưa thành contract máy đọc. Cấu hình model cũ `gpt-6.1-sol/high`; chưa có invocation evidence. Đọc/parse config không chứng minh gọi được role. Không sửa cấu hình global.

Skill giữ: orchestration, assets/timeline, narration/audio, capture/technical QA. Bổ sung riêng P0: adaptation, visual storytelling, storyboard, continuity, creative review, Narrative Lab intake. Art/performance/editing là reference P1; không dựng hệ kỹ năng trùng lặp.

Papercraft 0.7.0 / `30e9aaff8aa244e2237f3ea8921952dcd2e8cda8`; 167 pinned files và source reference `4dca3593304d7038a70c2cd4eda5deab6cb57a8d` giữ nguyên. Phim tham chiếu cut2 22:02.233, 39.667 frames, 1080p30 là evidence lịch sử; không suy thành performance chuẩn. Source shared assets và tests minh họa seek/state; servers lịch sử có side effects, không import/chạy.

Narrative Lab local HEAD `bc4943c2c70ec3ccf2a137afb2ed0cebed300de3`, clean khi audit. Chọn FLAGSHIP-010 (bán lẻ, 8 chương) và FLAGSHIP-006 (vận tải, 9 chương), đều G5 PENDING upstream. Chỉ dùng pre-production validation. Các ledger là mô phỏng; không tự tính ROI/lợi nhuận từ cash. Không sửa upstream hoặc đánh đồng G5 Narrative Lab với G4 của phim.

Baseline chạy mới: 9 Python tests, 17 Node reference tests, package 167 hashes/29 links PASS. Xem [kết quả](baseline-test-results.json). Chưa render phim mới, chưa nghe audio, chưa independent forward review. Package checker hiện bỏ qua films và không kiểm production state.
