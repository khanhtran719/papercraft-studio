# Phase 01.3.2B — Part 1

**Đã tạo hai MP4 có tiếng; motion acceptance còn HOLD, full AV01 NO-GO.** Hai primary launches hoàn tất, không rerender. Source/art/profile được bind; media nằm ngoài repository.

- [MT1 — Motion & Prop Support, 8s](/Users/trankhanh/Movies/Papercraft/exp-av01-part1-20261203/delivery/MT1-motion-prop-support.mp4)
- [MT2 — Leaf Bite & Reveal, 8s](/Users/trankhanh/Movies/Papercraft/exp-av01-part1-20261203/delivery/MT2-leaf-bite-reveal.mp4)

Cả hai 960×540, 30fps, 240 frame, H.264 + AAC, không subtitle. [Exact manifest](delivery-manifest.json), [báo cáo cuối](final-report.md), [findings](findings-and-disposition.md), [readiness](full-AV01-readiness.md).

Review scope của coordinator/reviewer: FRAME_SEQUENCE_ONLY; chưa có real-speed watching/listening. Technical decode/correlation đã qua không thay AV observation. Không có human/child audience acceptance.

Source: `films/exp-av01-part1/`, commit `62d9240fcee4ddd9f65e74ae8865a16d76f38bbb`. [Rig/motion](rig-and-motion-summary.md), [pipeline](nonverbal-pipeline-validation.md), [tests](regression-test-report.md), [calibration](production-calibration.md), [independent raw review](independent-review.md). Mỗi `motion-trials/MT1|MT2/` chứa timeline, manifests, QA, receipts và exact media references.

Historical `films/exp-av01/` và unrelated dirty work được giữ nguyên. Không upload/push, không shared-code change, không Part 2/full AV01. Dừng để người dùng xem video và quyết định bước tiếp theo.
