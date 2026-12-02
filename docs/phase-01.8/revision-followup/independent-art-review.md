**PASS_WITH_NOTES — chỉ phạm vi STILL/POSE SAMPLES.** Không quan sát thấy lỗi CRITICAL/MAJOR trong các ảnh đã xem; có hai điểm MINOR cần chỉnh để biểu cảm và silhouette rõ hơn.

Task `r3-encoded-stills-review`, pilot `r-open`, `FLAGSHIP-010`. Review trong context mới theo remit `papercraft_reviewer`, bằng generic CLI fallback; không phải native custom-role invocation. Không đọc verdict producer/r2, không sửa artifacts.

Target MP4 theo yêu cầu và `technical-qa.json`:
`a6faaebb663ff305efb9840c6e8f78b7bb9f615c51a186c2403e855571e66f47`

Đã đọc AGENTS.md, FLOW.md, reviewer contract, skill, rubric, source-excerpt và storyboard; xem ba ảnh đính kèm cùng ảnh lớn các frame 00000, 00849, 00901, 01071, 01518, 01937. Hash trên được đối chiếu với metadata, chưa tự tính lại từ MP4.

Các điểm đạt trong mẫu:

- **Nhận diện nhân vật nhất quán:** An áo nâu gạch, khách áo xanh nhạt/tóc búi, Huyền áo xanh lá và nhân viên áo be giữ được tóc, trang phục, tỷ lệ và ngôn ngữ tạo hình giữa các cỡ cảnh.
- **Buổi tối, cửa hàng sáng:** ngoại cảnh xanh đen đối lập rõ với ánh sáng vàng ấm trong cửa hàng. Biển hiệu, hàng hóa và mặt nhân vật vẫn đọc được. Vân giấy, mép cắt và độ dày lớp vật liệu thống nhất.
- **An không bị nhân vật nền che:** đặc biệt ở frame 1518, 1937 và 2355, An đứng riêng phía trái tiền cảnh; điện thoại, mặt và tay trước ngực có silhouette dễ nhận.
- **Prop contact tại các pose được cung cấp:** frame 849/901 cho thấy bàn tay An nằm trong quai; frame 1071 đặt tay khách tại quai; frame 1122 trên handoff sheet và frame 1518 cho thấy khách giữ túi. Không thấy bản sao túi hoặc khoảng hở tay–quai rõ rệt trong những mẫu này. Đây chưa phải chứng minh chuyển owner liên tục.
- **Hai trạng thái biểu cảm phân biệt được:** nụ cười ở các mẫu đầu/1518 khác với miệng hạ, chân mày và tay thu về ngực khi nghe điện thoại ở 1937/2355. Endpoint cuối đọc được sự băn khoăn/tập trung; chưa xác nhận quá trình chuyển cảm xúc.

Findings:

1. **R3-STILL-01 — MINOR — frame 1518, 50,60s; endpoint tích cực trước cuộc gọi.** An cười nhưng mắt hướng sang trái khung hình, trong khi cửa hàng và Huyền nằm phía phải. Pose này đọc rõ “vui/thân thiện” hơn “tự hào nhìn thành quả”, làm sắc thái pride kém đặc hiệu so với concern ở cuối. **Đề nghị:** chỉnh hướng đầu/mắt tại pose tự hào về cửa hàng, biển hiệu hoặc Huyền, giữ biểu cảm tiết chế. Recheck bằng still cùng bố cục; diễn tiến cần playback riêng.

2. **R3-STILL-02 — MINOR — frame 1071 và 2355, cụm Huyền–nhân viên phía phải.** Tay phía phải của Huyền chồng với tay/thân nhân viên; các bàn tay tròn và đoạn cánh tay tụ sát nhau, khiến silhouette hai người kém tách bạch. Không che An, nhưng giảm độ rõ của nhân vật nền đang vận hành cửa hàng. **Đề nghị:** dịch nhẹ vị trí hoặc đổi góc khuỷu tay một người để tạo khoảng âm giữa các chi; giữ An là chủ thể.

| Category | Điểm /5 | Phạm vi có evidence |
|---|---:|---|
| Art Direction — weight 10 | 4 | Identity, chất giấy, ánh sáng, thời điểm |
| Cinematography — weight 10 | 4 | Bố cục và phân tầng chủ thể trong still |
| Character Performance — weight 10 | 3 | Pose, tiếp xúc nhìn thấy, biểu cảm endpoint |

Chỉ chấm các tiểu mục tĩnh thuộc **30/100 trọng số**. **70/100 còn lại không chấm**, cùng các tiểu mục động chưa kiểm trong ba category trên; không tính điểm tổng.

**Giới hạn:** chưa xem video hoặc nghe audio. Actual motion, continuity xuyên toàn bộ hành động/cut, narration, pacing và emotional impact đều **NOT_VERIFIED**. Technical QA là báo cáo được đọc, không phải kiểm tra tôi đã chạy. Verdict này không cấp G2/G4 hay human acceptance. Director/producer nhận findings để quyết định sửa và gửi đúng revision cho recheck.