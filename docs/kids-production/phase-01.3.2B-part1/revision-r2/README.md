# AV01 Part 1 — revision R2 và cleanup

Đã sửa và xuất hai clip r2 theo phản hồi nhảy lùi/chồng hình. **Technical delivery PASS; creative acceptance PENDING.** Bản cũ/source r1 được giữ nguyên. Không full AV01/Part 2.

- [MT1 — bước có chân trụ](/Users/trankhanh/Movies/Papercraft/exp-av01-part1-r2-20261203/delivery/MT1-r2-grounded-walk.mp4)
- [MT2 — cắn lá và nhận ra](/Users/trankhanh/Movies/Papercraft/exp-av01-part1-r2-20261203/delivery/MT2-r2-clear-bite-reveal.mp4)

Cả hai 8.000s, 960×540, 30fps, 240 frames, H.264 + AAC stereo48kHz; không narration/subtitles. SHA và input/post manifests ở [delivery-manifest.json](delivery-manifest.json). Source commit `9a55259d4ad26b53e76ffc5563c05753a8816ec1`; dossier commit trong [completion receipt](/Users/trankhanh/Movies/Papercraft/exp-av01-part1-r2-20261203/delivery/completion-receipt.json) sau commit.

## Sửa chuyển động và dàn cảnh

Clover bước tới bằng các cửa sổ swing luân phiên, luôn giữ ít nhất một chân trụ. Cúi tại chỗ khi recognition; không còn đoạn root lùi 1,25 units của bản cũ. Bố cục tách Clover khỏi picnic/head, tay theo plate ở phía trên và lá–miệng phía dưới. Lá sáng màu, nghiêng/trượt qua rim, rùa bắt stem dưới mép khăn rồi lá treo xuống. Một identity, contact trước chuyển owner. Camera master đứng yên ở cả hai trial. Foreleg có đoạn nối tới foot, chạm mép giày trước gaze-down.

Reproduction R1: 107 frames không chân Clover trụ, 137 frames có root velocity ngược hướng thân. R2: 0 và 0 trong 480 frames. Actual mesh cũng kiểm ít nhất một chân Clover trụ; MT2 root displacement=0, planted-sole displacement tối đa ~5,6e-16. Đây là invariant kỹ thuật, không phải điểm natural motion.

Self-review encoded contact sheets MT1/MT2 và full-resolution MT2 f60/f102/f165 cho thấy separation tốt hơn, lá/miệng hiện rõ dưới khăn. Foreleg lúc chạm giày vẫn kéo dài stylized và overlap tại contact; cảm giác trọng lượng/nhịp diễn cần xem tốc độ thật. **FRAME_SEQUENCE_ONLY**, chưa nghe/xem FULL_AV, không có independent R2 reviewer hay human acceptance. R1 reviewer không được dùng làm evidence R2. Chi tiết ở [review-notes.md](review-notes.md).

## Kiểm tra

- 480 authored states; reverse/random deterministic; leg reach <1 unit; single leaf và order PASS.
- Frozen mesh 480 frames + reverse480/random60, pixel repeat và 6 adverse mutations/trial PASS.
- Budget/file lock: 4 tests PASS, chỉ r2, một capture/trial; duplicate/unresolved/r1/r3/full bị từ chối.
- Regression: 176 Python +7 Node tests PASS; package167 pinned files/74 local links PASS. Shared runtime không sửa; không rerender Narrative cũ.
- Hai MP4 full decode PASS, exact frames/PTS/endpoints, PCM/AAC384000 samples/channel, zero tail, correlation>0,9988; không subtitles.
- Executable evidence validator PASS cho scope mới. Scope/receipts ở [engineering-evidence.json](engineering-evidence.json).

## Dọn dung lượng

Đã xóa **4.94 GB** (4.60 GiB), 1170 file. Trong đó 1.134 PNG render cũ chiếm4,91GB; video thay thế đã full-decode, so sánh ba frame và kiểm hash không đổi. Giữ source/audio/MP4/report và frame đầu/giữa/cuối. Dọn thêm preflight R2 đã supersede; giữ frozen preflight-final và encoded review hiện tại.

Giữ bộ opening ~7,2GiB vì không xác minh được video thay thế khớp, cùng toàn bộ final phim cũ/Git/venv/browser/source lịch sử. Không có capture/encoder tồn đọng của task khi kết thúc; không kill app người dùng. Chi tiết [cleanup receipt](cleanup-receipt.json). Số liệu này là dung lượng đĩa; không phải RAM tiết kiệm.

## Resource và bàn giao

Hai revision launches đều thành công, không retry/r3. Clock gốc06:40–08:10UTC giữ nguyên; khoảng79.5/90 phút tại chốt hồ sơ, trong đó revision khoảng19.5 phút theo mốc bảo thủ07:40. Rendering/preflight/finish/reserve cộng cả r1 khoảng12.70/30 phút. Media r2 còn114.7MiB, dưới2GiB; không paid provider/assets. Human effort/token bill không đo được. Snapshot ở [calibration.json](calibration.json).

Dừng để người dùng xem hai MP4 r2. Full AV01 vẫn NO-GO cho đến khi nghiệm thu diễn xuất/AV và các yêu cầu ngoài excerpt; không tự mở production hoặc vòng sửa tiếp.
