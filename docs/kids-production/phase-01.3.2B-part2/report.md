# Kết quả pilot A7–A9 và các sửa chữa đã chuẩn bị

## Sản phẩm và phạm vi

Source capture: commit `7f616d6`; source sửa tiếng/visual candidate: commit `5c68817`; phim cục bộ `films/exp-av01-part2/`, workspace đóng băng ở `/Users/trankhanh/Movies/Papercraft/exp-av01-part2-20261203/workspace/`. Toàn bộ 22 file gốc của phim vẫn khớp workspace. Source C01/adaptation1.0.0, profile5–7 và Direction A/Clover C1 r5/R2 không đổi. Không sửa KAL, vendor hoặc shared runtime; không upload, push, trả phí hoặc promote library.

|Delivery|SHA-256|Kết quả|
|---|---|---|
|`pilot-a7-a9-r1.mp4`|`d2c41f945c8129ac9e097ded3dd34db6586d20f89d41ed5e98492696813c21be`|19s; người dùng báo tiếng đập khó chịu, nhịp chậm|
|`pilot-a7-a9-sound-r2.mp4`|`c47c6faa7bbaf1d9468c443cc8dabdc545592dda099209914f232e49c1d61f62`|19s; chỉ đổi tiếng, cùng 570 hình; chờ nghe lại|

Exact paths, byte sizes và artifact hashes ở [delivery manifest](delivery-manifest.json). Pilot kết thúc trước A10; picnic còn trên mai, nên chỉ là excerpt nội bộ, không phải kết phim phát hành.

## Điều đã kiểm và điều chưa kiểm

Hai bản MP4 đều qua giải mã toàn bộ, frame/PTS, H.264/AAC stereo48kHz, 570 frame/19s, master và decoded 912000 sample/kênh, không AAC tail, không subtitle stream. R1 correlation≈0.9988; sound-r2≈0.9984–0.9986. Toàn bộ decoded video hash trùng nhau: `2969846e839cb97d363df85673f1e33ac9f0a2c935659c59349cbd09d6e926d8`. Đây là bằng chứng hình không đổi khi thay tiếng, không là bằng chứng diễn xuất tốt.

Coordinator xem contact sheet 20 ảnh encoded, các ảnh full-resolution f359/f360/f402/f420/f569 và corrected preflight đã ghi; modality **FRAME_SEQUENCE_ONLY**. Reviewer CLI context mới `01a23b0d-aa09-7803-b874-44b4474e6e4b` xem contact sheet + năm ảnh, đọc source/raw diagnostics và tự chạy hash/ffprobe/full decode. Cả hai **0 giây FULL_AV**. Reviewer được truyền nội dung role `papercraft_reviewer`, không phải runtime invoke named-role; model thực không được CLI report. [Execution receipt](independent-review/execution.json) giữ identity và raw-log hash.

Người dùng đã báo quan sát thật trên r1; ghi nguyên văn trong [feedback](user-feedback-r1.json). Không biến phản hồi đó thành acceptance, hai adult-reader observations hay kiểm chứng đối tượng trẻ5–7. Independent review r1 không bao phủ âm thanh mới hoặc visual candidate.

## Findings và disposition

|ID|Kết quả|Disposition hiện tại|
|---|---|---|
|P2-PREFLIGHT-001|Clover che lá/miệng trong preflight đầu|Đã sửa staging trước capture; giữ cả evidence cũ và mới|
|AV01-P2-REV-01 / MAJOR|Foot trigger f402: chân rùa nằm trong thể tích giày|Xác nhận độc lập; candidate đặt sole lên vertex mặt trên giày, có arc nhấc/rút. **Chưa đóng trên delivery**|
|AV01-P2-REV-02 / MAJOR|Tay phải nhảy 1.037 đơn vị giữa f389–390|Candidate thu tay qua 0.8 source seconds. **Chưa đóng trên delivery**|
|P2-SOUND-001 / MAJOR|Người dùng nghe bước giống tiếng đập, khó chịu|Đã xuất sound-r2; chờ nghe, chưa đóng bằng metric|
|P2-PACING-001|Người dùng thấy tiết tấu hơi chậm|Candidate17s rút phần tìm rau/recognition; chưa render hoặc chấp nhận|
|AV01-R2-LEG-STRETCH|Tỷ lệ chân trước rùa quá dài|Người dùng đã cho hoãn; không sửa rig/tỷ lệ và không miễn lỗi xuyên giày|
|AV01-P2-E02|Bốn chân chưa được phân biệt rõ trong vài ảnh reveal|Chưa xác minh readability toàn đoạn; phải xem bản visual mới|

## Sửa tiếng và candidate hình

Shared finish dùng target narration -18 LUFS đã cộng **33.19dB** lên mix SFX thưa. Peak master r1≈-1.75dBFS. Sound-r2 không áp gain normalization; dùng lại Papercraft grass/paper synthesis, chọn 15/25 tiếng bước đúng contact timestamps, bỏ tiếng rùa gần trùng bước Clover, giữ leaf/bite/touch riêng. Peak≈-30.94dBFS. Giảm mức âm mạnh là chủ ý bản sửa yên hơn; metric không xác nhận dễ chịu hoặc âm lượng phù hợp trên thiết bị người dùng. Hình và nhịp vẫn nguyên19s.

Candidate `visual-r2/motion.mjs` giữ parent r1 bất biến và không có capture entrypoint. Timing đề xuất17s/510frame: A7=4s, A8=7.9s, A9=5.1s; không speed-up MP4. Cần tích hợp scene adapter riêng, actual-mesh preflight, sound retime và capture khi có allocation mới.

Analytic regression tái hiện r1: max hand step1.037, 617 mẫu biên chân nằm trong giày. Candidate: max hand step0.128, **0 mẫu penetration**; điểm sole trùng vertex mặt giày; không xoay chân một vòng khi contact; causal order và reverse seek đạt. Sampling polygon không chứng minh mọi giao cắt mesh hay cảm giác chuyển động. Trong giai đoạn sửa test, đã phân biệt surface contact với interior penetration và giới hạn kiểm góc xoay vào chính đoạn contact; gait cũ ngoài đoạn đó không được chứng nhận mới.

Các evidence records `engineering-evidence.json`, `sound-evidence.json`, `visual-candidate-evidence.json` đều qua executable validator tại lượt chốt. Nó chỉ kiểm hợp đồng bằng chứng. Receipt lỗi và scaffold import failure được giữ; không gọi import failure là behavioral RED. R1 có 176 Python tests, package check167 pinned files/74links, corrected Node7tests; lần Node dùng đường dẫn không tồn tại được giữ trong log. Không rerun suite cũ cho riêng source candidate để giả mesh/render mới đã đạt; không có shared helper thay đổi trong repair này.

## Tài nguyên, cap và dọn dẹp

[Calibration](calibration.json) ghi 1 primary capture, 0 revision captures, 1 sound-only remux, zero paid. Năm operation receipts tính bảo thủ **442.82s**; cộng60s allowance bảo thủ cho decode/extraction nhỏ ngoài ledger, tổng charge **502.82s/1200s**. Allowance không phải runtime đo được. Capture receipt monotonic41.09s khác UTC span323.39s; tính theo số lớn, không sửa receipt gốc. Agent clock bắt đầu bảo thủ08:10UTC, deadline09:40UTC; human active effort UNKNOWN.

Preflight đã tạo **24 ảnh từ 12 mốc**, do sửa staging rồi lấy lại cùng mốc. Đây là deviation so với cách hiểu literal trần12ảnh; không gọi 24 thành12, không tạo authorization hồi tố. Không thêm screenshot/render để chữa cách ghi cap.

Max observed media snapshot trước cleanup168320859bytes, dưới1GiB; không đo peak liên tục. Đã xóa 6 intermediates có proof đầy đủ, thu hồi **29899312bytes (~28.5MiB) dung lượng đĩa**, không đo RAM. Hai silent MP4 khớp hash toàn bộ decoded hình của delivery; bốn raw PCM khớp payload WAV. [Cleanup receipt](cleanup-receipt.json) ghi exact paths/hashes/bytes. Giữ raw H264 vì decoded hash khác, mix vì không trùng master, tất cả source/audio/evidence/delivery và cache opening cũ không đủ proof.

## Quyết định director

**G2 HOLD** do findings hình và feedback; **G3 full gate HOLD**, chỉ encoding/integrity đạt. Không chuyển sang full AV01 hoặc full asset production AV02/03 từ một pilot đang HOLD. Đây không phải chờ duyệt lại công việc thông thường: master Part2 đặt **1 primary capture, 0 automatic revision/retry capture**; allocation đã dùng hết. Cần quyết định thêm đúng một lượt visual revision17s và kiểm/quan sát bản mới. Đề xuất bounded allocation: ≤45 phút agent elapsed, ≤10 phút browser/render/post, 1GiB media tổng, 12 preflight images tổng, 1 capture, zero automatic retries/paid. Đề xuất này chưa cấp quyền thực thi.

Source fixes và sound delivery đã được làm trước quyết định đó. Toàn Phase01.3.2 vẫn **IN_PROGRESS / DEPENDENT_PRODUCTION_HOLD**; xem [continuation](../phase-01.3.2-status.md).
