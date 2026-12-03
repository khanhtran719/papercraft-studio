# Rig và chuyển động — phạm vi đã kiểm

Source implementation được đóng băng ở commit `62d9240`; dùng Direction A / Clover C1 r5 như ứng viên thí nghiệm. Giữ source/adaptation/profile, historical film và shared runtime nguyên trạng. Chỉ hai range [900,1140) và [1200,1440) được capture. Absolute clock đi xuyên cut f1290; không tăng tốc toàn bộ A8/A9 để nhét vào tám giây.

|Năng lực|Bằng chứng hiện tại|Giới hạn|
|---|---|---|
|Clover root, body/head, gaze, reach|480 authored states và 480 actual mesh states; reverse/random; arms dùng shared layered rig|Chưa quan sát timing ở tốc độ thật|
|Clover crouch/legs|Hai bone 0.5-unit mỗi chân; max reach 0.82124; max joint gap <5e-16; feet giữ quan hệ mặt đất|Không là universal leg rig; chưa xác minh appeal/weight|
|Face/knowledge|Horizontal gaze tách gazeY; head/gaze/crouch sau foot trigger f1302, smile chuyển sau 46.7s|Knowledge label không chứng minh khán giả đọc được; ear-fold A10 chưa thử|
|Tortoise crawl|Bốn swing windows lệch pha; stance world position và yaw giữ cố định; ít nhất ba chân trụ trong 480 frame|Chưa xác minh tự nhiên/nhịp; body height và shell tilt cố định; không có weight-shift chuyên biệt|
|Neck/mouth|Authored head extension; folded neck bridge; mở jaw trước bite; mouth contact anchor|Staging bite trên khăn còn lệch adaptation; independent eye/neck controls chưa được chứng minh|
|Props|Registry identity và shell-relative actual matrices ổn định; không thấy reset tại cut trong kiểm tra|Support-plane math không chứng minh mọi footprint trên mai chịu lực hợp lý|
|Leaf|Một loose-leaf; bunch còn trong basket; trước f1260 thuộc basket, sau đó mouth; actual contact trước transfer|Visible bite clarity còn phải sửa/đánh giá; không suy từ error gần zero|
|Cloth|Folded panels gắn cùng shell; giữ shape trong hai excerpt|Cloth removal A10 deferred; occlusion/contact không được kết luận chỉ từ anchors|

Targeted corrections: chân Clover nối hip/knee/ankle bằng hình học hai đoạn; gait rùa có stance thật và không xoay sole trong stance; trì hoãn gaze-down đúng trigger; jaw mở trước bite; daisy nhỏ/thẳng hơn để bớt che; camera insert có ranh giới shot t40; hướng nhìn nhận ra quay về rùa. Không tạo Art R6 hoặc engine mới.

Các kỹ thuật đã chứng minh bằng state/mesh/encoded frames: absolute deterministic seeking, world-space planting, staggered crawl, articulated crouch, explicit one-identity transfer, shell-relative prop support, motivated two-shot excerpt. Natural timing/weight, visual comedy, sensory comfort và child comprehension chưa được xác minh.

Tolerance: contact 0.035, support 0.04 world units; khe khớp 0.005; sole displacement 0.015 mỗi frame khi gần đất. Đây là ngưỡng sàng lọc theo scale model và framing draft, không phải chứng nhận tiếp xúc bằng thị giác. Sai số đo thực tế nhỏ hơn ngưỡng nhiều; false negatives về occlusion vẫn có thể xảy ra. Các mutation duplicate leaf, hở chân, body unsupported, early knowledge, prop jump và trượt sole đều bị oracle từ chối trên từng trial.
