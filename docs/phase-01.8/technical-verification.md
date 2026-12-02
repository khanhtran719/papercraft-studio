# Technical verification — phase-01.8-r5

Target `r-open`, source u004–u007. MP4 SHA-256 `c39683e870306bbaa6326838c7356b8b6ad3ab0c5d44d06ccd916e780a6d8070`. Kết quả dưới đây là checks chạy cho r5, không sao chép PASS r3.

| Kiểm tra | Kết quả |
|---|---|
| Format / frames | PASS — 1920×1080, 30 FPS, 1422 frames / 47.4s, H.264/AAC stereo 48 kHz |
| Segments | PASS — 5 intervals liên tiếp, input snapshot và SHA-256 hiện hành |
| PTS / full decode | PASS — toàn bộ frames; max error 0.000000333333s; FFmpeg -xerror decode toàn file |
| Audio endpoint | PASS — PCM và decoded AAC đều 2,275,200 samples; không hụt/extra tail |
| Audio correlation | PASS — 0.999987348; đồng bộ nội dung PCM/AAC, không phải đánh giá giọng |
| Loudness sau AAC | Đo -18.01 LUFS / -5.49 dBTP |
| Source / subtitle | PASS — 17 câu đúng thứ tự và nguyên văn bốn đoạn; PCM cue hashes và timestamps khớp |
| Determinism | PASS — pixel reverse seek equality, zero page errors; fixed seed/frame |
| Rendered contact | PASS — 253 owning samples / 259 samples tổng; sai số khoảng cách layer .06 tối đa 2.44e-15 world units |
| Tests | PASS — 13 Node tests (10 authoring + 3 measured-retime), 4 voice-cache tests, 57 studio Python tests |
| Package | PASS ở lượt code checks; kiểm link lần cuối sau docs được lưu riêng |

[Raw QA](../../films/validation-retail/pilot/technical-qa.json), [delivery](../../films/validation-retail/pilot/delivery-check.json), [evidence receipts](revision-r5/evidence.json). 28 encoded keyframes, contact/handoff/cut sheets và art boards hiện hành. Source và assets hình r4 giữ; timing thay đổi theo measured reference voice.

Cache mới bind text + provider/settings/version + WAV hash; các thử nghiệm đổi text/language/tempo và sửa bytes cache đều reject. Source/camera/voice/post inputs khóa bằng manifests. Tempo được xử lý theo bản xưởng may người dùng chọn trước khi đo samples; không time-stretch để khớp video cũ.

Giới hạn: không full-speed video/audio perception, không full collision proof; font hệ thống và GPU/browser không portable-frozen. Raw technical PASS không tự cấp G2/G3/G4.


## Independent recheck và caveat

Reviewer r5 chạy lại full decode/PTS/subtitle/cache/hash/audio length/correlation và 13 Node tests; tám keyframes byte-exact với MP4. 259 anchors đối chiếu với current evaluator khớp (~2×10⁻¹⁵ units). R5-01 MINOR: browser receipt chưa tự bind manifest/expected frame set; không thấy stale data ở delivery này, nhưng verifier không ngăn đầy đủ việc dùng receipt cũ ở revision sau. [Raw review](revision-r5/independent-review.md), [resolution](revision-r5/resolution.md).
