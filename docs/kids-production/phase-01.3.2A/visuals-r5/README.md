# Clover và rùa — art refinement 05

Ngày 03/12/2026. Tiếp tục feedback “Oke hơn rồi đấy. Tiếp theo đi” trên r3 bằng refinement nhân vật và đạo cụ trong Phase 01.3.2A. Baseline trước lượt này: `059f07b5ab9f3dfca6d85984b564952ec75996b7`. Owner và reviewer thực tế: coordinator cùng context; **self-review**, không independent review.

## Bản để xem

- [A — Playful Paper Storybook](attempt-03/A-scene.png)
- [B — Miniature Toy Theatre](attempt-03/B-scene.png)
- [C1 — bốn tư thế/biểu cảm](attempt-03/A-poses.png)
- [C2 — bốn tư thế/biểu cảm](attempt-03/B-poses.png)
- [Rùa có và không phủ khăn](attempt-03/A-tortoise.png)

Clover có thân/tay/chân bằng giấy nhiều lớp với cạnh gập, yếm và túi may, quai/cúc, giày; mắt có tròng/con ngươi/điểm sáng, lông mày bất đối xứng, miệng và tay thay đổi theo bốn tư thế. Rùa có bốn chân riêng với dấu ngón, cổ/đầu/mắt/miệng, mai ghép panel có dáng vòm, khăn vàng chia nếp. Giữ môi trường nhiều lớp và picnic props từ r3 để đánh giá phần nhân vật trên cùng bối cảnh.

R4 đã được xem đủ năm ảnh: tư thế cuối còn lộ mắt vì tai rơi cạnh má, mai còn đỉnh phẳng rộng. R5 gập tai vào trong qua đường mắt và thu nhỏ đỉnh mai, tăng độ vòm dưới mặt khăn. Giữ nguyên toàn bộ [r4](../visuals-r4/README.md) để đối chiếu.

## Kết quả quan sát và kiểm tra

Đã trực tiếp mở xem cả năm PNG delivery ở 1600×900. Trong cả C1/C2, ba tư thế đầu phân biệt bằng miệng/lông mày/tay; tư thế thứ tư có tai che cả mắt. Mai không phủ khăn thể hiện độ vòm rõ hơn r4. Scene A/B giữ đầu rùa, mặt Clover và picnic props trong khung, môi trường tạo nhiều lớp sâu; các foreground plants không che mặt. Bảng hai rùa chỉ so sánh thiết kế, không thêm nhân vật vào truyện. Khoảng thoáng trên pose/form boards dành để đọc silhouette.

- Capture delivery: **PASS**, exit 0, năm ảnh ở `attempt-03/`, tổng thời gian ghi theo từng case 40.001 giây; đây không phải tổng thời gian task hoặc benchmark production.
- Mỗi frame: không page errors; vertices hữu hạn; inventory đúng 4 chân/rùa, 8 ở bảng so sánh. Inventory không chứng minh mọi chân cùng nhìn thấy hoặc tiếp xúc đất đúng qua chuyển động.
- Chrome `158.0.8127.89`, Three `187`; có cảnh báo hiệu năng Canvas2D readback được giữ trong receipt. Không sửa vendor để bỏ cảnh báo.
- Node syntax, Python source compilation, package check và SHA-256 readback: PASS. Không sửa shared runtime/helper; không chạy lại full behavioral suite cho art-only changes.

[Receipt delivery](attempt-03/capture-receipt.json) gắn đúng ba source inputs với năm PNG. [Revision manifest](revision-manifest.json) gắn mọi file r4/r5 trừ chính manifest; không thay manifest hoặc review readiness lịch sử.

## Lượt capture lỗi và phục hồi

Attempt 01 lưu được hai scene PNG rồi timeout chờ A-poses ready trong 30 giây. [Inventory sau lượt lỗi](attempt-01-inventory.json) chỉ là post-run inventory, không giả per-frame receipt; [log gốc](capture-failed.log) được giữ. Attempt 02 dùng browser riêng từng case nhưng timeout ở case đầu; [receipt FAILED](attempt-02/capture-receipt.json) và [log](attempt-02/capture-failed.log) được giữ.

Hai lần diagnostic riêng tải được cùng source A-poses và A-scene; không có page error, chỉ cảnh báo Canvas2D. Nguyên nhân timeout chưa được xác định. Attempt 03 dùng timer polling 100ms thay vì mặc định animation frame, giới hạn chờ readiness 60 giây, browser riêng từng case và lưu receipt sau từng ảnh. Lượt này hoàn tất cả năm case; không suy thành pipeline đã ổn định qua nhiều lần chạy. Tất cả PNG/source/receipts của các lượt trước còn nguyên. Các lệnh diagnostic ban đầu có lỗi cú pháp trong script tạm, đã sửa trước khi có diagnostic browser; không tính chúng thành capture thành công.

## Phạm vi và giới hạn

Đây là **static art candidates**, không production rigs hoặc motion trials. Chưa kiểm walk/turn/crouch, hand–basket contact, planted feet, bite, prop support khi di chuyển, cloth removal, unload hay thứ tự audience/Clover knowledge trong A1–A10. Scene là bố cục trưng bày art, không storyboard đã duyệt. Khăn còn là các panel giấy cứng; độ mềm khi bỏ khăn cần trial riêng. C1/C2 vẫn gợi một sinh vật tai dài, không xác lập Clover là rabbit/human hoặc chọn official species.

Frozen source/adaptation, target 5–7, nonverbal và safety constraints giữ nguyên. Human art acceptance **PENDING** cho r5; lời khen r3 không tự thành phê duyệt r5. Không audience validation, asset promotion hoặc Phase 01.3.2B authorization. Quyết định tiếp theo của người dùng là hướng art/design; technical microtrials vẫn thuộc scope riêng chưa chạy.

## Reproduction / provenance

Tạo hình bằng code tại `scene.js`, dùng lại pinned Papercraft/Three và shared paper/camera helpers. Không AI image/video, asset bên ngoài, audio, dependency mới, dịch vụ trả phí, upload hoặc thay engine. Dùng interpreter có sẵn `/Users/trankhanh/Movies/Papercraft/work/venv/bin/python` và Chrome hiện có. Chỉ loopback HTTP server do script sở hữu; không chạy server ví dụ lịch sử. Tất cả ảnh là frame 0, không timeline animation.

`capture_verified.py` là script của delivery và từ chối chạy nếu output directory đã tồn tại. Muốn capture revision tiếp theo phải chọn directory mới và đổi output/source URL tương ứng; không overwrite bằng chứng này. Khi chụp lại, giữ log lỗi và kiểm outcome trước retry. Capture thử ban đầu `capture_stills.py` và retry `capture_retry.py` được lưu làm provenance, không dùng thay delivery receipt.
