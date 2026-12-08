# Brief phim — Ai giữ lịch hẹn (`ai-giu-lich-hen`)

- **Nguồn canonical:** Narrative Lab `PILOT-PL-003` (`final-script.md`, v1, SHA-256 `72c6b55f8258b715dfba486450678461d063f35d9c27148e017fad89d1892fd9`), copy nguyên byte vào `source.txt`.
- **Trạng thái nguồn upstream:** G1–G4 PASS trong phạm vi hồ sơ Narrative Lab; **G5 PENDING** (chưa có human acceptance ở upstream). Theo Flow V2, trạng thái pending cho phép pre-production validation và pilot thử nghiệm theo yêu cầu người dùng, nhưng không được xem là production approval toàn phim.
- **Kênh & Định dạng:** `narrative` / `cinematic-story` — 1920×1080, 30 FPS, MP4 (H.264/AAC 48 kHz stereo), phụ đề tiếng Việt.
- **Phạm vi đợt này (`mode: pilot-only`):**
  - Stage A đầy đủ cho toàn bộ 12 chương ở mức `beat` (100% source coverage, không bỏ sót bất kỳ đơn vị narration nào), và chi tiết tới mức `shot` + `action` cho sequence demo đại diện **`sequence:seq-c01-open`** (C01 — *Ô thứ năm*, dòng 7–23: An điền tên Duy vào ô thứ năm → Thu đứng bên máy in hỏi xác nhận → tờ lịch in ra, Thu cầm chưa đặt lên bàn → An nhìn bác xe ôm ngoài cửa rồi chụp tờ lịch gửi Duy).
  - Stage B: dựng tài sản dùng chung, thử giọng đọc thật (measured PCM) rồi khóa frame timeline, diễn xuất liên tục theo action clock và render pilot MP4 + kiểm tra kỹ thuật G2.
- **Bối cảnh & nhân vật:** Hà Nội, tháng 2–6/2024. Toàn bộ nhân vật (An, Thu, Duy, chị Mai, cô Hòa, Hà, chị Vân), xưởng đàn, trường nhạc và số tiền là hư cấu của tác giả.
- **Ràng buộc bất biến:**
  1. Giữ nguyên văn toàn bộ lời kể, không cắt gọn hay tăng tốc giọng để ép thời lượng. Thời lượng toàn phim ước tính ~30 phút (5.851 whitespace units, sensitivity 27,86–32,51 phút) chỉ là **ước tính**, không phải measured duration.
  2. Không gán thắng/thua hay xếp hạng đạo đức giữa An (đồng sở hữu xưởng) và Duy (thợ độc lập).
  3. Bảo toàn phân biệt tài chính mô phỏng (`financial-ledger.json`): tiền mặt, doanh thu, tiền ứng trước, thù lao làm việc (không phải chia lợi nhuận), chi phí trực tiếp.
  4. Không dùng AI video generation; tái sử dụng Papercraft 0.7.0 (`vendor/papercraft/`) và shared runtime Phase 02 (`runtime/`).
- **Media cục bộ:** Lưu trong `films/ai-giu-lich-hen/pilot/media/` (Git-ignored, không upload cloud).
