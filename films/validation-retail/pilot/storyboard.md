# r-open — production storyboard

Source u004–u007 giữ nguyên. Bối cảnh buổi tối tại cửa hàng thứ tư, ba tuần sau mở cửa. Ngoại hình, biển HÀNG NHÀ và địa lý sân khấu là giả định thiết kế, không thêm fact canonical. An áo nâu gạch, khách áo chống nắng xanh, Huyền áo xanh lá và một nhân viên vô danh. **R5:** giọng Google Vietnamese trial và cách ngắt nghỉ theo bản xưởng may do người dùng chọn. Timeline đo thực 1.422 frame / 47,4 giây. Giữ art và facing r4; mọi hành động được ánh xạ đơn điệu từ clock authoring theo cue starts.

| Shot / frame [start,end) | Ý định / diễn xuất | Camera / nối |
|---|---|---|
| r-open-s01 / 0–338 | Establishing: quầy, cửa trái, kệ sau. Khách hỏi nước giặt; An nhận ra khách, hướng mắt sang áo và người. | Wide, truck nhẹ, giữ phía dương z của trục giao tiếp. Cắt vào thông tin đôi dép/lời khách. |
| r-open-s02 / 338–481 | Khách nói gần nhà và chỉ về cửa; An lắng nghe. | Locked medium two-shot; không zoom thay acting. |
| r-open-s03 / 481–544 | An chỉ kệ, tay chuẩn bị, nắm quai ở 514; nâng túi. Khách vòng trái quầy lấy sản phẩm. | Insert vào tay/quai. Cắt ở frame 544 giữa cùng action lift; pose không reset. |
| r-open-s04 / 544–921 | Khách mang nước giặt trở lại, An giữ túi rồi trao. Owner đổi ở 644. Sau settle, An vòng ngoài quầy ra cửa, nhìn Huyền hướng dẫn nhân viên xếp hàng. | Medium mở rộng để thấy hệ thống cửa hàng và người vận hành; motion tiếp tục qua cut. |
| r-open-s05 / 921–1422 | Khách ra cửa mang cả túi và nước giặt. An tiếp tục hướng vào cửa hàng, đưa phone lên tai, từ tự hào sang tập trung/băn khoăn. | Góc ba phần tư từ phía trong cửa hàng thấy mặt An; nối từ mặt lưng ở shot 04, không xoay nhân vật theo camera. Ô kệ đã establish ở shot 04, nay nằm phía camera/off-screen. Không thêm kết luận tài chính ngoài nguồn. |

Camera endpoints/FOV chính xác trong `camera-timeline.json`; measured narration/frame intervals trong `timeline.json`. World units ở `assets/registry.json`; delivery time là frame/30; authored time qua timeline.animation_clock. `motion.mjs` là evaluator duy nhất của actors, props và camera.

Trục giao tiếp ban đầu An (1.65,-0.4) → khách (-0.4,1.4), các shots quầy cùng phía âm signed cross xz. Sau khi An ra ngoài, trục quan sát An (-4.2,4.5) → Huyền (4.8,-2.8); hai góc cuối cùng phía dương. R4 thêm bodyYaw tuyệt đối: khách quay vào kệ khi lấy nước giặt, An quay lưng/ba phần tư vào shop, nhân viên hướng kệ hoặc người đối thoại. Eyeline nằm trong không gian thế giới, không hướng về camera. Cut không đổi registry hoặc action clock.

Bag: counter handle (1,2.62,0.35) → An từ frame 514 (~17,13s) → customer từ frame 644 (~21,47s); hold liên tục theo authored time 30.9–34.2s, quy đổi qua timeline.animation_clock chờ khách lấy nước giặt. Mỗi contact dùng chung tọa độ world; bàn tay là rig hai đoạn có độ dài cố định, kiểm rendered anchors ngoài evaluator. Sau transfer, tay An rút từ điểm trao về người; không tiếp tục chạy theo túi. Khi khách mang túi đi, offset quay theo root khách. Điện thoại quay/offset theo thân An. Không có bản sao túi tại quầy.

Đây là staging thử nghiệm. Nhịp thoại và diễn xuất tốc độ thực chưa được reviewer nghe/xem đầy đủ; metadata không cấp G2 PASS.
