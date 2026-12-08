# Phân tích kịch bản — Ai giữ lịch hẹn (`PILOT-PL-003`)

- **Nguồn:** `source.txt` (SHA-256 `72c6b55f8258b715dfba486450678461d063f35d9c27148e017fad89d1892fd9`), 12 chương (`C01`–`C12`), 385 dòng, ~5.851 whitespace units (ước tính ~30,01 phút, chưa measured).
- **Trạng thái upstream:** G1–G4 PASS tại Narrative Lab, **G5 PENDING**.

## Trục câu chuyện & xung đột trung tâm
1. **Hai ngã rẽ của cùng một nghề:** An góp vốn 50/50 với Thu lập công ty sửa đàn piano cơ (tổng vốn 240 triệu, mỗi người 120 triệu), muốn xưởng đứng tên nhận trọn gói công việc lớn. Duy giữ tư cách thợ độc lập, đặt trọng tâm vào người chơi đàn và ranh giới rõ ràng về phần việc/tên tuổi của mình.
2. **Chất xúc tác:** Hợp đồng chuyển và chỉnh 4 cây đàn cho trường nhạc (chị Mai quản lý tiền/lịch; cô Hòa và học sinh Hà quyết định cảm giác phím/tiếng đàn), tổng gói 32 triệu (xưởng giữ phần sửa bộ máy 2 cây, thuê Duy làm 2 cây tại trường với thù lao 8 triệu trả đúng ngày 18/6 độc lập với tiến độ trường trả tiền).
3. **Biến chuyển ở cả hai tuyến (không winner/loser):**
   - **An:** Từ thói quen tự điền tên Duy vào lịch xưởng (`C01`) và muốn quyền quyết chuyên môn vượt phạm vi báo giá (`C05`), đến việc chấp nhận tách tên trên biên bản (`C06`), tôn trọng lịch tiền mặt thực tế khi từ chối mua cây đàn mẫu 24 triệu ngày 19/6 vì tài khoản chỉ còn 6 triệu (`C09`), và cuối cùng hỏi trước thay vì tự điền lịch (`C11`–`C12`).
   - **Duy:** Từ cảm giác bị gộp vào nhãn "kỹ thuật" của xưởng (`C02`) và nỗi hụt hẫng khi khách quen gọi thợ khác (`C06`), đến việc tự viết báo giá hai phương án cho chị Vân (`C10`) và quay lại quyển tập đàn cũ (`C10`, `C12`).

## Guardrails dữ kiện & tài chính mô phỏng
- Toàn bộ nhân vật, xưởng, trường nhạc, giao dịch là hư cấu.
- `financial-ledger.json` là mô phỏng dòng tiền tháng 6/2024: đầu tháng 34 tr, ứng trường +12 tr (4/6), vật tư -6 tr (6/6), thuê xưởng -8 tr (10/6), công An 10 tr + Thu 8 tr = -18 tr (15/6, thù lao làm việc, không phải chia lãi), trả Duy -8 tr (18/6) → còn 6 tr; vận hành -4 tr (22/6), việc khác +28 tr (26/6), phần còn lại trường +20 tr (28/6) → cuối tháng 50 tr (không phải lợi nhuận ròng).

## Lựa chọn phạm vi Pilot (`sequence:seq-c01-open`)
- Chọn **C01 dòng 7–23** (`u004`–`u012`): trọn vẹn 1 đơn vị kịch tính mở đầu thiết lập ngay câu hỏi *"Ai giữ lịch hẹn?"*, có tương tác An–Thu, đạo cụ mang nghĩa (tờ lịch xưởng, máy in, tờ lịch in ra bị giữ lại, điện thoại) và chiều sâu không gian (xưởng đàn nhìn ra bác xe ôm ngoài cửa).
