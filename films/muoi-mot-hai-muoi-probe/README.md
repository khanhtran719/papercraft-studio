# 11:20 — workflow probe

Preview hiện hành: [r3 MP4 không tiếng](media/r3/preview.mp4), [test card](media/r3/preflight/test-card.jpg), [character sheet](media/r3/preflight/character-sheet.jpg), [environment](media/r3/preflight/environment.png), [pose sequence](media/r3/review/pose-sequence.jpg), [cut boundaries](media/r3/review/cut-boundaries.jpg).

Source đầy đủ giữ nguyên trong source.txt; chỉ câu u004 được chọn trong source-map.json. Storyboard ở storyboard.md/csv; camera và timing thị giác ở timeline.json; profile Narrative freeze riêng. Giọng chỉ được lập vai; không TTS, không integration vào pilot cũ. Media được ignore bởi Git, không nằm trong source checkout mới.

Đây là bài thử pre-production 8giây,240frame,1080p30. Chưa có measured narration, phụ đề đo theo audio hay G2/G4 acceptance. [Review](review.md) và [báo cáo](../../docs/phase-02/workflow-check/probe-report.md) mô tả bằng chứng/giới hạn.

## Chạy lại

Chạy từ repo root, chọn revision mới; không reuse r1/r2/r3. Cần Python có Playwright/Pillow sẵn, Chrome và FFmpeg. Không cài dependency tự động. Đường Python đã dùng: /Users/trankhanh/Movies/Papercraft/work/venv/bin/python.

```sh
python3 films/muoi-mot-hai-muoi-probe/check-probe.py
node films/muoi-mot-hai-muoi-probe/check-motion.mjs
python films/muoi-mot-hai-muoi-probe/production.py preview --revision r4
# Inspect actual test-card before continuing.
python films/muoi-mot-hai-muoi-probe/production.py capture --revision r4
python films/muoi-mot-hai-muoi-probe/production.py finish --revision r4
python films/muoi-mot-hai-muoi-probe/production.py verify --revision r4
```

Một process/capture. Adapter chỉ dành riêng scope này, chưa hỗ trợ resume; ambiguous output cần reconciliation. Dùng shared capture session/receipts và upstream renderer. Khâu finish cục bộ chỉ nối hình silent; shared audio finish yêu cầu tín hiệu âm thanh thật. Không đưa code này thành engine/framework mới.

Asset import từ ../nguoi-viet-phan-tiep-theo/runtime-pilot/assets.js; đây là phụ thuộc film-owned đã khai báo/hash, không phải library asset canonical. Adapter ẩn An, thay screen và dời sổ/bút; không sửa factory, phim cũ, frozen profiles, runtime hoặc vendor. Cần cùng repository và local Three.js ghim để tái dựng.


## Vai trò mẫu tham chiếu

Sau bàn giao, người dùng đã chấp nhận phần hình và đánh giá camera/dựng nối/animation mượt: [quyết định đúng delivery r3](../../docs/phase-02/workflow-check/reference-decision.json). [Skill tái sử dụng](../../.agents/skills/script-to-papercraft-film/references/reusable-production.md) đóng gói nguyên tắc và source cần đọc. Nhân vật/bối cảnh mới vẫn được thiết kế theo kịch bản; không áp Minh/office, camera hoặc timing của mẫu cho mọi phim. Feedback này không là nghiệm thu audio hoặc toàn Phase 02; report kỹ thuật lịch sử giữ nguyên.
