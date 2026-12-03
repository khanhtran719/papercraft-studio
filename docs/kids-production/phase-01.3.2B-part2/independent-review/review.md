**Báo cáo `av01_part2_review`: HOLD cho pilot hiện tại.** Có hai finding MAJOR từ source và raw diagnostics; chất lượng chuyển động/âm thanh ở tốc độ thật vẫn **NOT_VERIFIED**. Các kiểm tra định dạng, hash và giải mã delivery đạt.

Review thực hiện trong context mới, không tham gia sản xuất artifact; execution receipt ghi thread `01a23b0d-aa09-7803-b874-44b4474e6e4b`. Không sử dụng kết luận review của producer làm verdict. Không ghi file, sửa artifact, chạy production script, capture, render, spawn, gọi dịch vụ hay nghiên cứu mạng.

**Phạm vi được đánh giá** là EXP-AV01 Part 2, revision `r1`, nonverbal A7–A9, audience mục tiêu 5–7: 19 giây, 570 frame, 960×540, 30 fps. Frame local `[0,570)` tương ứng absolute `[900,1470)`; A7 `[0,150)`, A8 `[150,390)`, A9 `[390,570)`. Không bao gồm A10 hoặc nghiệm thu toàn phim. Đã áp dụng `execution-authorization.json` thay trạng thái plan-only cũ.

Các SHA-256 đã tính lại từ file hiện hành:

| Artifact | SHA-256 |
|---|---|
| `delivery/pilot-a7-a9-r1.mp4` | `d2c41f945c8129ac9e097ded3dd34db6586d20f89d41ed5e98492696813c21be` |
| `source.md` | `97ae92739ed716e1dd138e8867289792e0b83f8f6768637ac3dce565ecf1782d` |
| `adapted-sequence.md` | `437b6e64e7bb743abac9bab33af977555f4a019e0ddbdc7441762bce594a5816` |
| `source-beat-map.json` | `3e6436d6910d37a60ce6e245bd885fc9769e07e23052e8799b237d370083242b` |
| `segments/input-manifest.json` | `6a9124101a23453b0eb1e6345adbc214e30958eae3a608cde2c7dd538dbc0a45` |
| `segments/post-input-manifest.json` | `b9ca7a7acd98b378e046ee57a9b2474f064ee51a85485aa554e39771553ca9cf` |

Cả 53 file trong input manifest và 61 file trong post manifest khớp workspace capture; những file tương ứng tồn tại trong repository cũng khớp. Profile content hash là `7bc1632bc9ba66115067a677b68099d1b1d6ad8190ba8559ed166c2c9ea77178`, khác với file hash `e1526ddd693b63b7f24804c8944dd16abdc8878a2750e83c4730acc09a6d8f98`.

**Evidence/modality thực tế:** `FRAME_SEQUENCE_ONLY` kết hợp đọc source và phân tích dữ liệu kỹ thuật. Đã trực tiếp xem contact sheet gồm 20 mẫu từ f0 đến f569, cùng năm ảnh đầy đủ f360, f390, f420, f450, f569 bằng image tool. Chưa xem liên tục hoặc nghe MP4 ở tốc độ thật; thời lượng FULL_AV đã quan sát là **0 giây**. Contact sheet không được tính thành 19 giây playback.

Đối chiếu văn bản cho thấy thiết kế A7–A9 giữ động cơ rau, vòng picnic, với đĩa, chạm chân rồi nhận ra. Loose-leaf tip/bite là interpretation đã khai báo trong adaptation, không phải sửa canonical. Từ các ảnh đã xem: chất liệu giấy và bố cục nhất quán; lá nằm cạnh miệng rùa ở f360, bó rau vẫn trong giỏ; Clover vẫn cúi tại f569. Đây là các quan sát pose, chưa chứng minh chuyển động tự nhiên, nhịp hài hoặc trẻ hiểu câu chuyện.

**Findings từ source và raw diagnostics:**

1. **AV01-P2-REV-01 — MAJOR / OPEN: chân rùa xuyên khối giày tại trigger.** Locator: local **f402 / 13,40s**, absolute f1302; `browser-checks.json → anchors[frame=402]`; [motion.mjs:93](/Users/trankhanh/MyFolder/Tools/papercraft-studio/films/exp-av01-part2/motion.mjs:93), [assets.js:110](/Users/trankhanh/MyFolder/Tools/papercraft-studio/films/exp-av01-part2/assets.js:110), [scene.js:29](/Users/trankhanh/MyFolder/Tools/papercraft-studio/films/exp-av01-part2/scene.js:29).

   Phân tích hình học độc lập từ polygon và transforms đã ghi đặt một điểm biên đế chân rùa vào tọa độ local của giày Clover khoảng `(0,103389; 0,080000; 0,167662)`. Điểm nằm trong cả polygon giày và chiều dày giày; mặt trên giày tại x đó cao khoảng `0,270904`, tức điểm đế nằm thấp hơn khoảng **0,190904 đơn vị**. Đây là bằng chứng hình học xuyên giày, không phải claim đã nhìn thấy xuyên tại f402 trong video.

   `foot_contact_error ≈ 0` vẫn đạt vì [oracle](/Users/trankhanh/MyFolder/Tools/papercraft-studio/films/exp-av01-part2/contacts.py:47) đo tới offset định sẵn, chưa kiểm tiếp xúc với bề mặt giày. Yêu cầu performance/pipeline sửa vị trí tiếp xúc và bổ sung kiểm tra bề mặt không xuyên trước recheck. **Ngoại lệ hoãn tỷ lệ chân R2 không miễn lỗi này.**

2. **AV01-P2-REV-02 — MAJOR / OPEN: tay phải đổi pose đột ngột ở ranh giới A8→A9.** Locator: local **f389→f390 / 12,967→13,000s**, absolute f1289→f1290; `browser-checks.json → actualHands.right`; [motion.mjs:71](/Users/trankhanh/MyFolder/Tools/papercraft-studio/films/exp-av01-part2/motion.mjs:71).

   Nhánh với đĩa chỉ chạy khi `t < 43`; tại 43s tay trở về pose mặc định không có chuyển tiếp. Raw actual-hand positions đổi từ khoảng `(-0,735885; 1,723090; 0,663590)` sang `(-1,513205; 1,080000; 0,903601)`: **1,037014 đơn vị trong một frame**, trong khi root đứng yên. Oracle continuity hiện kiểm root, chân và props, chưa kiểm bước nhảy của tay.

   Đây là discontinuity được source và dữ liệu mesh cùng xác nhận; mức độ gây giật khi playback chưa được quan sát. Yêu cầu nối động tác thu tay với thời gian rõ ràng và kiểm boundary trước/tại/sau f390. Không dùng PASS root/contact để đóng finding này.

**Quan sát ảnh và evidence còn thiếu được tách riêng:**

- **AV01-P2-E01 — BLOCKING EVIDENCE GAP / NOT_VERIFIED:** chưa xem/nghe toàn clip tốc độ thật. Chưa kết luận được thứ tự đồ đi qua có dễ đọc, Clover bước theo đĩa có thuyết phục, bite/touch có rõ, chuyển gaze có đủ khoảng dừng, hay SFX/ambience có dễ chịu và đồng bộ cảm nhận. Thiếu modality không được chuyển thành creative FAIL.
- **AV01-P2-E02 — NOT_VERIFIED:** tại f450 và f569 tôi chỉ phân biệt rõ hai chân rùa phía camera; chưa đọc được bốn chân riêng biệt như yêu cầu reveal. Bốn anchor trong diagnostics không chứng minh bốn chân dễ nhận ra trên hình. Cần kiểm toàn đoạn A9 trước khi kết luận thiếu coverage; không suy toàn clip thất bại từ hai mẫu.
- **`AV01-R2-LEG-STRETCH` — DEFERRED_BY_USER:** giữ backlog tỷ lệ chân, không gọi rig tự nhiên hoặc production-ready. Finding REV-01 là lỗi tiếp xúc riêng.

**Kiểm chứng kỹ thuật:** reviewer tự tính hash, chạy `ffprobe -count_frames` và giải mã toàn bộ video/audio bằng `ffmpeg -xerror` ra null, không tạo media mới. Kết quả: **PASS**, H.264/AAC stereo 48 kHz, hai stream bắt đầu 0s và dài 19s, đủ 570 frame, không lỗi decode. Raw QA cùng hash ghi PTS sai số tối đa khoảng `3,33×10⁻⁷s`, master/decoded đều 912.000 sample mỗi kênh, AAC tail bằng 0, correlation khoảng 0,9988; browser receipt ghi seek-repeat PASS. Các phép PTS/PCM/seek này được đọc và kiểm binding, **không chạy lại trong lượt review**. Narration/subtitles N/A do thiết kế nonverbal; audio listening vẫn bắt buộc.

| Gate | Khuyến nghị đúng scope |
|---|---|
| **G1** | **PASS cho thiết kế A7–A9 đã đối chiếu**: source, ý định, thứ tự và entry/exit rõ. Không bao hàm implementation, toàn phim hoặc audience validation. |
| **G2** | **HOLD**: REV-01, REV-02 còn mở và thiếu full-speed audiovisual review. |
| **G3** | **HOLD ở mức gate hoàn chỉnh**. Nhánh kiểm encoding/delivery integrity đạt PASS; chưa thể chứng nhận toàn bộ fidelity/contact/continuity của pilot. |
| **G4** | **PENDING**: chưa có human acceptance đúng delivery này. |

Không có adult observation hay dữ liệu trẻ 5–7 cho delivery này; không kết luận trẻ hiểu, thích hoặc hiệu quả hài. Director nhận findings để reconcile, performance/pipeline sở hữu sửa và recheck. Một capture đã dùng hết, không có quyền rerender trong assignment này; báo cáo không cấp quyền launch thêm.