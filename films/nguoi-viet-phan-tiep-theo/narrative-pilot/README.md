# FLAGSHIP-014 — Narrative pilot r1

Revision độc lập của sequence n014-mentor, u063–u068. 14 câu giữ nguyên nguồn; LucyLab voice đã chọn cho Narrative, speed 1. 1366 frames / 45.533 giây, 1920×1080, 30 FPS.

- `voice.py`: seed ba sample đã chấp nhận vào trial mở rộng, kiểm text/settings/hash trước reuse. CLI TTS chỉ chạy khi gọi tường minh file này; không cần gọi lại vì đủ 14 WAV.
- `production.py`: compile measured timeline, freeze profile, assemble PCM, gọi shared capture/finish. Không provider/network ngoài localhost capture.
- `scene.js`: entrypoint harness mới; import artwork/registry từ runtime-pilot và evaluator có bổ sung diễn xuất trong motion.mjs. Hai phía trước/sau giữ nguyên artwork đã có.
- `sound.mjs`: score/ambience/foley deterministic theo action frames; output exclusive trong media/narrative-r1.
- `review.py`: stills trước render và frame trích đúng từ MP4; không thay việc nghe/xem toàn bộ.
- `check-motion.mjs`: state/contact theo frame, seek, independent camera cuts và bốn pose giải thích.

Thứ tự dựng từ repo root: `production.py prepare` → Node `sound.mjs` → Python venv `review.py preview` → kiểm ảnh → `production.py capture` → `production.py finish` → `review.py encoded`. Python venv sẵn có: /Users/trankhanh/Movies/Papercraft/work/venv/bin/python. Không cài thêm phụ thuộc. Paths trong adapter khóa revision này; lệnh không ghi đè output đã có. Sau gián đoạn, kiểm process/receipts trước `capture --resume`; không retry phần prepare/finish mù.

Media: `../media/narrative-r1/`; MP4 ở `segments/pilot.mp4`, bốn stems ở gốc revision, WAV từng câu ở `voice/`, review ở `review/`. Git chỉ chứa source/timeline/subtitle/snapshot và báo cáo. No cloud upload.

Quyền dựng pilot đã có từ người dùng; canonical whole-film vẫn PENDING. Lựa chọn voice không là G4 acceptance của delivery này. Báo cáo mới ở docs/phase-02/narrative-r1/; giữ nguyên historical pilot/runtime-pilot. Không suy chất lượng cảm xúc hoặc phát âm từ metadata.
