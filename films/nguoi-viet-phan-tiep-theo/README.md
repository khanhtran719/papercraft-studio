# Người viết phần tiếp theo — pilot FLAGSHIP-014

Experimental pilot của sequence `n014-mentor`, chương 4, source units u063–u068. Đây là truyện hư cấu về Minh và An trong nhóm làm phần mềm lịch dạy nhạc. User chọn một sequence tiêu biểu trước khi chốt quy trình; không sản xuất toàn bộ sáu chương và không bắt đầu Phase 02.

Source gốc được giữ nguyên tại [source.txt](source.txt), cùng provenance và intake snapshots. Canonical upstream revision 28 / G5 PENDING; [authorization](pilot/authorization.json) ghi quyền dựng pilot riêng, không tự nhận human acceptance. Lời của excerpt gồm 152 đơn vị cách trắng, ánh xạ thành 14 cues, giữ nguyên nội dung/thứ tự.

## Bản dựng

- [MP4 cục bộ](pilot/media/pilot.mp4): 1920×1080, 30 FPS, 1.057 frames / 35,2333 giây theo PCM đo thực tế.
- [Storyboard](pilot/storyboard.md), [camera timeline](pilot/camera-timeline.json), [measured narration timeline](pilot/timeline.json), [phụ đề](pilot/subtitle.srt).
- [Registry](pilot/assets/registry.json), [paper spec](pilot/paper-spec.md), [test card](pilot/previews/visual-test.jpg), [character sheet](pilot/previews/character-sheet.jpg), [environment](pilot/previews/environment.jpg).
- [Contact sheet](pilot/contact-sheet.jpg), [pose sequence](pilot/interaction-poses.jpg), [cut boundaries](pilot/cut-boundaries.jpg), [keyframes](pilot/keyframes/).
- [Báo cáo và giới hạn kiểm chứng](../../docs/flagship-014-pilot/README.md).

Một môi trường, hai nhân vật và một laptop xuyên suốt 8 shots. `motion.mjs` đánh giá trạng thái theo frame tuyệt đối; camera cut không reset hành động. Laptop luôn thuộc An. Minh đưa tay, dừng, rút lại rồi hướng dẫn; kết thúc việc vẫn chưa đóng. Bộ rig front/rear và kỹ thuật giấy tái dùng từ pilot retail; không sửa source retail hoặc phim xưởng may.

## Chạy lại trong môi trường hiện có

Python đã có Pillow/numpy/Playwright: `/Users/trankhanh/Movies/Papercraft/work/venv/bin/python`. Dùng Chrome và FFmpeg hiện có, pinned Papercraft 0.7.0/PaperKit/Three.js r187. Không cần cài thêm dependency. Lệnh tính từ repository root:

```sh
node --test films/nguoi-viet-phan-tiep-theo/pilot/motion.test.mjs
python3 films/nguoi-viet-phan-tiep-theo/pilot/receipt_checks.test.py
/Users/trankhanh/Movies/Papercraft/work/venv/bin/python films/nguoi-viet-phan-tiep-theo/pilot/preview.py
/Users/trankhanh/Movies/Papercraft/work/venv/bin/python films/nguoi-viet-phan-tiep-theo/pilot/render.py
/Users/trankhanh/Movies/Papercraft/work/venv/bin/python films/nguoi-viet-phan-tiep-theo/pilot/finish.py
python3 films/nguoi-viet-phan-tiep-theo/pilot/verify_delivery.py
```

Preview/render cần quyền chạy Chrome và localhost. Kiểm job/receipts hiện có trước khi chạy lại; adapter sẽ ghi lại output của pilot này. Kiểm evidence chính thức chạy tuần tự qua shared `verify-evidence.py`, không chạy song song trên cùng record. Mọi thay đổi source/timeline cần capture và QA đúng revision mới.

Voice dùng cache Google Vietnamese trial theo lựa chọn reference trước đó, không có SLA hoặc claim license thương mại. Không tự gọi lại TTS nếu cache đã đủ. Âm nhạc/ambience/SFX mới cho office được tổng hợp cục bộ; không chép audio phim cũ. MP4/WAV/raw capture/cache nằm trong `pilot/media/`, được Git-ignore; các tài liệu và preview nhỏ có thể commit. Không upload hoặc thay cấu hình cloud.
