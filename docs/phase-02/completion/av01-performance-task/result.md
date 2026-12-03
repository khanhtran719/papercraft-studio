Đã tạo đủ **7 file được giao**, trạng thái **PARTIAL — thử nghiệm, chưa xác minh bằng media**.

- A1–A10: **68 giây, 2040 frames, 30fps**, draft 960×540.
- Giữ exports `evaluate`, `SHOTS`, `SOUND_EVENTS`, `TRIALS` và browser interfaces yêu cầu.
- MT1: offset **900**, 240 frames; MT2: offset **1200**, 240 frames. `pilotSeek` nhận frame **local**.
- Syntax/numeric checks và receipt validator đã chạy thành công: deterministic seek, finite state, ownership/unload order, leaf contact dự kiến, camera limits. Browser/capture/audio **chưa chạy**.

Gap còn thật: bước chân Clover A10 còn trượt theo root; contact daisy A1 và bum-bump A5 chưa có oracle; visibility bốn chân, occlusion và thứ tự props quay cần xem media. Không claim G1/G2/G3 hoặc human acceptance.

[Handoff, interfaces và giới hạn chi tiết](/Users/trankhanh/MyFolder/Tools/papercraft-studio/films/exp-av01/performance-plan.md). Không commit/push hay sửa ngoài ownership.