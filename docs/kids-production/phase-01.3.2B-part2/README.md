# EXP-AV01 — Part 2: brief cho pilot liên tục

Ngày 03/12/2026. **Đã soạn master task; chưa triển khai hoặc render Part 2.**

Người dùng cho tiếp tục sau đề xuất chuẩn bị brief Part 2. Sản phẩm của lượt này là [master task](master-task.md), với source và baseline được ghi trong [planning-record.json](planning-record.json). Phạm vi render và ngân sách trong master task là **đề xuất mới**, chưa phải execution authorization. Không mở lại ngân sách Part 1 đã kết thúc.

## Hướng đã chuẩn bị

- Một pilot A7–A9 liên tục, khoảng **19 giây**, trần đề xuất 20 giây; nonverbal, có ambience/SFX.
- Giữ Direction A / Clover C1 r5 và cách thể hiện R2; cải thiện mạch đuổi theo đĩa, chuyển sự chú ý, nhịp nhận ra và âm thanh.
- Giữ backlog chân trước rùa kéo dài. Người dùng tạm chấp nhận để tiếp tục, chưa có yêu cầu sửa tiếp tỷ lệ/rig.
- Đề xuất một primary capture, không tự retry/rerender; tối đa 1 GiB media/cache, cleanup có bằng chứng.

## Những điểm đã đối chiếu

Frozen adaptation ước tính A7/A8/A9 = 5/7/6 giây. Code R2 hiện dùng 5/8/6 giây: A7–A9 ở thời gian tuyệt đối [30,49). MT1 chỉ phủ [30,38), MT2 phủ [40,48). Vì vậy không thể nối thẳng hai MP4 để có pilot liên tục: còn thiếu [38,40) và [48,49), tổng 3 giây.

R2 cho Clover bước trong [35,37), rồi giữ root tại chỗ tới hết A9. Part 2 cần kiểm lại hành động đi theo picnic của A8, đồng thời giữ chân trụ và tránh quay lại lỗi nhảy lùi. Crouch R2 giảm ở [48,49); nhịp kết A9 cần được tác giả xử lý để phù hợp trạng thái cúi/nhận ra của adaptation. Đây là các yêu cầu triển khai kế tiếp, chưa được sửa trong lượt soạn brief.

Pilot kết thúc trước A10. Nó chỉ dùng cho review nội bộ, không phải kết phim được phép phát hành; unloading A10 vẫn bắt buộc trong scope full AV01 sau này.

## Kiểm tra của lượt soạn brief

Đã đọc toàn bộ source C01 và adaptation A1–A10; đối chiếu beat map, code R2, report và manifest cũ. Kiểm tra SHA-256 các input được liệt kê, hai MP4 R2, local links, JSON và whitespace. Kết quả chi tiết trong `planning-record.json`. Chỉ coordinator self-review tài liệu; không independent review, không xem/nghe lại FULL_AV, không render hoặc kiểm thử runtime mới. Kết quả test/QA của Part 1 vẫn thuộc đúng revision cũ.

G1/G2/G3/G4 của Part 2 đều **NOT_RUN**. Không có claim pilot đã sẵn sàng sản xuất full AV01 hoặc đã được trẻ em kiểm chứng.

## Bước thực thi kế tiếp

Khi người dùng giao thực hiện master task cùng phạm vi/cap cụ thể, director ghi authorization mới, revalidate inputs và làm theo thứ tự ở master task. Không cần xin lại từng thao tác nằm trong scope đó. File kế hoạch này không tự cấp capture launch.
