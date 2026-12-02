# Creative review & reconciliation — phase-01.8-r5

Target MP4 `c39683e870306bbaa6326838c7356b8b6ad3ab0c5d44d06ccd916e780a6d8070`. [Independent raw report](revision-r5/independent-review.md) **PASS_WITH_NOTES** cho source/code/receipts và encoded still/pose samples; [execution receipt](revision-r5/execution-receipt.json) chứng minh context riêng, exit 0 và hashes. Producer chỉ ghi reconciliation này, không sửa raw report.

## Scope thực sự đã kiểm

Reviewer xem ba sheets và ảnh lớn f529/643/649/843/1268/1421; đối chiếu tám keyframes byte-exact với MP4. Coordinator đã xem contact/pose/cut sheets, final frame và art boards. Không bên nào tuyên bố continuous audiovisual perception. Source/order/cache/PTS/decode/audio sample integrity được kiểm riêng; chúng không chứng minh giọng dễ nghe hoặc nhịp diễn xuất tốt.

Stills đọc được mặt sau khách, cùng identity/props qua cuts, hành động túi, ô kệ trống và nét băn khoăn của An ở góc cuối. Art r4 giữ nguyên; không mở vòng sửa hình ngoài yêu cầu hiện tại.

## Findings và resolution

| ID | Disposition | Evidence và phần còn lại |
|---|---|---|
| R4-FACING | RESOLVED trong tests/encoded-still scope | Root yaw, rear layer và reaction camera r4 giữ trong r5; f529 thấy lưng, f1268/1421 thấy mặt An. Chuyển động liên tục vẫn thuộc C05. |
| R4-VOICE | SUPERSEDED về lựa chọn provider | R5 dùng profile xưởng may theo yêu cầu mới; không gọi FPT. Chất lượng nghe của bản mới chưa nghiệm thu. |
| R5-01 MINOR | DISCLOSED, chưa sửa code | render.py:28 / verify_delivery.py:89 chưa bind browser receipt tới manifest hoặc kiểm tập frame đầy đủ. Reviewer đối chiếu 259 samples với evaluator hiện tại, max delta ~2×10⁻¹⁵; không thấy stale data. Cần sửa trước reuse pipeline ở revision khác; không ảnh hưởng file r5 đã xác minh riêng. |
| C04 MINOR | OPEN | Locomotion/full continuity chưa xem real-time; không coi chưa kiểm là lỗi đã nhìn thấy. |
| C05 MAJOR | OPEN — verification gap | Chưa xem/nghe toàn r5 1×; không có human acceptance. |

C01/C02 về mood/endpoint ở r3 và các MINOR cũ giữ trong history-r3; không tự chuyển dấu PASS lịch sử thành review r5. Independent reviewer r5 không phát hiện CRITICAL/MAJOR trong scope đã quan sát. C05 là thiếu verification ngoài scope đó, không mâu thuẫn verdict hạn chế của reviewer.

## Rubric

Raw reviewer chấm Narrative Fidelity 15, Visual Storytelling 15, Scene Continuity 15, Cinematography 10, Art Direction 10: đều **4/5 trên source và actual still samples**, tổng 65% trọng số. 35% không chấm: Character Performance, Narration Quality, Editing & Pacing, Emotional Impact. Đây không phải tổng điểm toàn video.

[Gate reconciliation](review-verdict.json) chỉ ghi category Art Direction đủ evidence actual stills **4/5 trên 10%**; 90% chưa đánh giá đầy đủ toàn category. Giữ nguyên các subscores có ích trong raw report; không nâng chúng thành chứng minh continuity/camera/telling trong continuous playback. [Creative check](creative-check.json) chỉ kiểm schema/hash, không chấm nghệ thuật hoặc chứng minh independence.

G2 HOLD; G3 NOT_PROMOTED dù raw technical PASS; G4 PENDING. [Bước nghe/xem còn lại](review-request.md) dùng đúng delivery hash. Feedback hình r4 được tôn trọng nhưng không dùng làm acceptance r5 có tiếng/timing mới.
