# Commit log — Phase 01.8

- Baseline: `96fd716549a73a6997bf3a227e3d9be0c879cd59`.
- `91be878b70c45337d1b65c73cd930c2fc5f67271` — validator scope/delivery/source approval và narration order, regression evidence.
- `e6092e5d058be3a0bc7e50687f4b70268e482042` — assets/voice/measured timeline/continuous choreography.
- `9eb464d3de946f19497e5ac6b71fcd58e31fcc62` — r2 capture/mix, encoded stills, QA và reports.
- `a4dbe630722f4df9ab13a6d1875bd9994a5584d3` — r2 handoff.
- `9715b13e764a0744c82f19bf7ebad3496b27d391` — sửa hai findings independent F03-R1/F01-R1, regression và recheck.
- `95592357bd60b11577d088f92be803408a1561ab` — source, picture r3, technical QA, actual independent CLI reviews và báo cáo.

Snapshot production r3 là commit trên; commit tiếp theo chỉ cập nhật manifest/handoff/index cho chính snapshot này. Tài liệu không tự nhúng hash commit chứa chính nó; tra `git log -- docs/phase-01.8/commit-log.md`.

Không push/merge. Không commit MP4/WAV/AIFF/H264/cache. Media nằm tại `films/validation-retail/pilot/media/` trong repo theo yêu cầu người dùng. R2 giữ riêng ở `media/revisions/r2/`. Bản motion-red.txt được bỏ trailing whitespace ở dòng trống khi đóng gói; original raw text còn trong production commit r3, nội dung assertions không đổi.


## Các revision sau phản hồi người dùng

- `a847fca30d8b91f58dfb776acce0f56dca0cdd91` — manifest/handoff r3 lịch sử.
- `7bd1808cc9a33df872f644f1e4ed973f0d9a8a66` — r4 rear-facing/root yaw/reaction camera và silent preview.
- `46e2185eaa9cf56a17557f7233a6321cf8353e7a` — Lê Minh selection/access blocker; đã supersede bởi yêu cầu r5.
- `3db2dde79ca5f6017a4feddda56fe3b9b90960e3` — r5 Google Vietnamese reference voice, measured clock, r4 picture retiming, five-shot delivery và current QA.

Commit tài liệu closeout r5 theo sau production commit; lấy hash chính xác bằng `git log -1 -- docs/phase-01.8/README.md`. Không tự nhúng hash commit chứa file này. Không thay media sau independent r5 review; giữ r3 video ở media/revisions/r3/.
