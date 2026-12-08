# Editing Plan — Ai giữ lịch hẹn (Pilot `seq-c01-open`)

## Nguyên tắc dựng
- **Cause before effect:** Luôn cho thấy thao tác/ý định trước phản ứng (nét bút kéo ngang → máy in chạy → tờ lịch bị giữ lại trên tay Thu → ánh nhìn ra cửa → hành động chụp gửi).
- **Action clock tuyệt đối:** Cắt cảnh không reset trạng thái nhân vật hay đạo cụ; tờ lịch in chỉ chuyển owner một lần duy nhất từ `may-in` sang `thu` tại `s03`.
- **Pacing:** Đoạn mở đầu 5 shots, ước tính ~54 giây (chưa measured; khung hình chính xác sẽ được biên dịch từ measured PCM ở Stage B bằng `runtime/timeline/compiler.py`).

## Nhịp cắt dự kiến (`seq-c01-open`)
1. `s01` → `s02`: Cắt khi tay An vừa đặt bút xuống và chạm nhẹ điện thoại, mở rộng không gian sang Thu đang chờ bên máy in.
2. `s02` → `s03`: Cắt vào medium-close khi máy in vừa bắt đầu nhả giấy, giữ trọn hai câu thoại ngắn và khoảnh khắc Thu giữ tờ lịch lơ lửng.
3. `s03` → `s04`: Nhịp dừng sau khi tờ lịch không đặt lên bàn → cắt sang góc nhìn qua vai An hướng ra cửa xưởng có bác xe ôm.
4. `s04` → `s05`: Khi An hạ ánh nhìn về lại tên Duy trên tờ lịch → cắt sang cận bàn làm việc, An giơ điện thoại chụp và gửi.
