# Bàn giao bản đầy đủ r1 — Người viết phần tiếp theo

Ngày chốt: 03/12/2026, Asia/Saigon. Phạm vi: sáu chương FLAGSHIP-014, giữ nguyên nguồn, giọng và tốc độ đã chọn. Coordinator hoàn tất trực tiếp; không có execution reviewer độc lập.

## Thành phẩm

Thư mục: `films/nguoi-viet-phan-tiep-theo/media/full-r1/delivery-r1/`.

- `Nguoi-viet-phan-tiep-theo-full-r1.mp4`: 1920×1080, 30 fps, 29.122 frame, 970,733333 giây (16:10.733), 913.338.065 byte; H.264 + AAC 48 kHz stereo + phụ đề mov_text.
- `Nguoi-viet-phan-tiep-theo-full-r1.srt`: 272 cue tiếng Việt.
- `source-package-r1.zip`: 92 source files và `SOURCE-PACKAGE.json`; snapshot trước khi ghi G3, không kèm voice/capture media cache. Media cache và dependencies đã khai báo trong gói.
- Source, storyboard, camera/timeline/source-map, 135 keyframes, 35 contact sheets, technical/encoded review, loudness, README và manifest.

Video SHA-256: `75eeea8ea36ba14eeda159bb27ef09f914158794d7a041fde23df67fa4b4b997`.

## Kiểm tra khi chốt

| Kiểm tra | Kết quả | Phạm vi bằng chứng |
|---|---|---|
| Delivery manifest readback | PASS | Hash SHA-256/bytes của đủ 184 file khớp; không thiếu/thừa file ngoài manifest |
| Source archive | PASS | CRC mọi member; hash 92 source files khớp source-package manifest |
| ffprobe bản bàn giao | PASS | Đúng dimensions/FPS/frame count/duration và ba stream video/audio/subtitle |
| Studio state transition | PASS | Revision 2/stage D, 43 artifacts; đối chiếu snapshot trước G3, không stale task |
| Executable evidence validator | PASS | `evidence-r1.json`, `evidence-timestamp-r1.json`, `evidence-full-review-r1.json`; current scope/receipts hợp lệ |
| Full decode, PTS, AAC/PCM, subtitle, decoded frame order | PASS từ lần kiểm đã lưu | Đúng video hash hiện hành; không chạy lại hoặc ghi kết quả cũ thành một lần decode mới |

Lệnh state: `python3 scripts/studio.py check films/nguoi-viet-phan-tiep-theo --previous films/nguoi-viet-phan-tiep-theo/full-film/production-state-before-g3-r1.json`.

Ba evidence records được kiểm bằng `python3 /Users/trankhanh/.agents/skills/expert-orchestration/scripts/verify-evidence.py check <record>`. Validator chứng minh contract bằng chứng và freshness, không tự chứng minh chất lượng nghệ thuật hoặc quyền phát hành.

Source/capture/master/delivery giữ nguyên byte. Bản ghép lỗi và receipt failed lịch sử còn nguyên. Không có process render/review/FFmpeg hoạt động ở lần kiểm resume. Không phát sinh render, TTS, dependency, upload hoặc push trong lượt chốt này.

## Giới hạn và trạng thái

G1/G2/G3 PASS đúng scope trong production-state; G4 PENDING. Người dùng đã xem/nghe bốn preview ở 1× và cho phép dựng tiếp; chưa dùng phản hồi đó để nghiệm thu full-film. Self-review trước đó đã xem đủ 135 shot midpoints và 60 boundary frames; không claim coordinator đã nghe/xem toàn bộ phim ở 1×.

Hai finding MINOR vẫn DISCLOSED, chưa sửa: heading chương 5 che tóc/trán ở góc cận; tay Minh đi gần vai người bên cạnh trong time-budget. Xem `full-review-r1.md` và locators trong production-state. Không có blocker mới trong phạm vi ảnh đã review.

Bản phim đầy đủ sẵn sàng xem. Việc còn lại của G4 là independent review và người dùng nghiệm thu đúng delivery hash; không còn công đoạn capture/mix/encode/package thiếu cho bản r1 này.
