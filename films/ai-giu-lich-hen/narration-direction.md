# Narration & Sound Direction — Ai giữ lịch hẹn

- **Kênh giọng đọc:** Narrative (`effective-profile.json` → LucyLab narrator `vobfq29MDccJJPpsVLHZxV`, `lucyV1`, tốc độ `1.0`).
- **Nguyên tắc lời kể:** Giữ nguyên văn 100% các đơn vị `narration` từ `source.txt`. Không cắt gọn, không tăng tốc để ép thời lượng. Title (`# Ai giữ lịch hẹn`), dòng framing mở đầu và 12 heading chương (`## C01 — ...` .. `## C12 — ...`) được phân loại `not-spoken` trong `source-classification.json`.
- **Phân vai đọc trong `seq-c01-open`:**
  - Narrator: toàn bộ lời dẫn `u004`, `u005`, `u006`, `u007`, `u010`, `u011`, và phần dẫn của `u012`.
  - Đối thoại ngắn (`u008`: *"Anh ấy nhận rồi à?"* — Thu; `u009`: *"Để tôi gọi."* — An; và câu nhắn trong `u012`): giữ rõ speaker trong cue metadata; trong bản pilot đầu tiên đọc liền mạch bằng giọng narrator đã chốt (hoặc tách vai nếu người dùng yêu cầu casting riêng).
- **Nhịp & khoảng nghỉ (estimates cho Stage A; sẽ khóa lại theo measured PCM ở Stage B):**
  - Khoảng nghỉ 0.45–0.65s sau câu chốt ý (`u004`, `u005`, `u010`).
  - Khoảng lặng 0.7s ngay sau *"Thu cầm nó, chưa đưa lên bàn."* để hình ảnh tờ lịch dừng trên tay có sức nặng.
- **Âm thanh môi trường & nhạc nền (4 stems: narration, music, ambience, sfx):**
  - **Ambience:** Không gian xưởng gỗ yên tĩnh buổi sáng Hà Nội, tiếng phố xa rất nhỏ qua cửa kính.
  - **SFX:** Tiếng bút viết nhẹ trên giấy, tiếng máy in chạy và đẩy tờ giấy ra khay, tiếng nút chụp/gửi tin nhắn điện thoại rất gọn.
  - **Music:** Piano cơ mộc mạc, rất thưa nốt (solo felt piano), đặt dưới giọng đọc (ducking tự động theo narration), không lấn lời hay chỉ dẫn cảm xúc quá đà.
