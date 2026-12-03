# Capture, ghép phim và nghiệm thu

## Chọn đường capture có sẵn

Đọc skill upstream và `references/motion.md` phần 11, `formats.md` phần 7, `sound.md` và script `scripts/capture.py` dưới `vendor/papercraft/skills/papercraft/`. Trước render trên runtime mới, chạy demo gốc phù hợp và test card. Kiểm tra phụ thuộc hiện có trước cài đặt: browser/Chrome, Playwright cho đường upstream, Python/numpy/Pillow, FFmpeg/ffprobe, Node và font hỗ trợ tiếng Việt.

Với phim ngắn, dùng `capture.py` trực tiếp. Ví dụ cú pháp upstream (chỉ chạy sau khi scene và phụ thuộc đã chuẩn bị):

```sh
python3 vendor/papercraft/skills/papercraft/scripts/capture.py films/phim-moi/scene shot:time=12.5
python3 vendor/papercraft/skills/papercraft/scripts/capture.py films/phim-moi/scene pilot:timeline=30,30 --size 1920x1080 --audio --verify-frames 4
```

Xác nhận `--help` và scene entrypoint trước dùng; số giây/FPS/size phải theo brief. Template upstream dùng Three.js CDN; đường offline đã chạy trong ví dụ dùng local `vendor/three` và import map. Kiểm tra và sửa URL của scene mới cho đúng vị trí, không giả định đường CDN dùng được khi offline. Bản thư viện ghim nằm tại `examples/cho-trong-tren-chuyen/source/vendor/three/`.

Với phim dài, tái dùng nguyên lý bounded encoder trong `examples/cho-trong-tren-chuyen/source/tools/feature_server.py`, adapter `cut2/server.py` và `capture.js`. Đây là code lịch sử, KHÔNG chạy thẳng: có cache/FFmpeg/font path cố định, giới hạn job/still riêng và thư mục tạo lúc import. Đọc README ví dụ; tạo adapter nhỏ trong phim mới với paths/IDs/counts lấy từ metadata. Bind localhost, giới hạn frame/body và encoder concurrency. Không biến adapter thành engine mới.

## Freeze và recovery

Capture tại frame nguyên, timestamp `frame / fps`; mọi chuyển động deterministic. `restart(); step(t)` chỉ đúng nếu cùng seed, fixed step, input và asset revision; stateful simulation phải replay từ reset/checkpoint hợp lệ khi seek. Capture không chạy theo real-time loop.

Hash toàn bộ đầu vào có thể đổi hình/tiếng: script/cue map, timeline, scene/rig/geometry, materials/textures, font, renderer/capture code, library versions, render settings và audio stems. Ghi revision, range `[startFrame,endFrame)`, FPS, dimensions, seed, job ID, bytes, hash output và frame count trong receipt. File `.partial` không phải output hoàn chỉnh; chỉ publish sau kiểm tra.

Khi tiếp tục: đối chiếu receipt/input hashes với metadata hiện tại. Đổi input làm invalid các đoạn phụ thuộc. Nếu chưa có dependency map đáng tin, invalid cả batch; không dựa riêng mtime hoặc sự tồn tại của MP4. Sau timeout, kiểm tra job active/process/output trước retry. Không xóa cache hoặc mở job trùng chỉ vì công cụ chưa trả lời. Benchmark xác định concurrency; không cố định “càng nhiều càng nhanh”.

## Ghép chính xác theo frame

Video segment `N` frames ở FPS `F` có duration biên tập `N/F`. Với concat demuxer, khai báo `duration` theo số này cho từng đoạn; không dùng container duration, vốn có thể ngắn hơn một phần frame. Kiểm tra PTS toàn phim trên lưới FPS và frame ngay sau mỗi nối. Đừng sửa drift bằng co giãn audio ngầm.

Bản tham chiếu đã dùng FFmpeg 9.0.2 với `-video_track_timescale 15360 -movie_timescale 3000` cho 30 FPS. `3000` thay cho thử nghiệm `1000`: endpoint phân số biểu diễn được và không làm hụt mẫu AAC, đồng thời tránh vấn đề overflow chương dài đã gặp. Đây là cấu hình đã thử cho 30 FPS, không tự áp cho 29.97/24/60 hay phiên bản khác. Khi đổi FPS/runtime, chọn timescale biểu diễn đúng frame và kiểm tra bằng probe/decode. Không chỉnh bản phim cũ chỉ để đồng nhất cờ.

Audio có thể cần padding/trimming tới endpoint; tính số mẫu từ rational frame time với quy tắc làm tròn đã ghi. Kiểm tra sau mux: AAC decoded đủ nội dung cuối, các chapter có audio đúng, không cắt đuôi vì `-shortest` hoặc container rounding. Dùng `.partial.mp4` rồi rename sau khi checks qua; giữ final trước đó đến lúc bản mới hợp lệ.

## Ma trận nghiệm thu phim

| Nhóm | Kiểm tra và oracle |
| --- | --- |
| Nội dung | Nối cue về nguồn; mọi đoạn được đọc hoặc minh họa có căn cứ, edit được phép; expected counts từ phim mới |
| Timeline | Coverage `[0,totalFrames)`, không gap/overlap shot ngoài chủ ý, cue timing hữu hạn; frame arithmetic độc lập |
| State/animation | Seek/replay, prop owner/contact, cut continuity, pose/hành động chạy tốc độ thật |
| Hình ảnh | Một still encoded mỗi shot, đầu/cuối/cut, contact sheet, crop quan trọng; so với paper spec và pilot |
| Bối cảnh và góc máy | Kiểm lại các góc xéo/mép set và đường camera trong video đã encode theo [bố trí nền cảnh](../../../../studio/workflows/creative-practice.md); ghi shot/frame có vùng trống ngoài chủ đích, độ sâu thiếu hoặc NPC/đạo cụ nền che hành động chính; không chỉ xem góc chính đẹp |
| Audio | Pause/silence, stems length, peak/loudness, AAC/PCM alignment/correlation, tail samples, nghe phạm vi được ghi |
| Media | ffprobe dimensions/FPS/codecs/frame count/duration; mọi video PTS, full FFmpeg decode `-xerror`; metadata chương/subtitle đối chiếu nguồn |
| Delivery | Required files, manifest hash/bytes, archive CRC và local links; source đủ tái dựng với phụ thuộc/media được khai báo |

Không dùng kết quả từ segment A thay cho segment B, receipt cũ thay cho source mới, hay số lượng 291 shots/516 cues của ví dụ làm chỉ tiêu chung. Reuse tests từ ví dụ sau khi thay các oracle đặc thù bằng dữ liệu kịch bản mới. Logic pass không thay review hình/tiếng.

## Bàn giao và giới hạn

`final.mp4`, editable source, storyboard, timeline + camera timeline, subtitle, keyframes/contact sheet, technical evaluation, delivery manifest và trạng thái kiểm tra. Media ở đường dẫn cục bộ riêng; source archive có media hay không phải ghi rõ. Report nêu revision, format, duration/frame count, hash, commands và pass/fail/blocked/not-run, phạm vi tự review/độc lập, phần chưa nghe/xem.

Sau mỗi phase commit source/manifests nhỏ khi có Git. Không commit audio/video/cache lớn vào Git; media local theo thư mục người dùng cho phép; không suy luận Git ignore đã ngăn cloud sync. Phê duyệt chủ quan của người xem chỉ ghi khi người đó thực sự cho biết.

## Mẫu capture và dựng nối đã kiểm

[Workflow r3](reusable-production.md) dẫn tới source và feedback người dùng cho camera/dựng nối/animation. Khi tái sử dụng, giữ deterministic clock, range/receipt và phép kiểm nối frame; thay dữ liệu phim, không copy các số frame hay ngưỡng của mẫu. Mẫu silent có adapter finish cục bộ; dùng audio pipeline hiện hành cho phim có lời.

## Adapter chung hiện hành

Xem [runtime capture](../../../../runtime/README.md). `scripts/render_runtime_pilot.py` là migration adapter cho đúng hai pilot tham chiếu; `scripts/verify_runtime_pilots.py` kiểm source/timeline/PCM và decode mọi frame đối chiếu. Với phim mới, truyền contact validator và dependency inputs đúng scope. Không dùng receipt của migration làm nghiệm thu mới.
