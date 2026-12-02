# Technical verification — n014-mentor

Target `pilot.mp4`, SHA-256 `cb95b23a6e8f77934cffa15350c33b05214f5602b519fd64f6cfeee59ef1c9dc`. 38.766.777 bytes, 1920×1080, H.264 / AAC stereo 48 kHz, 30 FPS, **1.057 frames / 35,233333 giây**. 8 shot segments; 14 subtitle cues. Đây là mechanical technical QA, không phải nghiệm thu nghệ thuật.

[Evidence record](evidence.json) được chạy **tuần tự**, có intent/receipt riêng mỗi check và đã qua shared `verify-evidence.py check`. Voice 4 tests, motion 5 tests, receipt mutation 4 tests; studio regression 57 tests và package 167 pinned files / 44 links đều pass. Render, finish và delivery boundary checks đều pass ở code/timeline hiện tại. Bản render không thay source sau khi checks chạy.

- Capture: input manifest SHA bind từng segment, exact frame ranges, output checksum/bytes. Browser receipt bind cùng manifest và exact expected sample-frame set; negative tests từ chối stale hash, thiếu/trùng/đảo frame hoặc sai tiếp xúc. Reverse seek raster trả lại cùng pixel hash.
- State: một laptop owner An; pure motion tests chạy frame-by-frame, kiểm reach và cut continuity. Browser đọc anchor thực từ mesh; max grip-offset error `2,1511e-16` world units tại samples. Đây không là full collision detection.
- Edit: concat theo N/F; toàn bộ PTS đúng lưới 30 FPS, max error `3,3334e-7` giây. Full decode FFmpeg `-xerror` pass. Stills và cut/pose sheets lấy từ MP4 đã encode.
- Audio: AAC decode đúng **1.691.200 samples/channel**, bằng master PCM; không thêm/hụt tail. Correlation master/AAC `0,9999771`. Loudness đo sau AAC **−18,01 LUFS**, true peak **−4,88 dBTP**. Không coi phép đo này là kiểm tra phát âm/ngắt câu bằng nghe.
- Nội dung: cue order và lời trong 6 source units kiểm exact, 14 phụ đề trích từ MP4 khớp cue text và frame endpoints (≤1 ms), từng audio cue đúng hash/samples. Full source hash khớp authorization; đây là coverage của sequence, không full film.
- Freshness: capture inputs và post inputs kiểm lại theo hash; post manifest đóng băng trước mix. Không mượn receipts retail cho bản này.

Các file chi tiết nằm trong `films/nguoi-viet-phan-tiep-theo/pilot/`: `technical-qa.json`, `delivery-check.json`, `input-manifest.json`, `post-input-manifest.json`, `segment-receipts.json`, `browser-checks.json`. [Delivery manifest](delivery-manifest.json) nối report với media và commits.

Giới hạn: system font phụ thuộc macOS, chưa freeze portable font; thử nghiệm TTS một giọng không có commercial-license claim; chưa cảm nhận continuous AV. Các technical checks PASS nhưng không tự promote formal gates: G2 creative/voice và full creative acceptance chưa verified; G4 cần phản hồi người dùng đúng bản này.
