# Phase 02 — runtime dùng chung

**Mốc runtime + hai migrations Narrative đã được kiểm chứng tích hợp; toàn Phase 02 vẫn PARTIAL.** Làm trực tiếp trên `main`, không tạo nhánh; Kids production hoãn theo người dùng. Không bắt đầu Phase 03.

- [Executive summary](executive-summary.md) và [acceptance report](acceptance-report.md): phạm vi đạt và phần còn mở.
- [Runtime API/cách chạy](../../runtime/README.md), [extraction report](runtime-extraction-report.md), [integration plan](runtime-integration-plan.md).
- [Migration và hai MP4 local](migration-report.md), [verification data](migration-verification.json), [creative self-review](creative-review.md).
- [Test results](test-results.json), [evidence contract](runtime-evidence.json), [validator result](runtime-evidence-validation.json).
- [Production efficiency](production-efficiency-report.md), [metrics](production-metrics.json), [cross-channel status](cross-channel-validation.md).
- [Findings](findings-register.json), [agent execution evidence](agent-execution-evidence.json), [commit log](commit-log.md), [evidence manifest](evidence-manifest.json).
- [Brief](brief.md), [implementation plan](implementation-plan.md), [immutable baseline](baseline/README.md).

97 Python + 42 Node tests đạt. Hai runtime-r3 MP4 giữ nguyên toàn bộ 2.479 decoded frames và voice/mix/master PCM của historical references. Media/QA/keyframes/contact/cut/pose sheets nằm trong `films/<slug>/runtime-pilot/media/runtime-r3/`, không commit media lớn.

F12 mitigated trong đường mới; F13/F14 OPEN. Channel profiles CANDIDATE; chưa Kids production, independent review, full-speed audiovisual review hoặc human acceptance mới. [Khuyến nghị](phase-03-recommendations.md) là danh sách bước sau, không phải đã triển khai Phase 03.
