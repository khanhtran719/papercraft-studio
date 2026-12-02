# FLAGSHIP-014 — Narrative pilot r1

Ngày báo cáo: 2026-12-02. Đã dựng và kiểm kỹ thuật một sequence n014-mentor với giọng Narrative đã chọn. Bản này giữ đủ u063–u068, có 14 câu, 8 shots, 1.366 frames / 45.533 giây, 1920×1080 / 30 FPS, H.264 + AAC + phụ đề mov_text. MP4: 49.798 MB. Đây là bản để review, chưa là nghiệm thu creative hoặc whole-film.

[Phát pilot](../../../films/nguoi-viet-phan-tiep-theo/media/narrative-r1/segments/pilot.mp4) · [contact sheet](../../../films/nguoi-viet-phan-tiep-theo/media/narrative-r1/review/contact-sheet.jpg) · [cut boundaries](../../../films/nguoi-viet-phan-tiep-theo/media/narrative-r1/review/cut-boundaries.jpg) · [pose sequence](../../../films/nguoi-viet-phan-tiep-theo/media/narrative-r1/review/pose-sequence.jpg)

## Thay đổi và nguồn

LucyLab `vobfq29MDccJJPpsVLHZxV`, `lucyV1`, blockVersion 0, speed 1. Không gán display name chưa xác minh. Ba sample đã chấp nhận giữ byte-identical; 11 câu còn lại đã lấy trong lượt triển khai trước. Lượt tiếp tục này không gọi TTS. Có 1.796.460 mẫu lời đọc gốc (37.42625 giây); giữ nguyên từng PCM sample, thêm khoảng nghỉ 8–18 frames theo câu, 24 frames mở và 36 frames kết. Tổng thời gian còn lại gồm khoảng nghỉ và làm tròn tới frame, không time-stretch.

[Source dựng](../../../films/nguoi-viet-phan-tiep-theo/narrative-pilot/README.md), [storyboard](../../../films/nguoi-viet-phan-tiep-theo/narrative-pilot/storyboard.md), [timeline đo](../../../films/nguoi-viet-phan-tiep-theo/narrative-pilot/timeline.json), [subtitle](../../../films/nguoi-viet-phan-tiep-theo/narrative-pilot/subtitle.srt), [camera timeline](camera-timeline.json), [delivery manifest](delivery.json).

Tái sử dụng Papercraft 0.7.0, offline Three.js, shared rig/registry/camera/timeline/audio/capture. Artwork từ runtime-pilot được import nguyên trạng; motion mới bọc evaluator cũ và bổ sung head reaction, nghe, một lần gật và chuỗi chỉ màn hình → vùng kiểm → giải thích → hạ tay. Laptop luôn thuộc An, hành động chạy theo frame tuyệt đối xuyên cut. Không tạo engine, không sửa source lịch sử hoặc runtime dùng chung.

| Shot | Frames [start,end) | Giây |
|---|---|---|
| n014-mentor-s01 | 0–226 | 0.000–7.533 |
| n014-mentor-s02 | 226–368 | 7.533–12.267 |
| n014-mentor-s03 | 368–425 | 12.267–14.167 |
| n014-mentor-s04 | 425–472 | 14.167–15.733 |
| n014-mentor-s05 | 472–611 | 15.733–20.367 |
| n014-mentor-s06 | 611–819 | 20.367–27.300 |
| n014-mentor-s07 | 819–1003 | 27.300–33.433 |
| n014-mentor-s08 | 1003–1366 | 33.433–45.533 |

Camera cut đi trước cue kế 4 frames. Shot s03→s04 cùng run đưa tay/giữ máy, không tạo lại nhân vật. Mặt sau có artwork tóc/áo đúng ở shot qua vai. S08 dài 12.1 giây theo hai câu cuối và khoảng kết; hand gesture có các mốc riêng thay cho giữ một pose xuyên câu cuối. Tiến triển task vẫn chưa đóng ở frame cuối.

## Engineering và technical QA

- 140 Python tests PASS, gồm 6 test mới cho seed/cache và timeline. Kiểm bytes thật, source/key/hash sai, output dở, resume, cue thiếu/đảo và arithmetic frame/sample. Client network không đổi.
- Packaging PASS: 167 pinned files, 54 links; không copy media lớn vào toolkit. Evidence validator PASS cho implementation; [record](evidence.json) giữ exact scope hashes và execution receipts.
- Node kiểm tất cả 1.366 frames: cùng actor/prop state khi đổi từ tám shots thành một shot; laptop không teleport, tay không nhảy quá .08 units/frame; bốn pha giải thích có pose khác nhau.
- Real Chrome capture: 1.366 mẫu anchor tay trái An ↔ laptop, sai số tối đa 3.33e-16 units so với offset thiết kế .06. Đây là contact oracle cụ thể, không chứng minh mọi va chạm của mọi card. Seek đảo thứ tự trả cùng pixels; không page errors.
- Tám segments có receipt/current manifest. Full MP4 decode PASS; PTS max error 3.333e-7 giây. Đủ 1.366 frames và 14 cue subtitle đúng text/order/timing.
- AAC decode 2.185.600 mẫu/channel, bằng endpoint PCM; tail sai lệch 0. Correlation với master 0.999762 / 0.999766. PCM voice stem giữ từng sample gốc, khoảng nghỉ khai báo không có tín hiệu lời kể.
- Loudness đo trên AAC thực: −18.03 LUFS, true peak −4.07 dBTP, LRA 3.20 LU. Music duck theo voice; ambience văn phòng và foley procedural có seed. Loudness không chứng minh độ rõ/phát âm/cảm xúc.
- Trích 35 frames từ chính MP4 cuối; contact, bảy cut boundaries và pose sequence. [Technical QA](technical-qa.json), [delivery audit](delivery-evidence.json), [sound cues](sound-cues.json).

## Creative self-review

Identity: coordinator-direct trong chat hiện tại; không thực thi agent độc lập. Quan sát contact sheet 8 shots, cut sheet 14 frames, pose sheet 11 frames và frame cuối 1080p; preflight có thêm frame s06 1080p. Các sample có thể trùng nhau. Không ghi nhận đã xem full-speed hoặc đã nghe toàn bộ.

| Rubric | Điểm / 5 | Phạm vi evidence |
|---|---:|---|
| Narrative Fidelity (15) | 4 | Text giữ nguyên, cue/source map, màn hình cuối vẫn mở; chưa chấm delivery giọng |
| Scene Continuity (15) | 4 | Sample cuts/poses và all-frame numeric state/contact; chưa chấm độ mượt realtime |
| Cinematography (10) | 3 | Không gian, insert hành động, reaction rõ; góc cao s08 vẫn là framing tương đối dài |
| Art Direction (10) | 4 | Nhận diện xanh/kính và vàng nhất quán; paper layers, mặt sau và office đồng nhất |
| Visual Storytelling (15) | NOT_VERIFIED | Cần xem sequence ở tốc độ thực để đánh giá causal rhythm |
| Character Performance (10) | NOT_VERIFIED | Có pose evidence nhưng chưa quan sát timing liên tục thực |
| Narration Quality (10) | NOT_VERIFIED | Không có listening evidence cho 14 câu mới ghép |
| Editing & Pacing (10) | NOT_VERIFIED | Không suy nhịp nghe từ duration hoặc stills |
| Emotional Impact (5) | NOT_VERIFIED | Không bịa audience response |

Trọng số được đánh giá trong phạm vi sample: 50/100; 50/100 chưa đánh giá. Điểm trung bình trên phần sample: 3.8/5, không là điểm creative cuối hoặc gate PASS. Không thấy lỗi blocking mới trong các stills đã quan sát. S08 nên được chú ý khi xem thật: nếu góc cao 12.1 giây còn dài, revision sau tập trung góc phản ứng/nhịp động tác trong chính câu ấy; hiện chưa kết luận là lỗi từ ảnh tĩnh.

## Execution, revisions và hiệu suất

Không có usable subagent dispatch trong bộ tools đã khám phá; toàn bộ producer/engineering/self-review là coordinator-direct, không giả Film Director/Reviewer agent invocation. Input/output snapshots nằm trong input/post manifests và các receipt. [Execution record](execution.json).

[Metrics đo](production-metrics.json): assembly/profile/timeline 0.024s; synth score/foley 1.312s; preflight 48.486s; capture và browser checks 59.694s; post + technical QA 22.089s; trích ảnh encoded 5.864s. Đây là thời gian từng lệnh, không phải toàn bộ thời gian dựng. Pre-production, animation authoring, agent overhead, CPU/RAM và end-to-end wall time chưa đo.

Bốn registry assets tái sử dụng: Minh, An, environment, laptop; không artwork mới. Một lần capture, tám segment mới, không video segment reuse, không vòng sửa creative sau preflight. Không phát hiện continuity failure trong numeric checks; không dùng con số đó thay full visual review. Artifacts dùng thực: 14 WAV, trial manifest, frozen profile, timeline, subtitle, 4 stems, 8 segments, input/post/segment/browser receipts, MP4, camera/pose states và 35 encoded frames. Không tạo agents/skills mới ở revision này.

Revision log: r1 thay voice và timing của bản historical; source `655d25809ea8f25909c46ab104c44267a4858970`. Lần gọi evidence runner đầu bị từ chối ở cấu hình safe argv trước khi subprocess chạy; đã kiểm không có attempt rồi sửa record, không liên quan output phim. Không sửa source/render để làm test xanh. Báo cáo được commit tiếp theo source; xem `git log -- docs/phase-02/narrative-r1/`.

## Trạng thái và giới hạn bàn giao

Technical checks cho delivery này PASS; G2 creative đầy đủ vẫn NOT_VERIFIED, independent review NOT_VERIFIED, G4 PENDING. Không lấy chấp nhận ba voice samples hoặc nhận xét bản cũ làm human acceptance bản này. Canonical whole-film vẫn PENDING; Phase 02 tổng thể vẫn PARTIAL, Kids deferred, không mở Phase 03.

System sans-serif phụ thuộc máy; chưa có portability/font embedding proof. Media giữ local trong repo và bị Git ignore, không cloud upload; Git ignore không điều khiển ứng dụng sync khác. Media tổng hợp từ nguồn local đã có, không tự tải/cài dependency hoặc dùng AI video generation.

Khuyến nghị bước kế: review nhịp câu/đoạn thoại, động tác giữ–rút tay và phần giải thích cuối trên MP4 này. Chỉ sau phản hồi mới chốt cảm nhận pilot; không cần mở rộng shared runtime thêm để xử lý các mục đó. Shared helpers đã phục vụ revision voice mới; choreography/gesture intent tiếp tục film-local. Chưa có bằng chứng đủ để promote một choreography chung hoặc triển khai whole-film.

Delivery SHA-256: `dcbcb6dd794c5ef69cedef6e44e2b1970cb9f71ee39a8c883147dd2811c5ee3b`. MP4 local: `films/nguoi-viet-phan-tiep-theo/media/narrative-r1/segments/pilot.mp4`. Bản historical MP4 còn nguyên hash `cb95b23a6e8f77934cffa15350c33b05214f5602b519fd64f6cfeee59ef1c9dc`.
