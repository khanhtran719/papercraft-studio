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
