# Review lại background-r3 — 2026-12-04



**Kết luận: chưa nên chốt bối cảnh (HOLD_BACKGROUND_DESIGN).** Review này là coordinator self-review, xem lại đủ 4 ảnh pass02 và đối chiếu source/visual bible. Nhận xét mỹ thuật PASS trước đây quá rộng; kiểm capture/vách đạt không chứng minh thiết kế hợp lý. Không sửa source kiến trúc hay chạy phase sản xuất.



## Findings



### BGR3-01 — MAJOR — Chưa có mặt bằng toàn nhà đáng tin

Góc: overview.

Khối nhà được đóng quanh một guestroom và bếp/thang, chưa thể hiện dãy bốn phòng phía sau, phần cha mẹ sinh hoạt phía trước, hiên và lối nối. Hiện là một khối hộp dài với mặt bên đặc và mái liền; thiếu quan hệ kiến trúc mà source/visual bible đã xác lập.

Hệ quả: Đủ vách nhưng không giải thích được căn nhà của câu chuyện; đổi góc sau này dễ phải nối thêm không gian tuỳ tiện.

Hướng sửa: Chốt sơ đồ tổng thể đơn giản, vị trí bốn phòng và tuyến đi trước; chỉ cần khối/vách/cửa dự phòng, chưa cần nội thất các phòng còn lại. Giữ thang U nếu nằm hợp lý trên sơ đồ này.



### BGR3-02 — MAJOR — Cửa mở và đồ hành lang tạo điểm thắt ngay đầu thang

Góc: stairs, door.

Cánh cửa mở 90 độ ra hành lang, gần vùng đến từ chiếu nghỉ. Mép cửa và khối service có khoảng AABB theo x chỉ 1.055 units tại dải z chồng nhau khoảng .185; thân nhân vật rộng .84. Đây là điểm thắt tiềm năng ở chỗ đổi hướng, không phải bằng chứng toàn bộ đường đi bị chặn.

Hệ quả: Người vừa lên thang phải xử lý mở cửa/đứng nói chuyện/vòng qua đồ trong cùng vùng nhỏ; preview cửa đóng che mất vấn đề này.

Hướng sửa: Tạo khoảng đứng trước cửa rõ ràng, tách nó khỏi đầu thang; kiểm hướng mở cửa vào phòng hoặc hốc cửa. Vị trí khối service cần được cân nhắc sau khi chốt luồng đi, chưa sửa prop ở lượt review.



### BGR3-03 — MAJOR — Bếp quá rỗng so với cụm sinh hoạt

Góc: kitchen.

Bàn/tủ dồn ở trái, nửa phải và hậu cảnh là sàn/tường trống rất lớn; cửa nhà nằm tận rìa. Không gian đọc như gian nhà chưa bố trí, trọng tâm sinh hoạt gia đình yếu.

Hệ quả: Cảnh dừng ở ngưỡng bếp thiếu cảm giác gia đình đang sống, và khoảng trống không có công năng đủ rõ trong góc này.

Hướng sửa: Điều chỉnh ranh giới/kích thước hoặc phân khu của phòng theo công năng và đường vào; chọn góc thấy lớp ngưỡng–cụm sinh hoạt–hậu cảnh. Không lấp sàn bằng đồ trang trí ngẫu nhiên, chưa sửa bàn/ghế.



### BGR3-04 — MAJOR — Cửa sổ chưa nhất quán và thiếu chiều sâu ngoài nhà

Góc: stairs, kitchen, overview.

Cửa sổ mới ở mặt trước mở ra nền be rỗng; cửa sổ sau bếp/phòng vẫn là panel có cây giấy gắn trước mảng tường đặc. Hai cách dựng đọc khác nhau; ngoài cửa sổ chưa có lớp mái nhà/vườn như visual bible.

Hệ quả: Không gian kín trông như hộp dựng giữa nền trống; cửa sổ bếp dễ đọc như tranh/ô trang trí.

Hướng sửa: Thống nhất cửa sổ thành lỗ mở có chiều dày và khung, đặt lớp cảnh ngoài tối thiểu có khoảng cách thật ở các hướng camera thấy.



### BGR3-05 — MAJOR — Camera review làm tỷ lệ và luồng đi khó đọc

Góc: door, stairs, kitchen.

FOV cửa/thang/bếp lần lượt 60/59/66 trong khi visual bible định hướng 34–38. Tiền cảnh sát máy phình lớn, các mảng sàn bị kéo dài; góc thang chỉ diễn giải tốt vế trên, chưa cho đọc trọn quan hệ chân thang–bếp. Không có người mẫu tỷ lệ tĩnh trong bộ ảnh.

Hệ quả: Người xem khó phân biệt chật/rộng do thiết kế hay do phối cảnh; bộ preview chưa đủ tốt để chốt lưu thông.

Hướng sửa: Dùng camera có khoảng lùi hợp lý, lens gần định hướng phim; thêm một góc ngang tầm mắt có nhân vật đứng tĩnh làm thước tỷ lệ và góc giải thích chân thang. Không ẩn tường để cứu khung hình.



### BGR3-06 — MINOR — Lan can cũ bị chôn trong vách mới

Góc: stairs / source.

hall-guard có bbox x[21,22.4175], y[7.0025,7.1375], z[6.3325,6.4675], nằm trong thể tích thiết kế của pier phía phải stairwell-front-upper: x[19.6,22.62], y[5.45,11.06], z[6.31,6.49]. Đo kiểm mặt mesh không phát hiện mặt cắt nhau; đây là cấu kiện bị bao trong khối vách, không phải kết luận va chạm bề mặt.

Hệ quả: Còn sót cấu kiện của phương án cutaway sau khi đóng nhà; chi tiết mép chiếu nghỉ chưa được tổ chức lại.

Hướng sửa: Rà lại lan can theo mép sàn thực sự hở, bỏ đoạn nằm trong vách và nối tay vịn rõ ở các chỗ chuyển tiếp.



### BGR3-07 — MINOR — Vật liệu, bảng phòng và lịch quá nặng về thị giác

Góc: all, especially door.

Tường/sàn/trần cùng vùng nâu xám với vân dày và viền tối; ít tách lớp. Biển rộng 1.45 so với cánh cửa 1.55 (khoảng 94%), lịch rộng 1.0; cụm chữ chiếm ưu thế trong góc cửa. Vị trí và tháng/năm đúng, nhưng tỷ lệ/độ tương phản tạo cảm giác bảng minh hoạ.

Hệ quả: Chất Papercraft mềm và cảm giác nhà ở bị yếu; người xem chú ý bảng nhãn nhiều hơn không gian.

Hướng sửa: Giảm nhiễu/vân ở mảng lớn, tách sáng tường–trần–gỗ; thu gọn biển/lịch vừa đủ đọc ở camera chốt. Đây là đánh giá mỹ thuật, không phải sai số hình học.



### BGR3-08 — MAJOR — Bố cục kiểm chưa là bố cục dùng chung với shot

Góc: source / delivery.

Phòng chỉ được đưa lên trên bếp trong background-preview/scene.js; asset gốc vẫn khởi tạo room tại gốc và kitchen tại x=24. Bộ ảnh thể hiện một cấu hình lắp ráp riêng.

Hệ quả: Chốt ảnh hiện tại chưa bảo đảm shot thật đọc cùng một căn nhà; các checks hiện có không chứng minh điều này.

Hướng sửa: Sau khi thống nhất thiết kế, xác lập một bố cục canonical và kế hoạch áp cho các shot. Lượt review này không sửa animation, camera production hay origin.



## Thứ tự đề nghị



1. Chốt sơ đồ khối nhà và tuyến đi theo source; giữ thang U như một phương án, chưa lấy lớp vỏ hiện tại làm mặt bằng chuẩn.

2. Giải quyết khoảng đứng/mở cửa ở đầu thang, biên phòng bếp và những chi tiết cũ bị vách mới bao kín.

3. Thống nhất cửa sổ/cảnh ngoài; sau đó chỉnh camera, vật liệu và tỷ lệ biển/lịch.

4. Bàn giao lại preview tĩnh có thước tỷ lệ người; chỉ sau khi người dùng chốt mới áp cho shot.



## Evidence và giới hạn



Đã xem overview/door/stairs/kitchen của background-r3/pass02. Hash ảnh và runtime input còn khớp. Chạy runtime tĩnh để đo cửa mở/service/lan can; không kiểm actor trajectory. Chi tiết số đo và targets/hash trong review-verdict.json, exact locators trong review-findings.json. Không chạy lại unit tests vì chỉ thêm tài liệu review. Production state, media, source và phần việc ngoài phạm vi giữ nguyên.
