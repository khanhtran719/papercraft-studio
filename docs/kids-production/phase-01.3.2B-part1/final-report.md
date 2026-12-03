# Phase 01.3.2B Part 1 — bàn giao bounded trials

**Hai video thực đã hoàn tất. Technical delivery PASS; performance acceptance còn HOLD; full AV01 NO-GO.** Đã dùng đúng hai primary launches, không failed primary, không revision. Không có production/publication/Part 2 approval.

|Trial|Delivery|Định dạng|SHA-256|
|---|---|---|---|
|MT1|[Motion & Prop Support](/Users/trankhanh/Movies/Papercraft/exp-av01-part1-20261203/delivery/MT1-motion-prop-support.mp4)|8.000s · 960×540 · 30fps · 240 frames|`0e33146d53ffdd801a013d39e1a2c42d8b591b836f8300db173e432bacf9b264`|
|MT2|[Leaf Bite & Reveal](/Users/trankhanh/Movies/Papercraft/exp-av01-part1-20261203/delivery/MT2-leaf-bite-reveal.mp4)|8.000s · 960×540 · 30fps · 240 frames|`995e5384d904d4e357dd1ef32d27d615b50524b8aa6703bd1b920456b29ea061`|

Source implementation: `62d9240fcee4ddd9f65e74ae8865a16d76f38bbb`, branch `codex/av01-motion-part1-20261203`. Base HEAD lúc intake `02e1e0c7cdd29d49dfaccfa5c1f2caf1bc5300aa`. Commit dossier được ghi trong local [completion receipt](/Users/trankhanh/Movies/Papercraft/exp-av01-part1-20261203/delivery/completion-receipt.json) sau commit để tránh self-referential hash. Changed scope chỉ `films/exp-av01-part1/` và dossier này; exact list ở `changed-files.json`/receipt. Shared runtime, KAL, pinned vendor và unrelated work không bị sửa.

## Những gì đã và chưa chứng minh

|Câu hỏi bắt buộc|Kết quả|
|---|---|
|1–2. Có hai clips thật? Actual spec?|Có; paths/hash/spec phía trên; H.264 + AAC stereo 48kHz, không subtitle. Không ghép thành full film.|
|3. Clover rig có hỗ trợ performance cần thiết?|PARTIAL. Root/head/gaze/reach, articulated knees/crouch và expression transitions có pose/mesh evidence. Ear-cover/wrist/acting quality đầy đủ chưa được thử.|
|4. Tortoise locomotion tự nhiên/nhất quán?|State/mesh nhất quán, staggered four-foot crawl; natural weight/timing UNKNOWN. Body height/shell tilt cố định, không claim universal animal rig.|
|5. Foot planting?|Numeric PASS: ít nhất 3 chân rùa trụ; max near-ground sole displacement 0.00694 (MT1), 0.00111 (MT2) units/frame. Chưa là visual foot-sliding acceptance.|
|6. Props giữ support?|Actual shell-relative matrices ổn định, identity/ownership/position checks PASS trên 480 frame; appearance trong sampled frames nhất quán. Physical support/visual continuity đầy đủ chưa được xác minh tốc độ thật.|
|7. Cloth phù hợp?|Folded attached panels giữ shape; không thấy lỗi xuyên nghiêm trọng ở mẫu đã xem. Bite/trigger staging và occlusion còn finding; removal A10 deferred.|
|8. Leaf visible contact?|Một identity, contact trước transfer và mouth attachment numeric PASS. Visible bite clarity chưa đạt bằng chứng cần thiết; F01 overlap, F03 bite ở trên khăn khác A8.|
|9. Recognition đọc được?|Pose đầu/thân/gối đổi và lá treo đọc được ở frame cuối; pre-trigger eyeline mơ hồ (F02), foot trigger bị che ở frame tiếp xúc (F04). Timing/recognition ở tốc độ thật UNKNOWN.|
|10. Camera giữ thông tin sáng tạo?|Absolute state qua cut không reset; MT1 master ổn định, MT2 insert có mục đích. Chưa bảo đảm causal clarity vì F01–F04.|
|11. Nonverbal delivery?|Technical PASS: sound thật từ procedural synthesis, không narration/SRT/text giả; English metadata; zero paid provider/assets invoked.|
|12. Audio đồng bộ?|Endpoints/sample content PASS, decoded AAC/PCM correlation >0.9988; perceived sync, Foley quality và comfort UNKNOWN vì chưa nghe.|
|13. Kỹ thuật đã kiểm?|Deterministic absolute clock; forward/reverse/random seek; two-bone crouch; world-space stance/yaw; staggered crawl; one-leaf transfer; shell-relative support; frame-exact concat và nonverbal mux. Đây là technical/pose verification.|
|14. UNKNOWN?|Natural gait/weight, acting rhythm, visual comedy, full-speed contact perception, perceived AV coherence/comfort, child comprehension/preference, full A9/A10 và full-film readiness.|
|15. Shared runtime changes?|Không. Optional-subtitle/concat behavior đã tồn tại ở baseline `02e1e0c`; tái dùng, không reimplement.|
|16. Issues trước full AV01?|F01 lá–miệng/tay chồng hình; F02 eye-line; F03 catch staging khác beneath-cloth A8; F04 foot trigger occluded; E01 thiếu full-speed AV observation. Không có cơ sở đổi source story.|
|17. Narrative regression?|PASS WITH DECLARED COVERAGE: 176 Python +7 Node; six-case real mux fixture; package PASS. Không rerender historical Narrative films.|
|18. Resource usage?|Thời gian agent tại chốt hồ sơ ở `production-calibration.json`; thời gian bàn giao sau commit ở completion receipt. Clock giữ nguyên từ 06:40 UTC, cap 90 phút. Primary capture processes 67.50s, per-shot render/encode 22.24s. Conservative all rendering/previews/fixtures/review-decode allowance 451.98s (7.53 phút), dưới 30 phút; media khoảng 248MiB, dưới 2GiB. Human effort/token money không suy từ agent wall time.|
|19. Cần revision launch?|Có khả năng cần sửa staging MT2; trước hết xem/nghe đúng hai MP4. Chưa cấp quyền hoặc thực hiện revision. Media/source hiện tại giữ nguyên để review và xác minh.|
|20. Tiếp tục full production?|NO-GO. Đóng observation gap và major findings trước khi đề xuất Part 2; không tự bắt đầu Part 2/full AV01.|

## Review và rubric

Coordinator self-review đã xem contact sheets 17/18 mẫu, thêm 48 frames/trial mỗi 5 frame, và exact encoded MT2 f60/f102/f165. Phạm vi **FRAME_SEQUENCE_ONLY**, không phải FULL_AV. Reviewer context mới xem 17/18 mẫu và 13 frame full resolution; xác minh trực tiếp MP4 hashes/metadata, cùng phạm vi. Không có tool được chứng minh cung cấp full temporal/audio perception; yêu cầu real-speed AV review còn **BLOCKED**, được bàn giao trung thực.

Rubric anchors được freeze trước review. Independent sampled-frame scores: Visual Information Readability MT1 3/4, MT2 2/4; Camera & Staging MT1 3/4, MT2 2/4. Phạm vi quan sát có trọng số 20/100: subtotal 15/20 và 10/20; **80/100 UNKNOWN**, không quy đổi thành điểm tổng phim. Hard findings/gaps không được bù bằng điểm hình ảnh. Full technical delivery checks PASS được ghi riêng, không chấm Technical Presentation đầy đủ khi chưa nghe/xem.

Raw reviewer HOLD được giữ nguyên; coordinator đồng ý F01/F02/E01 và bổ sung F03/F04 với exact locators. Execution/context evidence và khác biệt giữa raw reviewer “independence NOT_VERIFIED” lúc viết và receipt được lưu sau đó được giải thích trong `findings-and-disposition.md`. Đây không phải human approval.

## Verdict riêng

|Hạng mục|Verdict|
|---|---|
|Clover Performance Rig|PARTIAL|
|Tortoise Performance Rig|PARTIAL|
|Non-verbal Delivery|PASS — technical delivery; perceived AV quality UNKNOWN|
|MT1 — Motion & Prop Support|INSUFFICIENT EVIDENCE — thiếu full-speed AV observation|
|MT2 — Leaf Bite & Reveal|INSUFFICIENT EVIDENCE — cùng gap và các major staging/readability findings|
|Narrative Regression|PASS WITH DECLARED COVERAGE|
|Full AV01 Production Readiness|NO-GO|

Bàn giao hiện tại đã có actual MP4, exact input/output bindings, technical QA, honest partial review, findings và calibration. Không ghi task “fully verified” hoặc G2/G4 PASS. Người dùng là owner bước xem video/đánh giá tiếp; hai primary attempts đã dùng hết.
