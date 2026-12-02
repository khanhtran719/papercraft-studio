# Technical verification — phase-01.8-r3

Target: `sequence:r-open`, source u004–u007; MP4 SHA-256 `a6faaebb663ff305efb9840c6e8f78b7bb9f615c51a186c2403e855571e66f47`. Đây là kiểm định cơ học do coordinator chạy; không chứng nhận chất lượng nghe/xem hoặc human acceptance.

| Check | Kết quả / bằng chứng |
|---|---|
| Delivery format | PASS — H.264 1920×1080, 30/1 FPS, 2.356 frame, 78,533333s; 125,400,713 bytes |
| Capture | PASS — 5 receipts gắn current input manifest, interval [start,end) và SHA-256 từng segment |
| Frame PTS / decode | PASS — toàn bộ 2.356 PTS, sai số lớn nhất 0.000000333s; ffmpeg -xerror full decode |
| Audio endpoint | PASS — master/decoded cùng 3.769.600 samples, 48 kHz stereo; không tail extra |
| Audio alignment | PASS — PCM/AAC correlation 0.999959419; không time-stretch voice |
| Loudness | Đo sau AAC: −18,01 LUFS / −5,10 dBTP; chưa listening review |
| Source/subtitle | PASS — 17 cues đúng text/time/audio hashes; bốn đoạn nguồn nguyên văn, full source hash khớp authority |
| Determinism | PASS — browser pixel reverse-seek repeat, fixed frame clock/seed 1807; không portable GPU/font proof |
| Contact | PASS — 11 owning-hand samples, max error 2.48e-16; paper-layer offset [0,0,0.06] |
| Pre-mix inputs | Frozen trước mix trong post-input-manifest.json; hashes recheck PASS. Negative stale music hash bị reject và manifest được phục hồi byte-identical |
| Engineering | 57 Python tests / 5 pilot Node tests PASS. Independent recheck 11 test bodies + 428 probes RAM; scope khác coordinator filesystem tests |
| Packaging | 167 pinned files / 44 links PASS; media lớn ignored, không upload/push |

[Technical JSON](../../films/validation-retail/pilot/technical-qa.json), [delivery JSON](../../films/validation-retail/pilot/delivery-check.json), [engineering receipts](engineering-evidence.json), [delivery receipts](delivery-evidence.json), [negative probe](revision-followup/post-input-mutation.txt). Cả hai evidence records đã được executable validator kiểm tra trên inputs hiện tại.

24 keyframes lấy từ **MP4 đã encode**, ba sheets (contact/trao túi/cut), art boards. Không dùng screenshot trước render thay evidence encoded. Source/narration timeline giữ nguyên r2; sửa lighting/biểu cảm/nhân vật nền, không reset hành động qua cut.

Raw technical PASS chưa là G3 gate PASS vì G2 còn thiếu full-speed audiovisual review. Không đánh đồng sampling contact với kiểm mọi collision/locomotion, correlation với narration clarity, hay metadata với xem phim. Font sans-serif hệ thống và browser/GPU không được freeze portable. Voice cache vẫn theo filename; khi đổi voice/text/settings phải invalidate trước prepare.
