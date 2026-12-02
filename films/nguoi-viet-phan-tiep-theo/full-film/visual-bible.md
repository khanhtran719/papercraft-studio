# Visual bible — toàn phim r1

Art direction: giấy cắt lớp có bề dày, mép tối và texture sợi giấy; palette kem, xanh teal, nâu đất. Camera và diễn xuất dùng Papercraft 0.7.0 cùng shared runtime. Không AI video generation. Preview 11:20 r3 là tham chiếu chất lượng nối động tác, không là danh sách asset bắt buộc.

| Registry | Quyết định | Nhận diện / giới hạn |
|---|---|---|
| Minh | reuse factory, diễn xuất mới | 28 tuổi, kính vuông, áo teal; lập trình viên bốn năm kinh nghiệm; ngoại hình không đổi theo chương |
| An | reuse factory, diễn xuất mới | Áo vàng đất, không kính; giữ máy và tự lần theo lỗi, chưa thành thạo ngay |
| Hương | variant rig | Áo xanh xám, tóc bob; trưởng nhóm; lời gián tiếp do narrator đọc |
| Thảo | variant rig | Áo nâu đỏ, tóc buộc; người phụ trách lịch tại trung tâm; không đưa đến văn phòng trong các cuộc gọi |
| Người chơi trống | variant rig | Áo tím xám; hiện ở buổi tập cuối, nhìn cổ tay theo câu kể |
| office | reuse + bố trí lại | Bàn gỗ, ghế teal, cửa sổ, bảng việc; dời vật khỏi vùng bàn phím |
| meeting / center / lunch / rehearsal | mới từ primitive chung | Lần lượt bảng kế hoạch; quầy lịch và piano; cơm cá; phòng tập và bộ trống |
| laptop / phone / guitar | reuse laptop; props mới | Laptop An giữ ở mentor/co-build; điện thoại theo event; guitar có dây đeo |

Factory: `../runtime-pilot/assets.js` và `assets.js`; shared rig `runtime/characters/layered-rig.mjs`. Camera, world state và prop ownership do `motion.mjs` điều khiển, không ghi lại theo camera cut. Mặt sau có lớp giấy riêng. Ánh sáng/màu thuộc effective-profile hiện tại; không dùng hiệu ứng phủ toàn cảnh để che lỗi contact.

Thông tin 17:00/19:00, sáu buổi cần đối chiếu, lịch mẫu và các thay đổi riêng phải giữ đúng nguồn. Insert làm rõ thông tin ở thời điểm nhân vật biết nó; không công bố 19:00 trước lời Thảo và thao tác đối chiếu. Heading hiện trên hình; framing hư cấu được đọc. Dữ liệu khách hàng trên hình là mô phỏng.

Review hiện có: lookdev lịch sử và encoded stills của 33 shot trong bốn preview r1. Các factory tái sử dụng có provenance tại đường dẫn nêu trên; đây không phải claim đã promotion thành thư viện reusable được nghiệm thu cho mọi phim.
