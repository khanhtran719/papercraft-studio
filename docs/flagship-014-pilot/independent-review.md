**n014-r2-focused-recheck: R01 đã giải quyết trong phạm vi hình mẫu; R02 cải thiện nhưng chưa đủ bằng chứng để đóng. G2 vẫn HOLD.**

Target: `films/nguoi-viet-phan-tiep-theo/pilot/media/pilot.mp4`

SHA-256: `cb95b23a6e8f77934cffa15350c33b05214f5602b519fd64f6cfeee59ef1c9dc`

Tôi thực hiện trong fresh generic CLI context, theo remit `papercraft_reviewer`; không claim named-role dispatch hoặc thay model. Đã đọc AGENTS, skill review, raw finding R1, motion, storyboard và summaries kỹ thuật; trực tiếp đối chiếu **99/99 tệp snapshot R2 khớp hash**. Xem f230/500/512/524/580/620/929 và bảy cặp cut-boundaries. Kết luận hình dựa trên quan sát, không lấy verdict producer làm oracle.

- **N014-R01 — RESOLVED về che khuất UI trong các mẫu kiểm.** f230 đọc được “KIỂM TRA: QUA” cùng câu hỏi chưa hiểu nguyên nhân; f580 thấy “ĐI TỪ ĐẦU VÀO”; f620 thấy “TÀI LIỆU”; f929 thấy “VIỆC VẪN CHƯA ĐÓNG”. Tóc/đầu không còn che vùng thông tin chính. Góc nhìn làm chữ bị thu ngắn theo phối cảnh nhưng vẫn đọc được ở ảnh 1920×1080. Coverage hiện thực hiện được ý đồ tìm hiểu và kết thúc còn mở.
- **N014-R02 — PARTIALLY RESOLVED, giữ mở phần kiểm chứng chuyển động.** f500 hai bàn tay còn sát/chồng nhau tại điểm dừng; f512 bàn tay Minh đã tách rõ; f524 rút xa về phía Minh và vẫn nhìn thấy trên mặt bàn. Cẳng tay có diện tích mặt giấy đủ nhận biết, dù một phần cánh tay còn giao nhau. Code xác nhận đường nâng–rút trong f500–524, không reset tại cut. Đây là cải thiện có bằng chứng hình; chưa thay thế yêu cầu R1 xem clip ở 1× để xác nhận nhịp dừng–rút–settle thực sự dễ đọc.

**Regression:** chưa phát hiện lỗi mới về identity, vị trí đạo cụ hoặc ownership qua các cặp cut đã xem. Góc trước/sau thay đổi vị trí trên màn hình nhưng trang phục, bàn và laptop vẫn giúp định hướng.

Technical-QA/delivery-check hiện báo PASS và gắn đúng media hash; tôi chỉ đọc summaries, không chạy lại validator hay kiểm tra AV đầy đủ. **N014-NV01 vẫn OPEN/NOT_VERIFIED:** chưa xem/nghe liên tục, chưa xác nhận pacing, giọng hoặc hiệu quả cảm xúc. **G2 HOLD; G4 chỉ người dùng chấp nhận đúng revision.**