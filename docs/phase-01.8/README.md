# Phase 01.8 — Production pilot & verification

Ngày báo cáo: **01/12/2026, giờ Việt Nam**. Baseline `96fd716549a73a6997bf3a227e3d9be0c879cd59`.

## 1. Executive summary

Đã dựng và bàn giao [pilot.mp4](../../films/validation-retail/pilot/media/pilot.mp4), năm shot liên tục của `validation-retail/r-open`: **78,53 giây, 1920×1080, 30 FPS**, narration tiếng Việt, nhạc/ambience/SFX và subtitle. Toàn bộ source, assets và media nằm trong repo; media lớn Git-ignored theo quyết định mới nhất của người dùng.

**Disposition: DELIVERED_WITH_OPEN_CREATIVE_FINDINGS.** Mechanical QA đạt. Pilot chưa chứng minh đầy đủ mục tiêu điện ảnh: creative review HOLD, chưa nghe/xem toàn clip và chưa có reviewer độc lập. Không tự ghi human acceptance; không bắt đầu Phase 02.

## 2. Engineering findings và regression results

[Findings F01–F05](findings.md), [red](regression-red.txt), [green](regression-green.txt). F01–F03 được tái hiện trước khi sửa validator: scope/revision/source/delivery binding, narration cue order, source approval enum/provenance/fail-closed và pilot-only authority. Baseline đã chặn PENDING đúng; không gọi phần đó là bug. F04/F05 CONFIRMED là design/evidence gaps, không giả là regression runtime.

55 Python tests PASS, 4 pilot Node tests PASS, 17 historical Node tests PASS; package 167 pinned files/42 local links PASS. [Engineering evidence](engineering-evidence.json) và [delivery evidence](delivery-evidence.json) đã kiểm bằng executable receipt validator. Gate validator là contract cục bộ, không xác thực danh tính người duyệt ở mức OS.

## 3. Actual agent execution results

[Actual execution](agent-execution.md): bảy role configs có thật, **không có invocation tools callable**. Coordinator-direct; không giả dispatch hoặc independent review. [Snapshots và receipts](agent-execution-evidence.json) gắn actor, task scope và hashes; không đo được agent overhead.

## 4. Pilot production report

Nguồn FLAGSHIP-010, u004–u007 giữ nguyên. Upstream source approval PENDING tại intake; quyền pilot đến từ mission Phase 01.8 của người dùng, không phải canonical whole-film approval. [Authorization](../../films/validation-retail/pilot/authorization.json).

Tạo riêng An, khách quen, Huyền, một nhân viên, cửa hàng/quầy/kệ/cửa/outside, túi có quai/nước giặt/phone. PaperKit/Papercraft 0.7.0/Three r187 và harness/capture được tái dùng nguyên trạng. Không copy nhân vật/xưởng may, không AI video, không engine mới.

[Storyboard](../../films/validation-retail/pilot/storyboard.md) và [camera timeline](../../films/validation-retail/pilot/camera-timeline.json) khai axis, eyeline pose, entry/exit và lý do cuts. Một evaluator theo frame tuyệt đối giữ world state; lấy túi f849, cut giữa lift f901, chuyển owner f1071, settle f1122. Camera cut không reset animation.

17 câu dùng Linh local rate 185, duration từ sample counts, không time-stretch. Timeline 2.356 frames thay vì ép 63 giây. Nhạc felt piano nguyên bản, foley từ synth MIT và ambience tổng hợp; không paid provider. [Measured timeline](../../films/validation-retail/pilot/timeline.json), [voice text](../../films/validation-retail/pilot/narration-script.json), [sound cues](../../films/validation-retail/pilot/sound-cues.json).

## 5. Technical QA

[Technical verification](technical-verification.md): đủ frames, PTS, full decode, segment hashes, source/subtitle fidelity và audio endpoint. Loudness −18,01 LUFS, true peak −5,10 dBTP; PCM/AAC correlation 0,9999594. 24 encoded keyframes và sheets đã xuất. Raw mechanical checks PASS; không promote G3 chính thức qua G2 còn HOLD.

## 6. Creative QA

[Creative review](creative-review.md), [machine-readable verdict](review-verdict.json), [rubric validation](creative-check.json). Character/material nhất quán và action transfer có evidence mẫu; mood buổi tối, chiều sâu sân khấu, silhouette và reaction cuối còn hạn chế. Chỉ chấm art direction trên stills **3/5, observed weight 10/100**; 90/100 chưa đánh giá, không đưa điểm toàn phim. Narration, actual animation, pacing và emotional impact chưa chấm.

## 7. Production metrics

[Efficiency report](production-efficiency.md) và [raw metrics](production-metrics.json). Voice generation 16,255s; synth stems 2,667s; capture năm segments 105,561s; edit/mix/encode/QA/extract 113,534s. Đây là thời gian jobs, không phải tổng thời gian sản xuất. Authoring/pre-production/asset/animation active time không instrument đầy đủ → NOT_MEASURED. Không suy tốc độ dựng phim dài từ tốc độ encode.

## 8. Outstanding limitations

Không independent reviewer, không full-speed audiovisual review, không human acceptance. Hai vòng creative revision đã dùng; C01–C05 giữ mở, không bắt đầu vòng thứ ba. [Revision log](revision-log.md). System font/GPU không portable-frozen, audio post manifest là snapshot sau mix, voice cache theo filename cần invalidation khi đổi input. Numeric contacts không là full collision/acting proof. Các limitation này không bị che bởi status PASS kỹ thuật.

## 9. Phase 02 readiness recommendation

[Recommendations](phase-02-recommendations.md): **chưa đủ để tuyên bố cinematic workflow đã được chứng minh hoặc triển khai runtime sản xuất hàng loạt**. Tái dùng tương lai nên bắt đầu ở cue/frame binding, world evaluator/contact diagnostics và capture receipts sau khi quality/reuse có evidence. Không mở Phase 02 hoặc promote assets tự động.

## 10. Commits và media

[Commit log](commit-log.md), [delivery manifest](delivery-manifest.json), [hướng dẫn tái dựng](../../films/validation-retail/pilot/README.md).

Media tuyệt đối trên máy hiện tại: `/Users/trankhanh/MyFolder/Tools/papercraft-studio/films/validation-retail/pilot/media/pilot.mp4` (147.662.863 bytes). SHA-256 `32ee0da30330efbbf60a0c096243381fbcfdcbd8142d5236d4e8fe5333f21777`.

Reviewer/human tiếp theo cần dùng đúng hash này. [Contact sheet](../../films/validation-retail/pilot/contact-sheet.jpg), [handoff poses](../../films/validation-retail/pilot/handoff-poses.jpg), [cut boundaries](../../films/validation-retail/pilot/cut-boundaries.jpg). Không upload, push, merge hoặc commit media lớn.
