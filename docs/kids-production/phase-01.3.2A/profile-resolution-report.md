# Profile 5–7: quyết định và bằng chứng

**RESOLVED trong phạm vi candidate readiness.** Tuổi đích giữ nguyên 5–7, English; không production/commercial approval. Effective content hash `7bc1632bc9ba66115067a677b68099d1b1d6ad8190ba8559ed166c2c9ea77178`; file-byte SHA-256 `e1526ddd693b63b7f24804c8944dd16abdc8878a2750e83c4730acc09a6d8f98`. [Film layer](candidate-film-profile.json), [effective snapshot](effective-kids-profile.json), [intake receipt](evidence/intake-result.json).

## Root cause và impact

Baseline resolver `runtime/profiles/resolver.py` bắt `band_low <= min_age <= max_age <= band_high`. Schema cho adult/2–3/4–6/7–10; channel Kids candidate mặc định 4–6. Film example có min5 nhưng max6, không hỗ trợ brief5–7. Các file `profiles/channels/kids-animation/age-bands/*.json` là mẫu guidance thủ công, không layer tự merge.

Code search trên runtime/scripts/tests và hai scene adapters cho thấy chỉ resolver diễn giải `age_band`; renderer không dùng nó để suy palette, camera, pacing, language hoặc safety. Runtime README xác nhận adapters cũ chỉ tự áp một phần palette; các creative fields là author intent. Safety constraints và language của Kids được khóa riêng. Band không là bằng chứng khoa học về trẻ hiểu gì.

## Ba phương án

|Phương án|Correctness / compatibility / safety|Complexity và quyết định|
|---|---|---|
|A. Exact interval vượt guidance band|Min/max là target thật trong miền2–10; primary band phải chứa min_age. Legacy valid values giữ nguyên, reject guidance không khớp tuổi nhỏ nhất. Safety locks không đổi.|**Chọn.** Không field/schema mới, chỉ constraint và resolver version; đủ vì chưa có machine consumer cần hợp nhất nhiều guidance. Đổi semantics của `age_band` được ghi tường minh.|
|B. Tách target / guidance bands / effective constraints thành schema mới|Tên trường rõ hơn; cần migration/hash/version và đọc snapshot cũ; safety merge cần policy thực.|Hoãn: chưa consumer cần computed constraints; dễ tạo inferred pacing/safety ngoài evidence. Xem lại khi consumer thực cần đọc nhiều bands.|
|C. Research override riêng|Có explicit leaf override/locks, nhưng không có mechanism miễn relational validation được kiểm soát.|Không chọn: bypass đặc biệt theo film/research flag tạo hai chế độ validation, không giải quyết semantics cho các interval2–10 khác. Không encode quyền vào creative.theme.|

No-change giữ blocker. OptionA không nói một band là audience toàn phần. `age_band="4-6"` nghĩa guidance entry cho tuổi nhỏ nhất=5; người làm creative phải tham khảo thêm 7–10. Guidance intersections của candidate là `["4-6","7-10"]`, được ghi ở đây, không field runtime mới. Effective production constraints vẫn lấy từ explicit fields/locks; không tự merge conflict. Narrative adult từ18 không đổi.

## Implementation và compatibility

Resolver1.1.0 cho interval Kids2–10, kiểm primary band chứa min_age; reverse/missing/noninteger/unsupported/conflicting band reject. Film5–7 khai overrides cho min/max; nonverbal override narration.mode. Không sửa schema, channel profile, format, age examples, safety, global configs, historical snapshots hoặc renderer.

`verify_snapshot` đọc1.0.0 và1.1.0 với **schema hash hiện hành vẫn bắt buộc**. Re-resolve legacy tạo metadata/hash mới do resolver version; values/origins/locks/layers/status giữ nguyên theo prechange oracle. Không retroactively sửa các receipt cũ. Historical Narrative effective snapshots vẫn load đúng byte/hash. Render evidence phụ thuộc resolver file có thể stale nếu policy conservative; test PASS không làm historical receipt thành current render proof.

Tests: [scenario matrix](evidence/test-scenario-matrix.md), `tests/test_kids_profile.py`, `tests/test_profiles.py`, `tests/test_narrative_voice_profile.py`, `tests/test_channels.py`. RED tái hiện cross-band rejection; GREEN kiểm exact interval, boundaries, explicit override/scene lock, deterministic resolution, legacy output fields và snapshot load. [Regression report](regression-test-report.md) ghi lần cuối có executable receipts.

## Ranh giới quyền

Resolution success ≠ candidate approved ≠ research production authorization ≠ commercial clearance. Profile/format/channel vẫn CANDIDATE; film layer chỉ bind readiness authorization. Upstream manifests vẫn giữ historical `BLOCKED_AGE_INTERVAL_5_7`/null, approval NOT_AUTHORIZED/PENDING. Local intake receipt bổ sung trạng thái resolved riêng. A style trong profile là candidate có sẵn và không có nghĩa người dùng đã chọn DirectionA; nếu chọn DirectionB phải disposition lock `visual.style` qua channel variant được giao ở bước sau, không lén override film.
