# Visual Bible Toàn Phim — Ai giữ lịch hẹn (`ai-giu-lich-hen`)

## 1. Ngôn ngữ vật liệu & bảng màu (Effective Profile FROZEN)
- **Phong cách:** *Cinematic Paper Documentary* — giấy mỹ thuật nhám mờ (matte layered paper), mép cắt rõ, khối dựng 3D đặt phẳng trên sàn (`y=0`), ánh sáng có động cơ theo không gian và thời điểm trong ngày.
- **Bảng màu 5 tông đã freeze (`effective-profile.json`):**
  1. `#E5D8C1` — Giấy ngà ấm (tường xưởng, tờ lịch, ánh sáng dịu)
  2. `#2F353B` — Xám than đậm (khung đàn piano cơ, phím đen, quần áo tối)
  3. `#8E5B3E` — Gỗ gụ ấm (bàn làm việc, giá đỡ bộ máy đàn, vỏ đàn gỗ)
  4. `#4E6E6B` — Xanh cổ vịt trầm (áo An, tủ dụng cụ xưởng)
  5. `#C8B89E` — Giấy kraft sáng (sàn, vỉa hè, sổ sách, áo Thu)

## 2. Hệ thống 8 nhân vật (tất cả dùng `createLayeredRig` giữ identity xuyên 12 chương)
1. **An (`an`):** ~34 tuổi, đồng sở hữu xưởng kỹ thuật. Tóc ngắn, áo xanh cổ vịt trầm `#4E6E6B`, quần `#2F353B`.
2. **Thu (`thu`):** ~33 tuổi, giám đốc xưởng. Tóc búi gọn, cardigan/blouse tông be sáng `#C8B89E`, quần nâu xám `#4A433D`.
3. **Duy (`duy`):** ~34 tuổi, thợ sửa đàn độc lập. Tóc ngắn gọn, áo sơ mi/khoác xanh ghi trầm `#566B7A`, quần `#343C44`, luôn gắn với thùng đồ nghề riêng.
4. **Bác xe ôm (`xe-om`):** ~55 tuổi, NPC nền ngoài cửa xưởng, mũ bảo hiểm cũ, áo khoác tối bạc màu `#525C64`, ngồi trên xe máy cũ gác dép lên thanh sắt.
5. **Chị Mai (`chi-mai`):** ~42 tuổi, quản lý hợp đồng trường nhạc. Tóc ngắn ngang vai, áo công sở nâu đỏ ấm `#8B5548`, cầm sổ ghi chép lịch/tiền.
6. **Cô Hòa (`co-hoa`):** ~46 tuổi, giáo viên piano lâu năm nhất trường. Tóc búi thấp, trang phục xanh rêu thanh lịch `#5A7060`.
7. **Hà (`ha`):** ~14 tuổi, học sinh của cô Hòa. Tỷ lệ thấp hơn người lớn (scale `0.86`), tóc cột gọn, sơ mi sáng `#EFE8DA`, quần/váy xanh than `#3B4856`.
8. **Chị Vân (`chi-van`):** ~38 tuổi, khách riêng của Duy cuối tháng 6. Tóc ngang vai, áo tông đất nung dịu `#A87B64`.

## 3. Ba bối cảnh hoàn chỉnh 3 vách (chống vùng trống ở mọi góc xéo)
1. **Xưởng sửa đàn An & Thu (`xuong-dan-an-thu`) — C01, C05, C06, C07, C09, C11:**
   - 3 vách đầy đủ + cửa kính lớn nhìn ra vỉa hè Hà Nội (xe máy + bác xe ôm + cây & dãy nhà phố xa).
   - Bàn làm việc trung tâm (tờ lịch ô thứ năm, bút bi, điện thoại, tập báo giá 32tr), vách trái có giá gỗ đặt bộ máy đàn piano cơ 16 búa nỉ, vách phải có tủ máy in và kệ hồ sơ; C09 có thêm cây đàn mẫu 24 triệu đặt cạnh vách trái.
2. **Trường nhạc (`truong-nhac`) — C02, C03, C04, C08:**
   - Hành lang có dãy giày trẻ con xếp thẳng hàng và ghế thấp + phòng học đàn sáng thoáng với cửa sổ cao nhìn ra sân trường.
   - 2 cây đàn piano đứng 3D hoàn chỉnh (`dan-truong-1`, `dan-truong-2`) có bàn phím đen/trắng, nắp đàn, ghế đàn, giá nhạc và bảng khuông nhạc treo tường.
3. **Nhà chị Vân & góc làm việc của Duy (`nha-chi-van`) — C10, C12:**
   - Phòng khách/làm việc gia đình ấm áp dùng chung không gian: cây đàn piano đứng gia đình (`dan-chi-van`), bàn làm việc của chồng ở cạnh bên, bàn viết báo giá đèn vàng ấm của Duy (quyển sổ mới, điện thoại, giá sách có quyển tập đàn cũ).
