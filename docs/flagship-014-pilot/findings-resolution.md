# Findings và disposition — R2

Target MP4 SHA-256: `cb95b23a6e8f77934cffa15350c33b05214f5602b519fd64f6cfeee59ef1c9dc`, source/artifacts commit `9191f41`. [Raw R1 review](independent-review-r1.md) và [receipt R1](execution-receipt-r1.json) giữ lịch sử; [raw R2 recheck](independent-review.md) và [receipt R2](execution-receipt.json) là bằng chứng hiện hành. Producer tổng hợp disposition dưới đây, không sửa lời reviewer.

| ID | Kết quả tái hiện | Xử lý và evidence R2 | Trạng thái |
|---|---|---|---|
| N014-R01 — MINOR | CONFIRMED: s02 có đầu che; s06/s08 chủ yếu thấy lưng laptop | Nâng camera qua giữa hai vai. Reviewer đọc được UI ở f230/580/620/929; giữ source và world state | RESOLVED trong phạm vi encoded still samples |
| N014-R02 — MINOR | CONFIRMED trong poses; settle cũ thấp hơn bàn | Tay Minh nâng/rút lệch về trái và settle trên bàn. RED rồi GREEN với 5 motion tests. f500 tay còn sát/chồng; f512 đã tách; f524 rút xa và vẫn hiện trên bàn | PARTIALLY RESOLVED; giữ OPEN phần nhịp dừng–rút–settle ở playback 1× |
| N014-NV01 — MAJOR evidence gap | CONFIRMED là thiếu evidence, không phải lỗi AV đã quan sát | Cả coordinator và reviewer chưa cảm nhận continuous AV; không chấm giọng, nhịp diễn hay hiệu quả cảm xúc thực tế | OPEN / NOT_VERIFIED; G2 HOLD |

Reviewer không phát hiện regression mới về identity, vị trí props hay ownership trong bảy cặp cut đã xem. Đây là giới hạn sample, không phải full collision hoặc full-speed performance verification. Cánh tay giấy còn góc cạnh và có giao nhau ở một số pose; không claim đã sửa toàn bộ.

Hai vòng creative revision đã dùng. Pilot production và technical packaging hoàn tất; G2 HOLD vì thiếu kiểm chứng AV, G4 PENDING đúng R2. Bàn giao video cho người dùng đánh giá, chưa chốt workflow hoặc bắt đầu Phase 02. Nếu cần sửa tiếp, phạm vi vòng mới dựa trên phản hồi thực tế.
