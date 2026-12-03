# FLAGSHIP-015 — checkpoint background-r3 (2026-12-04)

Đã dựng đủ vách, trần và mái cho **khối nhà đang có trong source**, theo phản hồi giữ cầu thang nhưng bỏ cách trình bày cắt lớp. Bàn giao 4 ảnh runtime 1920×1080 ở `media/background-r3/pass02/`. **Chờ người dùng chốt bối cảnh; dừng sản xuất tại đây.** Production state giữ nguyên Stage B, revision 3, pilot-only / sequence:n015-threshold; G2/G3/G4 NOT_RUN. Đây không phải pilot/full-film acceptance.

## Bố cục và source

- Giữ cầu thang chữ U bên trái, bếp phía dưới, Phòng 02 tầng trên. Giữ hướng vế thang và các chiếu nghỉ; thêm vách bao buồng thang, mặt trước nhà, các đoạn bị hở, trần và mái gấp xanh. Cửa/cửa sổ có ô mở thật, khung và bậu. Cửa nhà nằm ở phía sàn trống của bếp.
- Cửa Phòng 02 tiếp tục gắn trong mảng tường; số phòng ngay trên cửa, lịch treo 04/2024 đúng sequence. Không thêm ngày cụ thể.
- `pilot/assets.js` được cả `pilot/scene.js` và `pilot-r2/scene.js` import; kiến trúc chung nằm trong `pilot/architecture.mjs`.
- `background-preview/index.html` → `scene.js` → `pilot/scene.js` ở mode environment. Preview ghép phòng với bếp theo `roomAssemblyOffset=[5.7,5.61,1.2]` (bếp tại `[24,0,0]`), đứng thời gian 0 và không chạy performance/audio. Không có tường bị ẩn ở bốn góc này; camera nội thất nằm trong nhà. Fill/exposure preview nội thất được nâng để đọc được vách kín, chưa chốt ánh sáng production.
- Production scenes vẫn giữ origins cũ để không tự thay motion/blocking. Sau khi người dùng chốt background phải kiểm lại bố trí/camera từng shot trước khi dùng cho phim. Bao kín khối nhà hiện có **không đồng nghĩa đã dựng đủ nội thất/mặt bằng cả bốn phòng**.

Không sửa bàn/ghế, diễn xuất, animation/timeline, narration, `pilot-r2/`, quality evidence cũ hay `exp-av*`. R2 đã commit ở `1292b77`; metadata bàn giao R2 được lưu tại `history/background-r2/`, giữ nguyên các tham chiếu evidence tương đối gốc để đối chiếu lịch sử, không dùng làm evidence hiện tại. Media R2 và pass01 R3 giữ nguyên.

## Ảnh đã xem và nhận xét

Đã mở xem đủ `overview.png`, `door.png`, `stairs.png`, `kitchen.png` trong **background-r3/pass02**. Hash ảnh và toàn bộ runtime inputs ở `capture-receipt.json`; nhận xét từng góc ở `review.json`.

- Tổng thể: vách hai tầng và mái tạo khối kín; cửa/cửa sổ thuộc rõ kiến trúc, phong cách giấy/kem/xanh được giữ.
- Cửa: toàn bộ biển PHÒNG 02, khung cửa và lịch 04/2024 đọc rõ, có tường và trần bao quanh.
- Thang–hành lang: vế trên nối chiếu nghỉ và hành lang đến cửa; vách mới không chắn lối lên trong góc đã xem. Cửa hiển thị mở 90°, chưa kiểm sweep hay actor di chuyển.
- Bếp: từ ngưỡng vào thấy trần/vách kín và cửa nhà phía sàn trống. Khe trần/vách và khe cuối hành lang phát hiện ở pass01 đã sửa trước pass02. Không đánh giá hay sửa va chạm bàn/ghế.

Đo từ runtime: cửa thông thủy 1.645 units, khoảng đến chân thang 1.755; chiếu nghỉ trên dài danh nghĩa 1.63, bậc rộng 1.5/cao .24, so với nhân vật cao 3.55/thân rộng .84. Đây là kiểm tỷ lệ hình; không phải kiểm công trình thực tế hoặc chứng minh mọi chuyển động đều không va chạm. Không thấy giao cắt kiến trúc cản lối trong các góc đã xem.

## Kiểm tra thực chạy cho R3

- PASS capture: bốn PNG runtime thật, 1920×1080, hash khác nhau, không browser/HTTP errors. Chrome 158.0.8127.89 qua Node Playwright đã cài; dùng server capture ghim trong vendor, không cài dependency.
- PASS receipt: hash inputs còn khớp, zero cutaway; 14 tia kiểm vị trí vách/trần chọn trước đều trúng kiến trúc dự kiến. Kiểm số phòng/lịch gắn tường, khoảng cửa/đầu thang và nối sàn đạt. Tia kiểm là lấy mẫu, không khẳng định kín tuyệt đối mọi điểm.
- PASS negative: attempt trùng `pass02` và `../escape` bị từ chối; hash toàn bộ file trong output giữ nguyên.
- PASS project: `python3 -m unittest discover -s tests -v` — 186 tests; `python3 scripts/check_package.py` — 167 pinned files, 77 local links. Log/hash ở `project-checks.json`.
- PASS Node syntax cho architecture/capture/preview scene; Python compile cho hai adapter/check scripts; `git diff --check`.
- PASS evidence validator: capture, receipt và negative có receipt thực thi trong `verification.json`; validator contract không phải phê duyệt hình hay G2.
- Python adapter được giữ để tương thích và kiểm compile; capture thực chạy dùng `capture.mjs` vì Python mặc định không có Playwright.
- NOT_RUN: animation/contact/diễn xuất/bàn-ghế, narration/audio, pilot có tiếng, full-film, G2/G3/G4, independent review. Nhận xét hình là **coordinator self-review**.

Tái chụp từ repo root bằng attempt mới (không ghi đè):

```sh
node films/bon-phong-mot-can-nha/background-preview/capture.mjs pass03 /Users/trankhanh/MyFolder/Tools/auto-videos/node_modules/playwright/index.mjs
```

## Quyết định tiếp theo

Người dùng xem và chốt hình khối đủ vách/mái cùng quan hệ cầu thang–hành lang–Phòng 02–bếp. Không còn quyết định thiếu nào chặn bộ preview này. Bố trí chi tiết các phòng còn lại, hoàn thiện ngoại cảnh và kiểm shot/blocking thuộc công việc sau khi có chỉ đạo tiếp. Không tự chạy tiếp phase sản xuất.

## Review lại theo phản hồi người dùng — 2026-12-04

Kết luận mỹ thuật/bố cục trước đây được thay bằng **HOLD_BACKGROUND_DESIGN**; xem `review-r3-critique/creative-review.md`, `review-findings.json` và `review-verdict.json`. Có 6 MAJOR, 2 MINOR; không thay source, media hoặc production-state. Các check kỹ thuật R3 vẫn là bằng chứng chạy được, không phải bối cảnh đã đạt. Đã kiểm freshness và đo runtime tĩnh cửa mở/service/lan can; chưa kiểm chuyển động. Chờ quyết định hướng sửa, không chạy tiếp sản xuất.
