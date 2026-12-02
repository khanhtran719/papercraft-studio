# Quyết định kiến trúc Phase 02

Dùng Python stdlib cho profile, timeline/audio metadata và receipts; JavaScript module thuần cho action/camera/rig. Film gọi runtime và Papercraft đã ghim; runtime không import film. Creative JSON là boundary từ authoring sang browser.

Giữ code per-film tránh migration ngay nhưng nhân đôi lỗi receipt/cache. Trích mọi art thành framework làm mất quyết định sáng tạo. Chọn extraction theo consumer thực tế, giữ vị trí/màu/trang phục/motion authored ở adapter phim. Hai pilot lịch sử không overwrite; đường migration additive mới phải so cả numeric states và raster trước claim equivalent.

Profile resolver có một implementation và closed schema; không dependency mới. Scene overrides giữ identity/safety. Hash bao gồm schema, version, provenance và effective values. Thay metadata chỉ tái dùng output khi có dependency proof; không coi hash là quyền sản xuất. Cấu hình kênh vẫn CANDIDATE.

Fitness checks: explicit overrides/unknown fields/locks; same frame same state dù seek/cut; same source/cue order; exact receipt frame list; stale input/profile/revision rejected; historical media hashes giữ nguyên. Bỏ extraction nếu consumer cần copy lại implementation hoặc không giữ được hành vi authored.

Coordinator-direct trong phiên này; không có runtime subagent khả dụng, chưa có independent review mới. Kids production hoãn theo chỉ đạo; không tự duyệt fixture.
