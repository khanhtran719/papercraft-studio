# Full r1 — Người viết phần tiếp theo

Ngày làm việc: 03/12/2026 (Asia/Ho_Chi_Minh). Coordinator thực hiện trực tiếp; đây là self-review. User đã duyệt bốn preview ở1×, chưa nghiệm thu full-film.

## Phạm vi và hậu kỳ

Giữ nguyên sáu chương,272 cue,135 shot,29.122 frame/30fps,1920×1080;970,733333 giây. Không gọi lại TTS, tăng tốc voice hoặc render lại hình. Source SHA-256: `7687f09c36f98f6007af5a26ba375355c2b77f8f7cd7cc5c7b077d76b6def4e5`.

Full capture r1 đã xong. Finish ban đầu có đủ frame nhưng10.775 frame từ18347 lệch−1 tick (1/15360s). Reproduction121 đoạn B-frame×31 frame cho thấy lỗi tương tự ở frame3038. Adapter hậu kỳ riêng dùng hiệu hai endpoint tuyệt đối đã làm tròn microseconds; không thay shared runtime hoặc input đã freeze. Captures, picture/mix/master/partial thất bại giữ nguyên. Bản hình ghép sửa có29.122 packet trên lưới PTS chính xác,0 mismatch.

Bản sửa được kiểm bằng 4 tests (arithmetic, FFmpeg B-frame, invalid inputs, existing output), 146 regression tests và package validator. Extractor full-film có 2 tests, gồm 1.000 sparse frame qua FFmpeg thật. Evidence: `evidence-timestamp-r1.json` và `evidence-full-review-r1.json` đều integration-verified, executable receipt validator PASS. `evidence-r1.json` giữ source/timing/motion và bốn pilot; lần thử full cũ bị dừng vẫn giữ receipt fail, không chuyển thành PASS.

## Quan sát hình

Đã xem đủ 135 shot midpoints trong shots-01 đến shots-12, cùng 60 boundary frames trong cuts-14/15/16/18/22. Tổng bộ QA có 1.365 stills, gồm tất cả 268 frame trước/sau cut và samples mỗi giây; không tuyên bố đã xem mọi still hoặc playback toàn phim. Identity/palette/bối cảnh nhất quán trong phạm vi xem; mốc 17:00/19:00, An giữ máy và các quyết định triển khai từng đợt thể hiện đúng thứ tự. Không phát hiện blocker mới trong phạm vi ảnh này.

Heading chương 5 đè lên vùng tóc/trán ở góc cận; mắt/điện thoại vẫn đọc được. Tay Minh trong time-budget đi gần vai người bên cạnh; không thấy xuyên mặt ở các mẫu đã xem. Hai điểm này là ghi chú MINOR về bố cục/pose, chưa sửa hình, không tự coi là resolved.

## Kiểm âm thanh và gói source

Decoded loudness: −18,03 LUFS, true peak −3,32 dBTP, LRA 3,10. Đây là đo tín hiệu, không là nghe full-film. Master WAV được tái sử dụng; AAC/PCM correlation 0,999792/0,999794, đúng 46.595.200 decoded samples, không hụt đuôi. PTS max error 3,333e-7 giây; full decode và 272 subtitle text/order/timing PASS. Cả 29.122 decoded frame khớp thứ tự segment gốc. Capture/browser 2.408 samples, max hand error 6,28e-16 và deterministic seek PASS.

Storyboard/camera có đủ 135 shot, 405 camera samples đối chiếu đúng `motion.mjs`. Source archive 92 file/1.024.555 byte đã qua CRC và hash từng member; đây là source snapshot trước khi ghi báo cáo G3, không gồm media cache. Voice/captures/stems tiếp tục nằm trong media/full-r1 theo paths/hashes trong timeline/source-map. Runtime/dependency hiện có được khai báo; archive không tự cài hay gọi provider. Bản source 90 file trước khi bổ sung extractor được giữ riêng tại r1-full/source-package-before-review-r1.zip.

## Trạng thái

Delivery: `films/nguoi-viet-phan-tiep-theo/media/full-r1/delivery-r1/Nguoi-viet-phan-tiep-theo-full-r1.mp4`. SHA-256: `75eeea8ea36ba14eeda159bb27ef09f914158794d7a041fde23df67fa4b4b997`. SRT, source ZIP, storyboard, camera/timeline/source-map, 135 keyframes và contact sheets nằm cùng thư mục; manifest ghi bytes/hash.

Các điều kiện kỹ thuật G3 đã có evidence PASS; root production-state ghi gate và transition. G4 PENDING: independent reviewer execution NOT_VERIFIED và coordinator chưa nghe/xem full-film ở 1×. User pilot approval giữ nguyên, không nâng thành nghiệm thu full-film.
