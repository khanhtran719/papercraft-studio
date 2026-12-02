# Sửa timestamp hậu kỳ full r1

Risk MEDIUM: concat có thể lệch timestamp tích lũy hoặc làm sai thứ tự B-frame; bản sửa chỉ tạo output mới, giữ captures/failed outputs và frozen runtime. Không thay voice, tốc độ, hình đã render hoặc ngưỡng QA.

| ID | Invariant / failure | Kỹ thuật / oracle độc lập | Required check |
|---|---|---|---|
| pts | Mỗi frame ở đúng i/30; không tích lũy rounding | Ba đoạn31 frame có duration 1.033333/1.033334/1.033333;121 đoạn B-frame thật, packet PTS i×512 | concat |
| input | Không gap, tên segment không thoát thư mục | Negative fixtures gap/unsafe ID/invalid fps | concat |
| publish | Không ghi đè output; đầu vào đã freeze còn nguyên | Existing-target negative test; shared receipt verification trước/sau mux; manifest repair riêng | concat, repair-full |
| content | Frame, tiếng, phụ đề giữ nguyên | Decode từng segment đối chiếu toàn29.122 frame; AAC vs master PCM, source cue/time, full decode | encoded-full |
| compatibility | Shared helper/package không bị thay hoặc phá | Existing regression suite và package validator | regression, package |

Baseline: original finish thất bại PTS drift; fixture Python3.9 hardlink đã sửa. RED chạy lại dùng assertion từng frame để tránh difflib tạo diff khổng lồ. Các lần thử/failed outputs giữ riêng. Full-film real-speed review và independent review chưa được xác nhận; user approval hiện có chỉ bốn preview.

Full-review follow-up: FFmpeg select250 terms dạng tuyến tính tái hiện exit244 (expression depth); cùng250 terms dạng cây cân bằng exit0. Required scenario: chọn1.000 frame thưa từ video FFmpeg thật, framemd5 PTS phải đúng0,2,...1998; reject empty/duplicate/negative/noninteger/unsorted sets. Adapter `review_full.py` giữ reviewer pilot nguyên vẹn, tái dùng technical QA đã pass và kiểm lại hash/binding/input freshness, sau đó decode toàn bộ frame theo thứ tự và trích ảnh. Technical QA JSON cùng delivery MP4 là scope inputs của evidence-full-review-r1.json. Không chạy lại codec QA chỉ để tạo ảnh; không dùng report của hash khác.
