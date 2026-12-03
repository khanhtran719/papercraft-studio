# Cleanup

Đã xóa 1.134 PNG trung gian, 4.907.889.240 bytes (~4,57 GiB). Giữ video, audio, source, report và ba khung đầu/giữa/cuối của mỗi bộ. Mỗi video thay thế đã full-decode và ba frame đối chiếu thumbnail trước khi xóa. Hash MP4 không đổi sau dọn. Danh sách chính xác ở cleanup-receipt.json.

Bộ workshop-captures/opening (~7,2 GiB) được giữ: frame đầu không khớp hai video được thử. Hai lần đối chiếu thất bại trước khi xóa bất kỳ file nào; không xóa vì suy đoán. Các final phim cũ, Git, venv, browser và source lịch sử đều giữ. Không thấy capture/encoder/preview server tồn đọng của task khi kiểm tra; không kill ứng dụng người dùng.

Dọn thêm 36 file preflight R2 đã supersede (32.7MiB); retained frozen preflight-final và encoded-review. Tổng: 4942223072 bytes.
