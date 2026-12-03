# FLAGSHIP-015 — checkpoint background-r2

Phạm vi hoàn tất: bố cục kiến trúc và 4 ảnh tĩnh 1920×1080 từ Papercraft/Three.js/Chrome thật. **Chờ người dùng chốt bối cảnh.** State vẫn Stage B, revision 3, pilot-only / sequence:n015-threshold; G2/G3/G4 chưa chạy. Không sửa production-state hay xem đây là pilot acceptance.

## Phương án và source

Cầu thang chữ U bên trái: từ cửa bếp → vế dưới đi sang trái → chiếu nghỉ quay lại → vế trên → hành lang lõm trước Phòng 02. Bếp phía dưới và phòng phía trên phù hợp visual bible và đoạn tiếng nói vọng lên trong tháng 4/2024. Đầu thang không đâm vào tường bên phòng; chân thang có khoảng đến ngưỡng bếp rộng hơn. Tường, khuôn cửa, đà trên và bảng số phòng cùng một cấu trúc; lịch 04/2024 treo trên mảng tường cạnh cửa, không tự thêm ngày cụ thể.

- `pilot/assets.js` là asset chung, được cả `pilot/scene.js` và `pilot-r2/scene.js` import. Nó gọi `pilot/architecture.mjs` cho kiến trúc mới.
- `background-preview/index.html` → `scene.js` → `pilot/scene.js` ở mode environment. Preview lắp hai set theo `roomAssemblyOffset=[5.7,5.61,1.2]` tương đối với set bếp; đồng hồ đứng tại 0, không chạy performance/audio.
- Tường trước/phải được ẩn có chủ ý theo cutaway, giữ chân tường để đọc ranh giới. Đây là bản cắt lớp kiểm bối cảnh. Production scenes vẫn giữ origins cũ để không tự sửa animation; cần kiểm shot/blocking sau khi người dùng chốt.
- Giữ nguyên bàn/ghế, diễn xuất, motion/timeline, narration, pilot-r2 và quality evidence cũ. Các media pilot cũ không phải bằng chứng cho asset mới.

Đã kế thừa bản nháp background có sẵn trong working tree, không nhận toàn bộ nó là phần mới làm. Bản trước chỉnh được bảo toàn ở `media/background-r2/input-snapshot/`. Phần sửa thêm lần này: nối sàn không chồng, lắp tầng trên tránh tường chắn đầu thang, chân tường cutaway, sàn/chống đỡ, lan can mép hành lang, thu tường bên đúng biên sàn, nới khoảng đến cửa bếp và bốn camera review. Không sửa `exp-av*`.

## Ảnh đã xem và kết quả

Bộ bàn giao: `media/background-r2/pass03/` — `overview.png`, `door.png`, `stairs.png`, `kitchen.png`. Đã mở xem cả 4 ảnh cuối; hash/input closure ở `capture-receipt.json`, nhận xét từng góc ở `review.json`. `background-r1/pass01` và `background-r2/pass01` và `pass02` là lịch sử, không phải bộ bàn giao.

Tự kiểm: cửa có tường/khung/đà; số phòng ngay trên cửa; lịch đọc rõ 04/2024; đường từ hai vế thang qua chiếu nghỉ ra hành lang liên tục trong các góc đã xem. Không thấy giao cắt kiến trúc cản lối ở những góc này. Đo runtime: cửa thông thủy 1.645 units; khoảng từ bậc dưới đến mảng tường bếp 1.755; landing trên dài danh nghĩa 1.63; nhân vật hiện có cao 3.55, thân rộng .84. Đây là kiểm tỷ lệ hình, không chứng nhận công trình thật. Cửa tĩnh được xem đóng và mở 90°, chưa kiểm actor/sweep liên tục.

## Kiểm tra thực chạy

- PASS: capture bốn PNG mới, không page/HTTP errors; 1920×1080, bốn hash khác nhau, hash inputs còn khớp.
- PASS: kiểm vị trí biển/lịch với tường, khoảng cửa, đầu thang–tường, cùng cao độ và nối sàn; xem `check-preview.py` và `verification.json`.
- PASS: attempt trùng và `../escape` bị từ chối; hash toàn bộ ảnh cũ giữ nguyên.
- PASS: Node syntax checks; Python compile cho adapter cũ; `git diff --check`.
- Bộ test project và package: xem `project-checks.json` (log bộ helper project; layout được kiểm riêng bằng pass03).
- Evidence validator: `~/.agents/skills/expert-orchestration/scripts/verify-evidence.py check .../background-preview/verification.json` PASS; chỉ xác minh receipt/check contract, không phê duyệt hình hay G2.
- NOT_RUN: animation/diễn xuất/bàn-ghế, audio, pilot có tiếng, full film, G2/G3/G4, independent review. Review này là **self-review**.

Python mặc định không có Playwright. Đã dùng Node Playwright có sẵn, không cài dependency/dịch vụ. `capture.py` cũ được giữ với tên view/revision cập nhật, chỉ compile; đường capture thực chạy là `capture.mjs`, dùng server ghim của vendor và Chrome đã cài. Lần setup validator đầu thiếu `cwd` nên chưa tạo process/receipt/capture; đã đối chiếu không có pass02 trước khi sửa schema và chạy.

Tái chụp từ repo root, chọn tên attempt mới:

```sh
node films/bon-phong-mot-can-nha/background-preview/capture.mjs pass04 /Users/trankhanh/MyFolder/Tools/auto-videos/node_modules/playwright/index.mjs
```

## Điểm chờ quyết định

Người dùng chốt hoặc yêu cầu sửa phương án cầu thang chữ U bên trái, Phòng 02 tầng trên và bếp phía dưới. Không còn quyết định không gian nào chặn bộ preview hiện tại. Bố trí các phòng còn lại/cổng/hiên chưa nằm trong phần này. Dừng tại đây; chưa dựng tiếp phim.
