# Kiểm thử bounded experimental AV01

MEDIUM: adapter mới có thể tạo sai range, mất contact/owner hoặc frame/audio lệch nhau. Source/adaptation giữ nguyên và media chỉ ghi revision mới. Không dùng kết quả này thay human art/performance acceptance.

|Scenario|Invariant / independent oracle|Required evidence|
|---|---|---|
|clock|A1–A10 source order; local→absolute trial frame mapping; deterministic random/reverse seek|motion check; browser samples + pixel repeat|
|contact|Actual mesh grip/foot/leaf anchors compared to contact events and anatomy;0.035unit grip tolerance,0.04support offset for card thickness|all-frame browser diagnostics; negative perturbations must reject|
|continuity|Adjacent frames retain world state across cuts and owner transfers|all-frame prop/root differences, decoded boundaries|
|media|H264/AAC,30fps,960×540 draft, every PTS/frame, full decode, AAC/PCM endpoint+content|shared finish and independent FFmpeg decoded-frame concat order|
|sound|No narration/music/subtitle; sparse self-generated vendor synth events|four explicit stems, sample counts, provenance, stream absence; listening separate|
|preserve|Repeated prepare/capture/finish rejects existing output, no historical mutation|exclusive paths/shared receipts; readback current input+delivery hashes|
|source/profile|Frozen C01/AV01 and candidate5–7 exact bytes; actual palette and camera limits in scene|source/manifest binding, browser profile hash; no upstream approval promotion|

Phần numerical cần meaningful negatives sau lần browser thành công: dịch grip, đổi leaf count/profile, xuyên chân xuống đất phải fail. Ngưỡng nhỏ kiểm số học; contact thực có rõ/đẹp ở màn hình vẫn cần review ảnh/chuyển động. Nếu sample/blockingfinding fail, giữ attempt, sửa có giới hạn và dùng revision mới; không đổi oracle để che lỗi. Hai microtrials tối đa8giây, một revision sau finding. Full sequence chỉ sau microtrial verification và disposition nội bộ phù hợp; không tự mở Phase03.
