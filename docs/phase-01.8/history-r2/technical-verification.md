# Technical verification — final pilot r2

**Mechanical checks PASS trong phạm vi được ghi bên dưới.** Không tương đương G2 creative pass, G4 acceptance hoặc review độc lập. Raw outputs: [technical-qa](../../films/validation-retail/pilot/technical-qa.json), [delivery-check](../../films/validation-retail/pilot/delivery-check.json), [segment receipts](../../films/validation-retail/pilot/segment-receipts.json).

| Check | Kết quả / evidence |
|---|---|
| Format | 1920×1080, 30/1 FPS, H.264, 2.356 decoded video frames; 78,533333 giây |
| Audio | AAC 48 kHz stereo; voice/music/ambience/SFX bốn stems; không time-stretch |
| Frame intervals | [0,554), [554,792), [792,901), [901,1518), [1518,2356); concat duration lấy từ số frame |
| Segment integrity | 5/5 input-manifest và output SHA-256 khớp; colour calibration có receipt mỗi shot |
| Source/narration | 17 cues, đủ u004–u007 theo đúng thứ tự; nguyên văn bốn đoạn; WAV cue hashes/sample count khớp timeline |
| Subtitle | Demux lại **từ final MP4**: 17 cues, text khớp, endpoints lệch ≤1 ms so với frame timeline |
| Every video PTS | Sai số cực đại 0,000000333333 giây so với i/30 |
| Full decode | FFmpeg `-v error -xerror -i pilot.partial.mp4 -f null -` exit 0 trước publish |
| Audio endpoint | Master và AAC decoded cùng 3.769.600 samples; không mất/đệm thừa đuôi trong bản này |
| Audio alignment | PCM/AAC correlation kênh trái 0,9999594 tại cùng sample index; không chứng minh intelligibility hay phrasing |
| Loudness sau AAC | −18,01 LUFS, true peak −5,10 dBTP, LRA 1,90 LU; số đo input của loudnorm pass, không lấy output normalization estimate |
| Pose determinism | 4 Node tests: evaluator qua toàn 2.356 frames, contact intentions, cut continuity, reverse seek, source/audio rounding |
| Pixel determinism | Browser 1071 → 2050 → 1071 cho ảnh hash giống nhau; Chrome 158.0.8127.38, cùng máy/runtime |
| Rendered contact samples | 11 mẫu owner-hand, max error 2,4825×10⁻¹⁶ world units so với bag anchor + layer offset [0,0,0.06] |
| Regression | 55 Python tests PASS; 17 historical Node tests PASS; 4 pilot Node tests PASS |
| Packaging | 167 pinned files và 42 local links PASS; vendor/historical sources không sửa |
| Evidence contracts | [Engineering](engineering-evidence.json) và [delivery](delivery-evidence.json) đã chạy receipt validator; scoped outputs, không release approval |

Contact checks đo **tâm layer bàn tay** theo rig contract, không kiểm chứng bàn tay thực sự ôm mép quai hoặc toàn bộ mesh không xuyên nhau. Cut/pose JPEG lấy từ encoded MP4, khác preview trước render. Raster repeat chỉ một target frame qua một out-of-order seek; không là bằng chứng mọi GPU render bit-identical.

## Manifests, capture và recovery

Capture manifest SHA-256: `104cc9a782c2e299623792e1207a20eaea2eb961780648265b5ef95da61add24`. Scene, assets, motion, timeline, local Three, toàn bộ lib JS và upstream harness/capture được hash trước render. Five segments dùng cùng manifest. Không sửa harness; adapter cục bộ điều chỉnh upstream increment-before-capture để capture đúng [start,end).

Một lần raster seek ban đầu fail do focus dùng target cũ. Job fail đã kết thúc trước capture segments; chỉ sau khi xác minh outcome mới retry. Lần hoàn tất có `browser-checks.json` PASS và năm receipts. Khi nối phim, `finish.py` kiểm lại toàn bộ manifest/segments, encode `.partial.mp4`, kiểm frame/PTS/full decode/audio rồi mới rename thành `pilot.mp4`.

[Post-input manifest](../../films/validation-retail/pilot/post-input-manifest.json) khóa code/voice/stems/subtitle **sau khi mix thành công**. Không có receipt pre-mix freeze riêng trong lần này; không trình bày snapshot sau như bằng chứng đã freeze trước. Capture input manifest có trước render; hai phạm vi khác nhau.

## Giới hạn và gate status

Font browser `sans-serif` và system Arial của sheet không đóng gói portably; Chrome/GPU có thể đổi output ở máy khác. Voice chỉ có Linh local, chưa nghe review. Audio stems stereo là dual-mono, không claim spatial mix. `prepare.py` cache WAV theo filename; thay voice/text cần invalidation có chủ ý. Measured timeline được khóa theo nguồn voice hiện tại, không là hệ thống retiming tự động.

G2 **HOLD/NOT_VERIFIED**, raw G3 technical checks **PASS**; **không promote gate G3 chính thức** qua G2 chưa đạt. G4 **PENDING**, independent **NOT_VERIFIED**. Dossier pre-production Phase 01 giữ trạng thái lịch sử; không thay `film.json` toàn phim thành một pilot đã duyệt.

SHA-256 delivery: `32ee0da30330efbbf60a0c096243381fbcfdcbd8142d5236d4e8fe5333f21777`; 147.662.863 bytes. Review/handoff hiện tại cùng target này. Source SHA-256: `98af2e7e8412868b5c0f52d5c3a442c12616f35007e64481c91521bafe73a873`.
