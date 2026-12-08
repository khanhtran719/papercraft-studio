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

## Review pack giới hạn byte — 02.12.2

Dùng [helper review pack](../../../../scripts/review_pack.py) cho still PNG/JPEG đã có; không gọi scene/server lịch sử. Tái dùng FFmpeg/ffprobe local, không cài dependency hoặc sinh ảnh AI. [Spec N015](../../../../docs/phase-02.12.2/n015-spec-r1.json) là mẫu binding: state/hash, film/scope/revision, source/profile/classification/authority, layout/renderer và capture receipt exact. Các ref bổ sung từ state là context hiện tại, không chứng minh producer đã dùng chúng khi capture. Layout refs chỉ là entry point, không phải canonical layout đã duyệt.

```sh
python3 scripts/review_pack.py build . path/to/spec.json --output films/<slug>/media/review-pack-rN
python3 scripts/review_pack.py check . films/<slug>/media/review-pack-rN/index.json --sha256 <PINNED_INDEX_SHA256>
```

Output directory phải mới; index hash ở build receipt cần giữ ngoài index và truyền lại khi check. Không tự tính lại hash sau khi index đổi để hợp thức hóa pack. Check lại trước xem; stale spec/state/capture inputs/original/derivative đều chặn. Helper không ghi production-state, promote library, design acceptance hay G1–G4.

Sheet mặc định **1280×720**, tối đa bốn ảnh, hai cột theo thứ tự `original_ids`, scale fit và padding (không stretch); JPEG q4/4:4:4. Crop PNG có `rect=[x,y,width,height]` trên pixel gốc, origin top-left, và `size` output, kèm câu hỏi cụ thể. Không lấy crop làm bằng chứng cho phần ngoài crop. Index giữ camera/lighting từ receipt và frame hoặc `NOT_RECORDED`, original/derivative SHA-256, recipe, coverage/limits. Đây là provenance binding cơ học, không xác thực người capture hoặc độ trung thực thị giác.

Cap mỗi packet **≤2,000,000 encoded bytes**, inclusive. Đo `len(base64.b64encode(...))` thực, chỉ trả số; tách `file_bytes`, `encoded_bytes`, `margin_encoded_bytes`, `transport_bytes=NOT_MEASURED`. Không embedding/base64 vào state/report/stdout. Count **mọi occurrence** của media được chọn; original chỉ tham chiếu và chưa xem không tính là payload. Nếu packet đã xem media trước đó, đưa exact refs của từng lần vào `previous_media`, kể cả trùng file/pack revision. Không reset tổng bằng output revision mới. Helper đo toàn bộ selection trước publish và từ chối vượt cap; không biết các tool call bên ngoài hoặc tự đo HTTP transport. Caller phải giữ ledger của các lần thật sự nạp; xem lại một ảnh là occurrence mới.

So sánh original/sheet/crop với cùng câu hỏi chỉ khi toàn bộ selection và context budget cho phép. Thiếu phép xem thực, original quá lớn, hoặc chạm stop threshold → `NOT_VERIFIED` cho phần đó; ghi file/encoded bytes và giới hạn thật. Self-review không là independent review/human acceptance. Sheet có thể mất chi tiết; crop chỉ bổ sung vùng đã chọn, không thay xem toàn ảnh hoặc video tốc độ thật.

## Bàn giao và giới hạn

`final.mp4`, editable source, storyboard, timeline + camera timeline, subtitle, keyframes/contact sheet, technical evaluation, delivery manifest và trạng thái kiểm tra. Media ở đường dẫn cục bộ riêng; source archive có media hay không phải ghi rõ. Report nêu revision, format, duration/frame count, hash, commands và pass/fail/blocked/not-run, phạm vi tự review/độc lập, phần chưa nghe/xem.

Sau mỗi phase commit source/manifests nhỏ khi có Git. Không commit audio/video/cache lớn vào Git; media local theo thư mục người dùng cho phép; không suy luận Git ignore đã ngăn cloud sync. Phê duyệt chủ quan của người xem chỉ ghi khi người đó thực sự cho biết.

## Mẫu capture và dựng nối đã kiểm

[Workflow r3](reusable-production.md) dẫn tới source và feedback người dùng cho camera/dựng nối/animation. Khi tái sử dụng, giữ deterministic clock, range/receipt và phép kiểm nối frame; thay dữ liệu phim, không copy các số frame hay ngưỡng của mẫu. Mẫu silent có adapter finish cục bộ; dùng audio pipeline hiện hành cho phim có lời.

## Adapter chung hiện hành

Xem [runtime capture](../../../../runtime/README.md). `scripts/render_runtime_pilot.py` là migration adapter cho đúng hai pilot tham chiếu; `scripts/verify_runtime_pilots.py` kiểm source/timeline/PCM và decode mọi frame đối chiếu. Với phim mới, truyền contact validator và dependency inputs đúng scope. Không dùng receipt của migration làm nghiệm thu mới.

## Vận hành capture nhiều chương (WebCodecs / macOS)

Kinh nghiệm đã kiểm chứng qua 19 chương phim đầy đủ (`Ai giữ lịch hẹn` 12 chương + `Bốn phòng, một căn nhà` 7 chương):

1. **Điều kiện `--resume` đúng khi phiên bị ngắt giữa chừng:** Trong adapter nhiều chương, kiểm `(cap_dir / "input-manifest.json").exists() or (cap_dir / "manifest.json").exists()` (không chỉ kiểm `manifest.json` cuối cùng, vì file này chỉ ghi sau khi đủ 100% shot). Khi một shot treo/lỗi nửa chừng, xóa duy nhất file `.h264`/`.partial.mp4` rỗng của shot hỏng rồi chạy `--resume` để giữ toàn bộ tiền tố shot đã có receipt hợp lệ.
2. **Giữ phiên Chrome gọn theo từng chương:** Trên macOS VideoToolbox, chạy quá nhiều shot nối tiếp trong một tab có thể gặp `OperationError: Encoder initialization error` hoặc treo encoder. Chạy mỗi chương (~30–45 shot) trong một phiên browser mới; không chạy `capture` và `finish` đồng thời nếu dùng chung `active-timeline.json`.
3. **Đồng bộ `active-timeline.json` & dọn file tạm theo chương:** Luôn ghi lại `active-timeline.json` từ `timeline.json` của đúng chương trước khi gọi `finish(...)` để tránh lỗi stale input. Sau khi chương đạt `verify_media: PASS`, chạy `--cleanup` dọn `.h264`, `voice-48k/`, `stems/` và segment lẻ để giữ dung lượng đĩa gọn, đồng thời **luôn giữ cache WAV gốc (`media/voice/`)** đã tổng hợp để tái dựng mà không gọi lại TTS.
4. **Soát contact sheet từng chương trước `concat-full`:** Trước khi nối bản phim đầy đủ, trích contact sheet các khung trọng điểm mỗi chương (tiêu đề mở chương, nhãn tên nhân vật, đạo cụ chữ/sổ/lịch, đoạn hồi ức đen trắng, cảnh đi bộ/chuyển động) để phát hiện và sửa sớm lỗi che khuất hoặc lệch bố cục; sau khi bản `final/*.mp4` hoàn tất và kiểm định xong mới dọn các `pilot.mp4` từng chương trùng lặp.
