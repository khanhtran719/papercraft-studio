# Phase 02 — trạng thái hiện hành

**Phạm vi mới nhất:** người dùng đã loại phần rùa/thỏ (Kids AV01) khỏi phase hiện tại. Đã dừng phần đó; các diễn giải mở lại AV01 bên dưới là lịch sử bị thay thế. Xem [điều chỉnh phạm vi](completion/scope-correction.md).

**Đợt hoàn tất ngày 03/12/2026 đang tiếp tục tại [completion/](completion/README.md).** Shared nonverbal mux/concat đã kiểm chứng và review độc lập; hai Narrative pilots đã render lại, 2.479 decoded frames khớp baseline. Yêu cầu hiện hành đã mở lại experimental Kids validation; các câu “Kids hoãn” bên dưới thuộc những mốc lịch sử. Phase 02 chưa được ghi COMPLETE và không mở Phase 03.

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

Ngày 02/12/2026: [Narrative r1](narrative-r1/README.md) đã hoàn thành render và technical QA: 14 cues, 8 shots, 1.366 frames / 45.533 giây. Đây là revision dùng giọng kể LucyLab, chưa là full creative/independent acceptance. Runtime-r4 là mốc migration lịch sử, không phải revision voice mới nhất của FLAGSHIP-014.

[API danh sách giọng và trial thoại An](../voice-trial/voice-list-and-dialogue/README.md) đã triển khai/test ở commit 419ed81. Người dùng đã [tạm chấp nhận hai mẫu thoại nam](../../profiles/channels/narrative/dialogue-sample-decision.json), giữ giọng narrator; ghép thoại vào phim DEFERRED_BY_USER. Không gọi thêm TTS hoặc đổi delivery từ quyết định này.

[Đợt kiểm workflow hiện hành](workflow-check/README.md) theo chỉ đạo tiếp tục: đồng bộ hồ sơ, review đúng phạm vi khả dụng, khởi tạo dossier và preview hình từ một đoạn nguồn khác bằng shared runtime. Kids vẫn hoãn; không tự đóng Phase 02 hoặc mở Phase 03.

Bài thử dossier mới đã có [preview r3 và evidence](workflow-check/probe-report.md):2shot/8giây silent,3nhóm artwork tái sử dụng; numeric continuity, full decode và146regression tests đạt. Đây là kiểm pre-production, không thay independent/full-speed review và không đóng Phase02.
