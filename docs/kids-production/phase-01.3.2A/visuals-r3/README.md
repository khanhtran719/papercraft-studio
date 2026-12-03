# Visual refinement sau feedback — 03/12/2026

Feedback người dùng: đồ họa còn basic, màu sáng phù hợp nhưng cảnh trống trải. Đây là revision **art study tĩnh**, không chọn official direction/species, không thực hiện Phase2B hoặc motion trial.

## Bản để review

- [A / Playful Paper Storybook](A-scene.png)
- [B / Miniature Toy Theatre](B-scene.png)

Giữ bảng màu nhân vật/picnic chính. Bổ sung printed ground thực sự nhận bóng (bản đầu chỉ có background và một path card), lối đi uốn quanh vùng picnic, cây nhiều lớp ở hậu cảnh, cụm hoa/cỏ/đá ở trung cảnh và foreground ôm mép khung. Tăng chi tiết giỏ đan, cốc có lòng/quai rỗng, quai/vòi jug, đường may/ô vải khăn. Thu gọn tiêu đề và đưa camera gần hơn để mặt/giỏ/picnic đọc rõ.

Iteration `../visuals-r2/` bổ sung density/shadows nhưng tán cây còn lặp motifs tròn và xanh chiếm ưu thế; giữ lại output/receipt lịch sử. R3 đổi motifs lá, làm sáng ground/key light, refine props và framing. Không overwrite ảnh/hash cũ. Original2A delivery tại commit `b7d37d960b7aa0fa7f897a7057dff0908c2540bf` giữ nguyên; manifest/review cũ không bao phủ revision mới này.

## Kiểm tra và giới hạn

Coordinator self-review đã mở xem đủ A/B của r2 và r3 ở1600×900. R3 làm giảm khoảng trống nền, ground/contact shadows rõ hơn; mặt, basket, cups và tortoise head còn nhìn thấy. Capture receipt ghi zero page errors, finite vertices,4feet trong scene inventory, exact source/output hashes. `node --check` scene và `python3 scripts/check_package.py` PASS; không sửa shared runtime/helper nên không chạy lại full behavioral suite cho art-only change.

Đây vẫn là geometry/pose study: chưa kiểm motion/contact, không claim approved storyboard hoặc audience suitability. C1 vẫn gợi thỏ, C2 vẫn cần rõ tai; rùa/khăn còn hình khối đơn giản, hand-to-basket contact và reveal staging chưa được xác nhận. Phần ground phía trước được để mở cho hành động; background cây/hoa là set-dressing candidate, không thay canon. Human art acceptance vẫn PENDING. Không independent review mới; không lấy review2A cũ làm bằng chứng cho ảnh mới.

## Reproduction / provenance

Cùng pinned Papercraft/Three và shared paper/camera helpers. Artwork mới tạo bằng code tại `scene.js`; không generated bitmap, third-party image/audio, dependency mới hoặc paid service. Capture bằng interpreter `/Users/trankhanh/Movies/Papercraft/work/venv/bin/python`, Chrome đã có. `capture_stills.py` từ chối overwrite PNG; muốn revision mới phải tạo folder/URL mới. Cả hai renders là frozen frame0, không clock animation.

[Capture receipt](capture-receipt.json) gắn các source/output hashes; [revision manifest](revision-manifest.json) gắn toàn file của hai iteration, trừ chính manifest. Thực hiện source/PNG hash readback trước commit.
