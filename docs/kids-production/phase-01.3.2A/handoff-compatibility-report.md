# Cross-lab intake — compatibility có điều kiện

## Kết quả và phạm vi

Exact binding: [handoff-binding.json](handoff-binding.json); lần chạy cuối: [intake-result.json](evidence/intake-result.json), [verification-record.json](evidence/verification-record.json). KAL commit `953888f3f4a8b16de459935e8ef7d916e9c67c83`; source story commit `96f40e42764f4a06d4bdb8ab2b5626c16bd4de0c`. CLI kiểm cả working bytes lẫn Git blobs, không checkout hoặc ghi KAL. Ba package AV01/AV02/AV03 phải có đủ, không trùng; outer delivery có 81 file. Exact source/adaptation byte hashes nằm trong receipt, không chọn bản mới hơn.

|Package|Revision / beats|Duration hiện có|Disposition|
|---|---|---|---|
|AV01 / C01|1.0.0 / A1–A10|56s estimate|Ưu tiên plan, chưa frame-lock|
|AV02 / C06|1.0.0 / E1–E7|45s estimate|Intake only; không production assets|
|AV03 / C05|1.0.2 / W1–W8|54s estimate|Giữ world mechanic; không fallback C04|

## Mapping để producer sử dụng

|KAL concept|Papercraft destination|Mức tương thích / giới hạn|
|---|---|---|
|Story + source reference|Source snapshot, source units/ledger|Direct provenance; giữ full source, sequence scope riêng|
|Adapted sequence|Film treatment + source disposition|Mapping biên tập, không thay canon|
|Beat|Action/performance beat trên sequence clock|Không phải shot; một beat nhiều shot hoặc nhiều beat chung shot|
|Scene|Film-local continuous world|Do spatial planning chọn; không suy scene từ JSON record|
|Shot|Shot list, camera + half-open frame range|Chỉ khóa sau animatic; không dùng proposed seconds làm measured clock|
|Character / prop|Registry definition/instance + anchors|Identity/provenance hỗ trợ; asset/rig thực còn phải làm|
|Object state|Authored transform + ownerAt events|Logical ownership có sẵn; geometric contact cần film-local kiểm|
|World state|Film-local explicit state evaluation|AV03 graph là spec; chưa được renderer chạy tự động|
|Performance requirement|Acting plan + action constraints + reviewer evidence|Không tự compile thành animation|
|Continuity dependency|Sequence-absolute events, transition/continuity ledger|Phải giữ across cuts và reverse seek|
|Creative invariant|Source/beat review và acceptance checklist|Không nhét prose vào renderer config|
|Technical requirement|Capability matrix, technical trial/validation|Có thể bind check IDs; cần evidence đúng scenario|
|Acceptance criterion|Review rubric + finding disposition|PASS schema không có nghĩa đáp ứng diễn xuất/rights/approval|

## Minimal validator

`runtime/validation/kids_intake.py` dùng lại strict JSON, safe path và SHA helpers của `runtime/validation/studio.py`. Chỉ hỗ trợ subset keywords thực của pinned schema0.1, reject keyword không hỗ trợ khi kiểm node đó; không là JSON Schema engine tổng quát. Required/shared artifacts, inventory, duplicate paths/JSON keys, revisions, hashes, exact ordered beat IDs, source paragraph locators, duration arithmetic, invariants, profile target và approval constants được kiểm. AV03 kiểm world state/beat references; ý nghĩa W6 route-ready → W7 crossing/dive OCEAN_ENTERED → W8 ocean response vẫn cần đọc spec và review hình thật.

Binding là input tin cậy do coordinator chốt từ snapshot user giao; validator không xác thực tác giả binding bằng chữ ký. Muốn intake revision khác cần binding mới và review riêng. Không API, scheduler, database, generator hoặc runtime side effects.

```sh
python3 scripts/validate_kids_handoff.py --repository /Users/trankhanh/MyFolder/labs/kids-animation-lab --binding docs/kids-production/phase-01.3.2A/handoff-binding.json --profile docs/kids-production/phase-01.3.2A/effective-kids-profile.json
```

PASS trả `production_authorized:false`, `human_acceptance:PENDING`; failure CLI trả HOLD/nonzero. Historical `BLOCKED_AGE_INTERVAL_5_7`/null được giữ; local candidate resolution ghi riêng. [readiness-authorization.json](readiness-authorization.json) chỉ cho scope2A, không research/full probe production. Handoff **CONDITIONAL COMPATIBILITY** vì dữ liệu tiếp nhận được nhưng chưa có AV01 adapter, assets, matching motion, final nonverbal delivery hoặc human approval.
