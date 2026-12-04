Đã review độc lập candidate; có **2 finding P2** cần xử lý.

1. **P2 — Mất snapshot input kỳ vọng khi task bị chặn** — `work/runtime/validation/state_io.py:415`.
   Projection luôn bỏ `reservation.inputs`. Khi task có input profile v1 còn registry đã ở v2, state vẫn validate PASS nhưng handoff trả `RECONCILE_TASK`, `task=null`. Root refs chỉ chứa v2; hash kỳ vọng v1 biến mất khỏi cả `handoff` và `reconcile_plan`, trong khi `inspect_state` vẫn giữ nó. Director không còn đủ dữ liệu đối chiếu snapshot cũ/mới trong packet. Chỉ bỏ input khi có bản tương đương ở nơi khác; giữ snapshot kỳ vọng cho task bị chặn và tiếp tục từ chối packet liên quan quá lớn.

2. **P2 — Projection crash trên lỗi validation đã được bắt** — `work/runtime/validation/state_io.py:392`.
   Với finding OPEN/blocking thiếu `affected`, `inspect_state` trả `BLOCKED: finding missing affected` cùng các blocker. Projection mới đọc trực tiếp `f['affected']`, khiến cả hai API ném `KeyError` thay vì trả chẩn đoán. Cần xử lý refs của state chưa hợp lệ một cách phòng thủ, giữ lỗi validation/blockers và không tạo task thực thi.

Đã kiểm tra SHA-256 của cả ba file, đều khớp scope trước và sau review. **43 test tập trung pass**: `test_handoff_projection`, `test_studio_packets`, `test_output_reservations`. Hai probe độc lập tái hiện các finding và xác nhận inspection/projection không thay đổi state fixture. Xem `review_checks.py` và `review-checks.json` để chạy lại và kiểm tra bằng chứng.

Test inventory lớn dùng filesystem fixture cô lập tại revision 1, không phụ thuộc production revision 11. Probe stale input dựng persisted state được validator chấp nhận; không chứng minh đường chuyển trạng thái đó qua `commit_state`.

Không sửa implementation, không chạy full suite/packaging, render hay proof CLI revision 11 thật; không đọc lịch sử reviewer trước. Không xác minh lại evidence của coordinator hoặc giới hạn WAV được nêu. Kết quả này không phải phê duyệt merge/release.
