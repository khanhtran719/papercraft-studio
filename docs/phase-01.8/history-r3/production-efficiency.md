# Production efficiency — r3

[Raw metrics](production-metrics.json) ghi con số thực đo và phần chưa đo. Không lấy thời gian chat, handoff hoặc timestamp file làm active authoring time.

| Công việc | Đo thực |
|---|---:|
| Preview r3 (6 frames + 3 modes) | 19,587s |
| Capture 5 segments | 100.043s |
| Edit/mix/encode/full QA/extract | 107.728s |
| Delivery verifier | 15.353s |
| CLI engineering recheck | 307,36s |
| CLI encoded still review | 249,20s |

Voice 16,255s và stem synthesis 2,667s là jobs **r2 được tái dùng**, không cộng thành jobs r3. Pre-production/asset/animation active time NOT_MEASURED. CLI initial review không có stopwatch. CLI wall time gồm startup/inference/tools/I/O; orchestration overhead riêng NOT_MEASURED. Runtime token usage giữ nguyên trong execution receipts, không suy chi phí hoặc cache efficiency từ chúng.

Production sử dụng 8 code files gốc, một preview utility và một delivery verifier; 17 cue WAV, 4 stems, 5 segments, 1 final MP4; 24 keyframes, 3 review sheets, 3 art boards. Reports/receipts phục vụ audit, không phải mọi file đều cần lúc render. Reuse 4 upstream code families; zero assets nhân vật/bối cảnh xưởng may; 4 nhân vật dùng một rig, một environment và ba hero props. Code line inventory trong JSON chỉ là physical lines, không đo complexity hay năng suất.

Ba vòng creative: hai vòng gốc và một focused follow-up được user giao. Numeric continuity violations observed = 0 trong 2.356 evaluator frames / samples; chưa có total audiovisual continuity-error count. Hai notes mỹ thuật mới không blocking; C05 thiếu playback review còn blocking. Max RSS render self 237,699,072 bytes / child high-water 863,649,792 bytes, không phải peak RAM cộng tất cả processes.

Bài học thực: capture+post chỉ khoảng vài phút cho pilot, nhưng không đại diện thời gian authoring, review hoặc dựng phim dài. Independent review đã bắt hai lỗi còn sót, có giá trị; không có evidence rằng chạy bảy agents cùng lúc sẽ nhanh hơn. Phase 02 chỉ cân nhắc contract nhỏ có use case lặp lại sau khi review audiovisual đủ.
