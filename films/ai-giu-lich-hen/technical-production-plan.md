# Technical Production Plan — Ai giữ lịch hẹn (`pilot-only`)

- **Định dạng đầu ra:** 1920×1080, 30 FPS, H.264/AAC 48 kHz stereo, MP4 + phụ đề `.srt` tiếng Việt.
- **Kiến trúc kỹ thuật:** Tái sử dụng `vendor/papercraft` (Three.js + PaperKit ghim 0.7.0) và shared runtime Phase 02 (`runtime/assets`, `runtime/characters/layered-rig.mjs`, `runtime/animation`, `runtime/camera/shot.mjs`, `runtime/timeline/compiler.py`, `runtime/audio/production.py`, `runtime/capture`, `runtime/validation/media.py`). Không viết engine mới; không dùng AI video generation.
- **Thư mục media cục bộ:** `films/ai-giu-lich-hen/pilot/media/` (Git-ignored).
- **Phụ thuộc cần cho Stage B (render pilot):**
  - Node.js (đã có v24), FFmpeg/ffprobe (đã có `/opt/homebrew/bin/ffmpeg`).
  - Python có `playwright`, `PIL`, `numpy` (kiểm tra venv `/Users/trankhanh/Movies/Papercraft/work/venv/bin/python` trước khi capture).
  - Voice thật: ưu tiên LucyLab Narrative (`scripts/lucylab_voice.py`, cần `LUCYLAB_TOKEN` của người dùng nếu chưa có cache); tuyệt đối không tự gọi dịch vụ trả phí hoặc suy đoán token.
- **Kiểm định G2 bắt buộc trước bàn giao:**
  - Frame-exact concat + full decode + PTS + subtitle coverage + audio sync (`runtime/validation/media.py`).
  - Contact sheet + cut boundaries + visual check góc xéo chống vùng trống (`scripts/review_pack.py`).
