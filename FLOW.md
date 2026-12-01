# Flow: từ kịch bản đến phim Papercraft

Mục tiêu là một phim kể trọn câu chuyện, có giọng kể dễ nghe và hình ảnh giúp người xem nhập vai. Thứ tự tối ưu: khóa nội dung → dựng tài sản dùng chung và thử giọng → chốt nhịp kể → dựng diễn xuất/camera → capture từng đoạn → ghép và nghiệm thu. Tốc độ render không bù được một giọng đọc hoặc storyboard sai.

```mermaid
flowchart LR
  A[01 Kịch bản và audit] --> B[02 Tài sản và thử giọng]
  B --> C[03 Storyboard và timeline]
  C --> D[04 Diễn xuất và pilot]
  D --> E[05 Capture và review]
  E --> F[06 Mix, MP4 và bàn giao]
  D -->|Cần sửa nhịp| C
  E -->|Lỗi một đoạn| D
```

## 01 — Tiếp nhận và audit

Đọc toàn bộ kịch bản; lưu bản gốc, hash, mục tiêu người nghe, sự kiện bắt buộc, tên riêng, số liệu, chương và các đoạn cần minh họa. Phân biệt lời kể, đối thoại, chỉ dẫn hình ảnh và ghi chú tác giả. Nếu nội dung xung đột thời lượng, báo phép tính và lựa chọn; chưa tự cắt. Một yêu cầu chỉ lập plan dừng ở plan.

Audit tài sản, source và job đang có trước khi dựng mới. Đọc skill Papercraft đầy đủ, references dựng 3D/film/capture liên quan; xác nhận phiên bản, browser, Node/Python, FFmpeg/ffprobe, font tiếng Việt, quyền ghi và dung lượng. Khi dùng runtime mới, chạy demo gốc phù hợp và một capture ngắn; bằng chứng cũ chỉ tái dùng khi phiên bản và điều kiện còn phù hợp. Không cài công cụ hoặc gọi mạng để vượt quyền hiện có.

**Đầu ra:** source nguyên vẹn, brief, plan theo phase, bản đồ chương/đoạn, danh mục tài sản tái dùng và giả định. **Kiểm tra:** source hash, khả năng đọc/font, phụ thuộc và demo nếu đổi môi trường. **Commit:** `film(<slug>): lock source and production brief`.

## 02 — Thư viện nhân vật, bối cảnh và thử giọng

Thiết kế palette, chất giấy, ánh sáng và một test card. Xây nhân vật/bối cảnh/đạo cụ bằng registry có ID ổn định, đúng tỷ lệ; thử các tư thế tiếp xúc quan trọng. Dùng chung geometry/material/rig; mỗi instance có state riêng. Bộ dáng và đạo cụ bám câu chuyện, không lấy nguyên xưởng may cho đề tài khác.

Song song về công việc, thử 30–60 giây lời thật từ đoạn đại diện: câu ngắn, câu dài, dấu phẩy, hết câu, số và tên riêng. Có thể dùng giọng thu có sẵn hoặc dịch vụ được người dùng cho phép; kiểm tra cache trước khi tạo lại. Ghi các vấn đề phát âm và ngắt nghỉ. Chưa render toàn phim trong bước này.

**Đầu ra:** registries, asset board/pose sheet, scene test, voice sample và quyết định nhịp. **Kiểm tra:** silhouettes, bóng tiếp xúc, tay/đạo cụ, font; nghe sample và đo khoảng nghỉ. **Commit:** `film(<slug>): establish shared assets and narration sample`.

## 03 — Storyboard và timeline dựa trên lời kể

Chia nội dung thành cues và action beats có ID bền vững; giữ ánh xạ về đoạn gốc. Ước lượng shot sớm để hình/tiếng hỗ trợ nhau; sau khi chốt giọng mẫu, hoàn thành narration và dùng thời gian đo được để khóa timeline. Tính duration từ frames/FPS và nhịp nói đã thử, không áp số phút của ví dụ.

Mỗi shot nêu mục đích kể chuyện, hành động thấy được, bố cục, camera, cue, đạo cụ và state đầu/cuối. Xen wide, medium, close-up, insert, reaction hoặc góc nhìn nhân vật theo nội dung. Cảnh tĩnh có chủ đích được phép; tránh chuỗi zoom vào cùng một bố cục thay cho diễn xuất. Chuyển chương nằm trong nhịp kể, không chèn màn tiêu đề dài mặc định.

**Đầu ra:** cue map, storyboard, camera timeline, continuity ledger và dự toán render dựa trên benchmark. **Kiểm tra:** đầy đủ lời, frame coverage không hở/chồng, timing hữu hạn, camera cuts khai báo, prop ownership hợp lý. **Commit:** `film(<slug>): author narration and continuous shot timeline`.

## 04 — Diễn xuất và pilot có âm thanh

Làm các hành động chính trước: nhìn, với tay, nhận/đưa vật, làm việc, kiểm tra, phản ứng; sau đó mới thêm secondary motion. Dùng thời gian hành động tuyệt đối qua các lần cắt. Tay tiếp xúc đạo cụ đúng lúc, vật chuyển owner một lần, nhân vật có anticipation/action/settle. Không thay mọi việc bằng vòng lặp idle.

Render pilot 30–60 giây ở kích thước giao phim, chứa lời thật, ít nhất một hành động quan trọng và một chuyển cảnh/chương đại diện. Đánh giá hình và tiếng cùng nhau. Nếu truyện rất ngắn, pilot có thể là toàn phim. Sửa lỗi có tác động lớn rồi đóng băng input revision cho capture.

**Đầu ra:** animation source, pilot MP4, pose sequences, review và input manifest. **Kiểm tra:** seek/restart deterministic, cut continuity, penetration/reach, nhịp kể và nội dung nhìn thấy ở tốc độ thực. **Commit:** `film(<slug>): animate and validate representative pilot`.

## 05 — Capture phân đoạn và review

Benchmark trên máy đang render; dự báo thời gian/dung lượng bằng dữ liệu đo được. Capture qua pipeline sẵn có, chia theo shot/chapter phù hợp và ghi receipt từng đoạn. Giới hạn concurrency theo bộ nhớ/GPU, không mở thêm encoder khi job cũ chưa rõ trạng thái. Khi gián đoạn, kiểm tra process, job ID, input hash, frame count và output trước khi retry.

Xuất contact sheet và một frame đại diện cho mọi shot; xem thêm đầu/cuối đoạn, poses của hành động khó và chỗ cắt. Lỗi source làm vô hiệu bằng chứng/render phụ thuộc; cache đoạn không ảnh hưởng được giữ nếu manifest chứng minh được.

**Đầu ra:** segment MP4/receipts, keyframes, contact sheets và danh sách lỗi đã sửa/còn lại. **Kiểm tra:** số frame, checksum, màu/blur/bóng/che khuất, state qua cut, lỗi browser. **Commit:** `film(<slug>): capture and review complete shot coverage` (source và manifest nhỏ; không commit media nặng).

## 06 — Âm thanh, ghép phim và bàn giao

Mix voice/music/ambience thành stems riêng; lời kể là trọng tâm. Ghép video trên đồng hồ frame, không tin container duration làm chuẩn dựng. Kiểm tra AAC và frame cuối, metadata chương, phụ đề và toàn bộ decode. Lấy still từ MP4 đã encode để so với preview; nghe các đoạn đại diện và mọi chỗ đã sửa nhịp. Nói rõ nếu chưa có lượt nghe/xem toàn phim của người.

**Đầu ra:** `final.mp4`, source, storyboard, timeline/camera timeline, subtitle, keyframes, contact sheet, technical evaluation và delivery manifest SHA-256. **Kiểm tra:** theo [capture và QA](.agents/skills/script-to-papercraft-film/references/capture-and-qa.md), counts lấy từ kịch bản/timeline của phim đang làm. **Commit:** `film(<slug>): package verified delivery and technical report`.

## Cách kết thúc mỗi phase

Ghi ngắn: đã làm gì, kiểm tra nào pass/fail/blocked/not-run, preview ở đâu, điều gì còn chưa biết, bước phụ thuộc tiếp theo. Commit riêng sau kiểm tra khi đang trong Git repository; không commit lỗi đang biết như thể phase đã qua. Review nội bộ là công việc sản xuất, không tự động là bước xin duyệt. Tiếp tục trong phạm vi đã giao; chỉ dừng khi người dùng yêu cầu mốc duyệt hoặc thiếu dữ kiện/quyền thực sự cần thiết.
