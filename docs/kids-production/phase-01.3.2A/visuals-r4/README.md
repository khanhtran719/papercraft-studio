# Character refinement — revision 04 (intermediate)

Sau feedback “Oke hơn rồi đấy. Tiếp theo đi” trên r3, tiếp tục art studies tĩnh cho Clover và rùa. Đây là bước refinement trong Phase 01.3.2A; không đổi frozen adaptation, không xác lập species canon, không triển khai rig/motion hoặc Phase 01.3.2B.

## Nội dung và kết quả quan sát

Thay khối thân/tay/chân đơn giản của Clover bằng các lớp giấy có cạnh gập; thêm yếm, túi, quai/cúc, giày, mắt nhiều lớp, lông mày bất đối xứng và bốn tư thế tĩnh. Rùa có bốn nhóm chân riêng, dấu ngón, cổ/đầu/mắt/miệng, mai ghép panel và các nếp khăn phủ. Môi trường và picnic props từ r3 được giữ làm nền so sánh. C1/C2 là hai fictional design candidates, chưa chọn official direction hoặc species.

Coordinator đã mở xem cả năm PNG ở 1600×900: A/B-scene, A/B-poses, A-tortoise. Mắt/lông mày và hình khối thân rõ hơn r3; bàn picnic và đầu rùa còn nhìn thấy. Không thấy crop mất mặt/đạo cụ chính hoặc lỗi hình học vỡ khung. Tuy nhiên, tư thế cuối chỉ thả tai cạnh má, mắt vẫn lộ: chưa đạt ý nghĩa “tai che mặt” A10 dù nhãn trong ảnh ghi như vậy. Mai rùa còn đỉnh phẳng rộng. Giữ nguyên source, PNG và receipt này làm bằng chứng iteration; hai điểm trên được sửa trong [r5](../visuals-r5/README.md).

## Kiểm tra và giới hạn

Capture exit 0; năm frames không có page errors, vertices hữu hạn; inventory đếm 4 chân mỗi rùa (8 ở bảng hai rùa), không phải bằng chứng cả bốn chân cùng nhìn thấy. Source/PNG hashes ở [capture receipt](capture-receipt.json). Node syntax và package check PASS trong lượt refinement này. Đây là self-review, không phải independent review. Review readiness cũ không bao phủ ảnh mới.

Chưa kiểm tương tác tay–giỏ, chân–mặt đất qua chuyển động, cloth removal, prop support khi di chuyển, khả năng diễn xuất production hoặc audience response. Bảng hai rùa là so sánh thiết kế, không phải hai con trong truyện. Scene là trưng bày art, không phải camera/storyboard đã duyệt cho thứ tự thông tin A1–A10. Human art acceptance PENDING; phản hồi tích cực của người dùng áp dụng r3, không tự chuyển sang r4/r5.

## Tái tạo và provenance

Tạo hình bằng code local, dùng lại Papercraft/Three và shared paper/camera helpers; không AI bitmap/video, dịch vụ trả phí, dependency hoặc engine mới. Capture tại frame 0 bằng Chrome hiện có và `/Users/trankhanh/Movies/Papercraft/work/venv/bin/python`. Script chỉ chạy loopback server riêng và từ chối overwrite PNG. Giữ riêng directory/URL cho mỗi revision. Baseline trước lượt này: `059f07b5ab9f3dfca6d85984b564952ec75996b7`. [Manifest r5](../visuals-r5/revision-manifest.json) bao phủ cả r4 và r5, không viết lại manifest readiness lịch sử.
