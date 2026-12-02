# r-open — experimental production pilot r5

Pilot Phase 01.8 của **Cửa hàng ở bên kia đường**, FLAGSHIP-010, source u004–u007. Năm shots dùng chung character registry, environment, props và một action clock.

- [pilot.mp4](media/pilot.mp4): **47,4 giây, 1.422 frames, 1920×1080, 30 FPS**, H.264/AAC 48 kHz stereo, phụ đề Việt.
- [Storyboard](storyboard.md), [camera timeline](camera-timeline.json), [measured narration](timeline.json), [subtitle](subtitle.srt), [pose sequence](pose-sequence.json).
- [Visual test](previews/visual-test.jpg), [characters](previews/character-sheet.jpg), [environment](previews/environment.jpg), [turn sheet r4](previews/r4/character-turn-sheet.jpg).
- [Encoded contact sheet](contact-sheet.jpg), [trao túi](handoff-poses.jpg), [cut boundaries](cut-boundaries.jpg), [keyframes](keyframes/).
- [Báo cáo hiện hành](../../../docs/phase-01.8/README.md), [technical QA](technical-qa.json), [delivery verification](delivery-check.json).

Giữ art/facing r4 theo phản hồi người dùng. R5 dùng Google Vietnamese trial TTS, đúng nguồn của bản **Chỗ trống trên chuyền**, không dùng Linh/macOS hoặc FPT Lê Minh. Giữ nguyên 17 câu; tempo và punctuation pauses theo reference cut2 được người dùng chọn, đo PCM rồi mới khóa frames, không ép về thời lượng r3 hoặc 63 giây. Nhạc piano/ambience/SFX thuộc cửa hàng, không mang âm máy may sang bối cảnh mới. [Voice provenance](voice-provenance.json).

## Tái dựng

Chạy từ root repo với dependencies hiện có: Node, Chrome/Playwright, FFmpeg/ffprobe và Python có numpy/Pillow. Python đã dùng ở `/Users/trankhanh/Movies/Papercraft/work/venv/bin/python`; đây là môi trường chạy, không nơi lưu media.

```sh
/Users/trankhanh/Movies/Papercraft/work/venv/bin/python films/validation-retail/pilot/prepare.py --voice
node films/validation-retail/pilot/sound.mjs
node --test films/validation-retail/pilot/motion.test.mjs films/validation-retail/pilot/orientation.test.mjs films/validation-retail/pilot/retiming.test.mjs
/Users/trankhanh/Movies/Papercraft/work/venv/bin/python films/validation-retail/pilot/render.py
/Users/trankhanh/Movies/Papercraft/work/venv/bin/python films/validation-retail/pilot/finish.py
python3 films/validation-retail/pilot/verify_delivery.py
```

`prepare.py --voice` chỉ dùng cache đúng text/provider/settings/version và output hash. Thiếu cache sẽ dừng; thêm `--synthesize` chỉ trong quyền truy cập dịch vụ đã có. Không tự fallback Linh. Reference trial endpoint không có cam kết SLA/giọng ổn định hay xác nhận license thương mại. Không đóng gói voice engine.

`animation-clock.json` lưu clock authoring r4; `timeline.animation_clock` là ánh xạ đơn điệu theo cue starts và cuts, áp chung cho motion và sound. Camera cut không reset thế giới. Regression cũ kiểm clock authoring; `retiming.test.mjs` kiểm toàn bộ clock delivery mới. `orientation_preview.py` là diagnostic lịch sử r4; không dùng để xác minh r5.

Render/finish có manifests và segment receipts; không chạy hai job ghi chung đầu ra. Media cũ r3 bảo toàn ở `media/revisions/r3/`, metadata trước r5 ở `media/revisions/pre-r5/`. Các reports cũ giữ trong history-r3; không dùng kết quả cũ thay QA mới.

Toàn bộ source/assets/docs/media nằm trong repo theo yêu cầu. MP4/WAV/MP3/AIFF/H264/cache Git-ignored, chỉ có local; Git clone không chứa audio/video. Không upload hoặc bắt đầu Phase 02. Papercraft 0.7.0, PaperKit và Three r187 giữ nguyên. Font hệ thống/GPU không portable-frozen. Kết quả kỹ thuật không chứng minh đã nghe/xem trọn phim; xem phạm vi nghiệm thu hiện hành trong báo cáo.
