# R5 — phạm vi và kiểm chứng

Giữ art r4. Người dùng chọn âm thanh theo bản xưởng may; provider Google Translate trial, base tempo .96 và per-cue tempo 1.75 / thoại 1.67 / số 1.60 đúng source tham chiếu, pause .40/.64/.55 giây. Không đặt target duration. 17 request lần tạo đầu; các lượt tiếp theo dùng cache có text/provider/settings/version và output hash.

Clock mới đo từ PCM; ánh xạ đơn điệu cue starts sang performance authoring, camera cut giữ match-on-action. Chỉ bridge cục bộ trong motion.mjs, không thêm engine. Source lịch sử nguyên trạng. Âm thanh máy may không đưa vào cửa hàng; giữ piano/ambience/foley của pilot và căn lại sự kiện.

Kiểm tra bắt lỗi ở lượt đầu: file test soạn bị literal newline gây SyntaxError (audio-red.txt); đây là lỗi soạn test, không phải reproduced product bug. Lượt test retiming đầu cũng chỉ ra metadata action_frames chưa regenerate; đã tái dựng metadata từ cùng cache. Không claim RED cho bug đã biết nếu chưa có reproduction thích hợp. Ma trận và receipts ở evidence.json.

Review full-speed audiovisual còn phụ thuộc khả năng cảm nhận runtime; không thay bằng decode hoặc metadata. Không tự nghiệm thu hay mở Phase 02.

Evidence runner lần đầu thiếu argv nên chưa khởi chạy check; sau đó capture gọi khi suite còn giữ record lock và bị từ chối trước khi chạy. Đã đợi suite kết thúc. Capture sandbox thất bại ở môi trường, retry bằng quyền Chrome/localhost được người dùng cấp; các attempt được giữ riêng.

R4 orientation_preview.py là utility lịch sử cho clock cũ; không dùng nó làm evidence r5. Clock tác giả được lưu animation-clock.json; regression r4 chạy trên clock này, còn retiming.test.mjs kiểm mọi frame của delivery mới. Render r5 lấy rendered anchor samples trên delivery timeline hiện hành.
