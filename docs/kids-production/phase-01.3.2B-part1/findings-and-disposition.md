# Findings và disposition

Hai primary launches đã hoàn tất; không có revision launch. Bản encode/source được giữ nguyên để receipts còn kiểm được. Các sửa staging tiếp theo cần một revision riêng sau khi người dùng xem hai video hiện tại; review này không cấp quyền render thêm.

|ID|Mức|Kết luận có bằng chứng|Disposition|
|---|---|---|---|
|F01|MAJOR|MT2 f45/60/75: lá–miệng lẫn với đầu rùa/rau/tay Clover; numeric contact không thay silhouette|OPEN — tách vùng contact nếu revision được duyệt|
|F02|MODERATE|MT2 f30–60: eyeline trước trigger mơ hồ; chưa đủ để nói Clover đã nhận ra sớm|OPEN — xem tốc độ thật rồi làm rõ plate gaze → gaze-down|
|F03|MAJOR|MT2 f59–61: bite ở phía trên khăn, khác mô tả catch beneath cloth của frozen A8|OPEN — sửa staging trong film, không sửa source/adaptation|
|F04|MAJOR|MT2 f102: foot-touch nằm trong silhouette chân/giày Clover, khó đọc trigger từ frame tiếp xúc|OPEN — sửa vị trí/coverage của gentle touch sau real-speed review|
|E01|MAJOR gap|Cả hai chưa được xem/nghe tốc độ thật bởi coordinator/reviewer|OPEN — người dùng/full-AV reviewer xem đúng MP4; không cần launch mới để đóng gap|

Chi tiết locator, observed issue, creative/technical impact, giả thuyết nguyên nhân, confidence và responsible domains nằm trong [findings.json](findings.json). Không quy vấn đề implementation thành lỗi source story hoặc nhu cầu rewrite shared runtime. Không có bằng chứng animal distress/pain trong các frame đã quan sát; chưa có full-speed safety acceptance hoặc child testing.

Reconciliation: reviewer độc lập báo F01/F02/E01 và giữ HOLD. Coordinator đồng ý, bổ sung F03/F04 từ exact encoded critical frames và đối chiếu source/projection. Reviewer không được cho trước những finding/desired verdict này. Không nâng PASS từ contact error gần zero.

Raw independent report ghi runtime independence NOT_VERIFIED vì lúc viết reviewer chưa có receipt đối chiếu. Coordinator sau đó lưu actual invocation/`thread.started`/`turn.completed`, prompt hash, report hash và exact targets trong [independent-review-execution.json](independent-review-execution.json): một phiên CLI ephemeral mới, context riêng, sandbox read-only, remit `papercraft_reviewer` truyền tường minh. Đây là independent agent context có execution evidence; không phải human review hoặc named-role runtime invocation. Giữ nguyên raw report, không sửa lời reviewer để tạo đồng thuận giả.

Pre-capture failures và corrections được lưu riêng ở `development-findings.json`: camera boundary, mutation target, input drift, fixture endpoint expectation, staging schema và một premature finish bị file lock từ chối. Không lỗi nào bị bỏ khỏi lịch sử. Không có failed primary creative launch.
