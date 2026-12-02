# Khuyến nghị sau pilot — chưa triển khai Phase 02

**Chưa đủ bằng chứng để tuyên bố workflow V2 đã được chứng minh về chất lượng điện ảnh.** Pilot chứng minh việc nối source, measured voice, continuous world state và capture hiện hữu thành một MP4; mood/biểu cảm endpoint đã được recheck trên ảnh, còn thiếu independent real-time review và narration listening. Không dùng encode speed để suy thời gian sản xuất toàn phim.

Chỉ xem xét promote sau khi một pilot tiếp theo chứng minh nhu cầu lặp lại:

1. **Frame/cue/source binding và delivery receipts:** hữu ích thực tế, đã bắt stale scope, đảo cue và sai delivery. Ưu tiên tái dùng contract nhỏ; tránh xây scheduler.
2. **World evaluator + camera theo frame tuyệt đối:** giữ actor/prop qua cuts và seek; interface nhỏ có thể dùng lại. Không promote timing 28.3/35.7s hoặc địa lý cửa hàng thành runtime chung.
3. **Layered character rig và contact diagnostics:** tận dụng PaperKit; cần cải thiện performance/readability qua review thật trước khi đóng API. Pose intention không thay rendered hand/contact checks.
4. **Measured narration cache và mix receipts:** cần cache identity theo text/voice/settings/version; pilot hiện tái dùng WAV theo filename. R3 đã gắn stem hashes trước mix; còn cần cache identity và freeze font hoặc khai portability trước khi nhân rộng.
5. **Capture adapter frame interval và encoded QA:** giữ upstream harness/capture, đóng gói tối thiểu nếu nhiều phim thật dùng; cần xử lý recovery theo manifest. Không viết renderer mới.

Không promote assets cửa hàng/nhân vật vào `library/` lúc này, theo yêu cầu lưu trong repo và tính reuse sau. Không thêm agent/skill, registry platform, generic animation graph, cloud render hoặc service TTS. Có ba fresh CLI reviews, hai lượt có end-to-end process wall-time; orchestration overhead riêng chưa tách được. Không có dữ liệu cho quyết định “nhiều agents sẽ nhanh hơn”.

Điều kiện cho quyết định Phase 02: reviewer độc lập xem/nghe đúng delivery, findings creative được xử lý trong phạm vi user cho phép, có đo thời gian authoring từng công đoạn và ít nhất một use case khác xác nhận phần nào lặp. Đây là recommendations, không tự động khởi động Phase 02.
