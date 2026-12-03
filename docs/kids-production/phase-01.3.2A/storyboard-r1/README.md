# AV01 — storyboard tĩnh r1

Ngày 03/12/2026. **DRAFT: đề xuất bố cục và key poses cho A1–A10.** Tiếp tục yêu cầu “Tiếp theo đi” sau art r5, dùng A/C1 làm working candidate. Chưa chốt art direction hoặc species của Clover; chưa bắt đầu Phase 01.3.2B. Parent art commit: `5d06df9e36714d6395b4d1e02f61766863063c86`.

## Xem storyboard

- [Trang 1 — Thiết lập và thử dời ghế](sheets/sheet-01.png)
- [Trang 2 — Càng thử, càng rối](sheets/sheet-02.png)
- [Trang 3 — Đuổi đồ ăn và phát hiện](sheets/sheet-03.png)
- [Trang 4 — Hiểu nhầm được sửa lại](sheets/sheet-04.png)
- [Trình xem bốn trang](review.html), bấm ảnh để mở PNG gốc 1600×900.

16 panels bao phủ 10 beats, gom thành 8 nhóm coverage đề xuất; không đồng nghĩa 16 shots hoặc 8 cuts đã duyệt. Khoảng 56 giây kế thừa giả thuyết timing của adaptation, chưa có timeline đo được. [Shot plan](shot-plan.md) ghi lý do camera, trục, thứ tự thông tin và các lần chuyển đạo cụ; [storyboard.json](storyboard.json) giữ beat/source mapping và trạng thái tác giả đặt.

Chữ và mũi tên là chú thích sản xuất. Phim vẫn nonverbal, audience brief 5–7, dừng ở P14; không thêm kết P15–P17. Caption “Ý định” mô tả hành động cần có khi dựng, không xác nhận ảnh đã thể hiện trọn hành động đó.

## Kết quả tự xem và giới hạn

Coordinator đã xem trực tiếp bốn trang delivery, cả bốn ảnh sửa B02/B03/B04/B06 ở kích thước gốc và các ảnh then chốt B01/B07/B08/B10/B11/B12/B16. Đây là **self-review cùng context**, không independent review; review readiness trước đây không bao phủ bản này.

Các sửa đã thấy trên ảnh: B01 để lộ đầu rùa ngoài giỏ; B02 để lộ hai cốc; B03/B04 ghế nâng sát bàn tay hơn; B06 thấy giỏ phía sau; B07 tay khoanh; B12 hạ thân nhưng giữ giày trên mặt đất; B13 tai phủ mắt; B14 bỏ giỏ khỏi mai; B15 giữ khăn khi các props đã xuống; B16 khăn nằm riêng với đồ picnic. B10 có lá tại miệng rùa và phần rau còn trong giỏ. Không dùng inventory hoặc mũi tên làm bằng chứng contact.

Các điểm còn mở trước khi duyệt diễn xuất:

|Phần|Giới hạn quan sát và việc cần kiểm tiếp|
|---|---|
|A1–A5 / B01–B06|Head cue đọc được, nhưng hướng mũi/mắt tới rau, nheo mắt A4, ngoái đầu và tay giữ giỏ sau lưng chưa được giải quyết đầy đủ. B02 là bố cục trước tiếp xúc, cốc chưa chạm bụng. Ghế gần tay không chứng minh grip hoặc đường đi.|
|A7–A8 / B08–B10|B08 chưa có lá ở miệng; chưa xác nhận head reach đúng. B09 là một vị trí quay, không chứng minh thứ tự cốc → sandwich → hoa. B10 là tư thế sau cú cắn, thiếu lá nghiêng/bắt mép trong diễn biến.|
|A9 / B11–B12|B11 chưa xác nhận hai chân tiếp xúc đúng. B12 giữ giày trong hình nhưng crouch vẫn là hạ nhóm mesh, chưa rig; tay che một phần vùng miệng/lá và không đọc đồng thời rõ cả bốn chân. Gaze recognition cần chỉnh.|
|A10 / B14–B16|Đây là các endpoint. Cần thể hiện giỏ → cốc → đĩa/sandwich → bình/hoa → khăn qua tay, tránh đồ tự biến mất. Khăn hiện là panel giấy cứng; chưa thử tháo khăn.|

Các điểm này ngăn việc gọi storyboard là performance đã duyệt hoặc dùng làm bằng chứng G1/G2. Chúng không được che bằng narration, âm thanh hoặc chú thích trong phim. Chưa tạo audio, animatic, motion trial, production rig hoặc audience validation.

## Nguồn ảnh và kiểm tra

[Selected delivery](selected-delivery.json) chọn B02/B03/B04/B06 từ `corrections/`, 12 panels còn lại từ `frames/`. Mỗi ảnh gắn SHA-256, receipt và **snapshot source đúng lượt chụp**. Source hiện tại ở root tương ứng lượt corrections; không ghi nhận 12 ảnh cũ là render từ source mới. `check-01/` và bốn ảnh bị thay thế trong `frames/` vẫn được giữ nguyên.

- `check-01/`: 4 ảnh thử; findings và source snapshot được giữ tại [README](check-01/README.md).
- `frames/`: lượt đầu đủ 16 ảnh, exit 0.
- `corrections/`: 4 ảnh sửa, exit 0.
- `sheets/`: 4 trang 1920×1558, exit 0; receipt ghi đúng 4 PNG đầu vào mỗi trang, không page errors.

Lượt đầu khởi chạy script ghép trang gặp lỗi cú pháp Python trước khi tạo output/browser; sửa cú pháp rồi lượt capture đầu tiên hoàn tất. Không ghi nhận lần parse lỗi là một lượt render.

[Verification](verification.json) ghi kết quả kiểm mới cho revision này: hash frozen C01 và 11 package artifacts so với manifest và Git blobs; toàn bộ ảnh/receipt/source snapshots; IDs/coverage/tổng estimate; embedded viewer data và local asset links; syntax JavaScript/Python; package check. Chrome `158.0.8127.89`, Three `187`; 24 panel captures có vertices hữu hạn và inventory 4 chân. Cảnh báo Canvas2D readback trong receipts là cảnh báo hiệu năng, không page exception. Inventory không xác nhận chân cùng nhìn thấy hoặc tiếp đất đúng.

Không sửa shared runtime/helper, không chạy lại full behavioral suites hoặc coi kết quả tests readiness cũ là bằng chứng mới. [Revision manifest](revision-manifest.json) bind các file trong thư mục này trừ chính manifest; không phải approval receipt.

## Tái tạo và bước kế tiếp

Tái dùng Papercraft/Three, paper/camera helpers có sẵn; không engine/dependency/dịch vụ trả phí mới, không AI video hoặc upload. Các script chỉ dùng HTTP loopback do mình sở hữu, không launch server ví dụ lịch sử. Chạy từ repository root với interpreter hiện có:

```sh
/Users/trankhanh/Movies/Papercraft/work/venv/bin/python docs/kids-production/phase-01.3.2A/storyboard-r1/capture_boards.py --out new-panel-attempt
/Users/trankhanh/Movies/Papercraft/work/venv/bin/python docs/kids-production/phase-01.3.2A/storyboard-r1/capture_review.py --out new-sheet-attempt
```

Tên output phải mới; scripts từ chối overwrite. `capture_boards.py` chụp source hiện tại; `capture_review.py` ghép đúng PNG trong selection, không tự chọn ảnh capture mới. Muốn tái tạo revision lịch sử, phục hồi snapshot về đúng vị trí scene trong một checkout tách biệt, giữ shared inputs tại parent commit; snapshot không phải project chạy độc lập ở thư mục con.

Bước quyết định tiếp theo là chọn hướng art/design và xác nhận phạm vi/cap thử chuyển động trong [brief Phase 01.3.2B](../phase-01.3.2B-execution-brief.md). Hai microtrials tối đa 8 giây/trial vẫn là đề xuất chưa chạy. Bản này chỉ hoàn thành đề xuất storyboard tĩnh, không tự cấp art acceptance, production approval hoặc đổi verdict readiness.
