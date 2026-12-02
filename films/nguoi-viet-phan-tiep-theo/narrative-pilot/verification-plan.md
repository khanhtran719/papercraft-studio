# Narrative r1 — phạm vi và kế hoạch kiểm chứng

Chủ sở hữu: coordinator-direct, self-review. Runtime hiện không cung cấp dispatch agent độc lập hoặc perception toàn bộ âm thanh/video. Không nhận các cấu hình role làm evidence đã chạy.

Phạm vi: FLAGSHIP-014, n014-mentor, u063–u068; một sequence với 14 câu và 8 shots. Quyền pilot tiếp tục từ yêu cầu người dùng; canonical toàn phim vẫn PENDING. Voice đã chọn cho Narrative, không tự đổi tên thành tên người. Không POST TTS trong prepare/capture/finish; 3 cue tái dùng và 11 cue đã nhận từ lượt trước.

Risk MEDIUM: adapter mới tác động cache cục bộ, timing và delivery; output có thể dựng lại nhưng phải tránh đổi nguồn, gửi lại voice hoặc ghi đè bản cũ. Runtime dùng chung và provider client không đổi.

| ID | Invariant | Failure mode | Technique / boundary | Oracle | Check |
|---|---|---|---|---|---|
| V1 | Chỉ reuse audio đúng source/key/hash | Stale source/settings/WAV | Unit + real temporary WAV | Bytes/samples fixture và text người dùng | voice-seed |
| V2 | Resume không ghi đè/POST lại | Existing output hoặc seed dở | Filesystem integration / trial guard | Output bytes unchanged; no provider call | voice-seed |
| T1 | Đủ 14 câu theo nguồn; không stretch | Cue đảo/mất/truncate | Timeline integration | Original excerpt, integer PCM duration | timeline |
| T2 | Giữ laptop thuộc An xuyên cut | Reset, drift contact, teleports | Pure evaluator + real browser anchors + pixel seek | Authoring ownership; rendered left grip offset .06 | motion, capture |
| A1 | Endpoint/sync và đủ subtitles | Mất âm tiết cuối, audio drift | Real FFmpeg decode/PTS/AAC correlation | Measured PCM, expected frames/source text | finish |
| D1 | Delivery mới độc lập bản cũ | Stale dependency hoặc overwrite | Input manifests, hashes, required regression | Frozen historical hashes/exclusive outputs | regression, package, capture, finish |

Required checks: Python suite, packaging; targeted Python tests; Node motion test; browser contact/seek/errors; full encoded media verification. Keyframes/contact/cut/pose sheets dùng để tự xem hình. Phát âm, nghe toàn bộ, full-speed acting/emotional impact và independent review giữ NOT_VERIFIED nếu không có khả năng quan sát phù hợp. G4 chờ phản hồi đúng delivery mới.

Giữ phụ thuộc và files lịch sử; output media ở films/nguoi-viet-phan-tiep-theo/media/narrative-r1, Git-ignored, không upload. Không bắt đầu phim dài hoặc Phase 03.
