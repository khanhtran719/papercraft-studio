# Phase 02 — trạng thái hiện hành

**F13/F14 đã sửa và kiểm chứng; toàn Phase 02 vẫn PARTIAL.** Sửa trực tiếp main. Kids production đang hoãn; không Phase 03.

- [Kiểm chứng sản xuất hiện hành: runtime-r4](runtime-r4/README.md), [review handoff](runtime-r4/review-handoff.md).
- [F13/F14](contract-hardening/README.md), [current test receipts](contract-hardening/evidence.json), [findings](findings-register.json).
- [Runtime API/cách chạy](../../runtime/README.md), [contracts về state](../../studio/contracts/production-state.md) và [read disposition](../../studio/contracts/cinematic.md).
- Milestone runtime-r3 trước bản sửa: [executive summary](executive-summary.md), [acceptance report](acceptance-report.md), [commit log](commit-log.md), [migration/media](migration-report.md), [creative self-review](creative-review.md).
- [Production metrics](production-metrics.json), [cross-channel status](cross-channel-validation.md), [brief](brief.md), [implementation plan](implementation-plan.md), [immutable baseline](baseline/README.md).

Lượt contract-hardening: 114 Python + 7 original contract probes + 7 targeted Node tests đạt; package và CLI compatibility đạt. Các test này không được chạy lại trong lượt render r4; đã kiểm lại freshness của evidence. Source/cinematic/media giữ nguyên; classification decisions được ghi riêng, source approval và quality gates không tự nâng lên.

Các báo cáo runtime-r3, runtime-evidence.json và evidence-manifest.json trước đây thuộc snapshot commit 7d71371. Validator đã đổi nên manifest capture và scope hashes của các receipt đó không còn current. Giữ nguyên bằng chứng lịch sử; test contracts ở contract-hardening/ và render mới ở runtime-r4/, không gán test/render cũ cho code mới.

Runtime-r4 đã render lại hai pilot bằng code sau F13/F14 và xác minh đủ 2.479 decoded frames; r3 vẫn là snapshot lịch sử.

Phần còn lại: review độc lập, nghe/xem video tốc độ thực và Kids production khi được đưa lại vào scope. Hai channel profiles vẫn CANDIDATE.

Ngày 02/12/2026: người dùng đã chốt [giọng Narrative LucyLab](../../profiles/channels/narrative/voice-selection.md); có [skill vận hành](../../.agents/skills/narrative-voice/SKILL.md). Profile authoring Narrative lên 1.1.0; r4 vẫn thuộc frozen profile cũ. Bước tiếp theo là một revision pilot FLAGSHIP-014 dùng giọng mới: reuse ba mẫu hợp lệ, tạo phần lời còn lại, biên tập khoảng thở, khóa measured timeline, chỉnh diễn xuất/camera theo action clock rồi mix/render/review. Việc chọn giọng không tự đóng G2/G4 hoặc Phase 02.
