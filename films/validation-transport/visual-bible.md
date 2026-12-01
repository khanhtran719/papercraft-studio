# Visual bible — Chuyến về

Handcrafted paper cutouts trong môi trường3D. Giấy có thickness/roughness nhìn thấy ở rìa, không photoreal skin; soft contact shadows đặt chân/tay/vật đúng mặt. Tỷ lệ design: người cao1,7đơn vị, quầy/bàn0,9; cần test card trước khóa asset. Palette {"paper": "#DDD3BD", "ink": "#2C3C42", "quan": "#426B83", "trang": "#BD7F50", "accent": "#B4A363"}. Chi tiết design đều chưa là asset đã render.

Old-office và office dùng cùng trục bàn–cửa sổ để so quyết định, khác props/lịch. Depot tách vùng xe lùi khỏi vùng đứng của người. Warehouse có cửa/chỗ chờ/giờ nhận variants; route schematic không đo tọa độ đường thật. Truck door/handle anchors giữ khi sửa/aging.

Ánh sáng: Bắc Bộ giấy xám ấm, ánh trời tản ở kho; bàn cuối ngày một practical vàng tiết chế. Bãi kết phim giảm tiếng/độ chói nhưng không đổi màu truck hay gợi doanh nghiệp sắp chết.

Đạo cụ: Xe thùng kín đã dùng, không brand; vết xước giữ2năm và cửa cần đẩy nhịp nữa. Không rỗng/đầy sau cut nếu chưa dỡ. Lịch dùng nhãn xác nhận/chưa chốt, không số giờ pháp lý tự thêm. Truck.owner là custodian/anchor; quyền sở hữu pháp lý thuộc công ty trong ledger.

| Character | Identity source | Design/variant assumptions |
|---|---|---|
| Quân | điều phối có tám năm nghề, chủ công ty từ2022 | áo xanh chàm, tóc ngắn; tuổi không nêu, không gán tuổi38 của An |
| Lan | vợ Quân, giữ việc ở trường và lịch riêng | áo đất ấm, sổ lịch riêng; không làm phụ việc miễn phí |
| Bình | lái xe, công ổn định + phần theo việc, cần nghỉ | áo xám xanh, dáng vững, tay kiểm chốt quen |
| Trang | phụ trách đặt xe xưởng bao bì | áo cam đất, lịch sản xuất |
| Dũng | chủ hãng nhỏ, có khách và quyền từ chối | áo rêu, điện thoại; không nhân vật cứu trợ luôn sẵn |
| Thảo | bán thời gian từ8/2023, từng làm kho | áo xanh nhạt, thẻ lịch; nhân vật mới không thay Lan |
| Chủ cũ | ưu tiên xe cho hợp đồng sáng | áo nâu, không dựng thành người cản trở vô lý |
| Kế toán | theo chứng từ và khép hai năm | áo trung tính, không nêu lãi chưa có |
| Người nhận kho | quyền giờ nhận và kiểm hàng | đồng phục giấy trung tính |
| Thợ | kiểm những gì được kiểm, không hứa xe không hỏng | áo chàm sẫm |

Font tiếng Việt: dùng font local đã kiểm glyph khi production, chưa chọn/nhúng font mới ở Phase01. Chữ chiếm vùng an toàn, nhãn số đủ đọc1080p, test contrast thực. Camera bounds giữ lối đi và không xuyên mặt giấy. Assets reusable: paper primitives/materials/lights từ vendor; character silhouettes, nghề và địa lý là mới theo film, không clone xưởng may.
