# Regression và evidence

PASS WITH DECLARED COVERAGE. Không có shared-code change trong phase này; baseline `02e1e0c`. Historical Narrative films không bị sửa/rerender.

|Check|Kết quả và phạm vi|
|---|---|
|`python3 -m unittest discover -s tests -v`|176 PASS, current final source receipt 07:10:01–07:10:12 UTC; Narrative/profile/timeline/capture/audio/media/finish và các contract có trong suite|
|`node --test tests/runtime_assets.test.mjs tests/runtime_motion.test.mjs tests/runtime_migration.test.mjs`|7 PASS; registry, rig, ownership, camera và migration|
|`python3 scripts/check_package.py`|PASS: 167 pinned files, 74 local links; không chép media lớn|
|Film-local `check_trials.mjs`|480 frames PASS; deterministic reverse/random; reach, support, contact/knowledge order|
|Film-local `check_budget.py`|4 PASS; actual file lock, failed start consumes slot, denies retry/revision/full/unresolved and cap boundaries|
|Film-local `check_delivery.py`|6 PASS; real mux fixture, declared above|
|Frozen workspace `precheck.py`|480 actual mesh frames; reverse 480 + random60, pixel repeats; 6 adverse mutations/trial rejected; no input drift|
|Primary capture browser checks|240 actual mesh frames/trial, exact frame clock, pixel repeat PASS, no JS errors|
|Actual MP4 QA|Both full decode, exact frames/PTS/streams/endpoints and PCM/AAC content PASS|
|Executable evidence validator|PASS; `engineering-evidence.json` and `evidence-validation.json` with immutable run receipts|
|Real-speed watching/listening|BLOCKED by available inspection modality; decoded frames are not FULL_AV|

Các lần test trước khi sửa staging schema đã bị supersede bằng current-scope receipts; vẫn giữ lịch sử. Baseline log cũ hơn không được dùng thay QA của MP4 mới. `engineering-evidence.json` chỉ claim **tested** cho các invariant kỹ thuật đã map; không claim production-ready. Validator là kiểm tra cơ học, không independent review.

Không chạy full historical film playback/regeneration, deployment, child audience testing, arbitrary platform/browser portability, hay full AV01. Không tìm thấy regression trong coverage đã chạy; không suy absence-of-all-regressions.
