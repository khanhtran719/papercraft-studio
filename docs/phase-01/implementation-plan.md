# Kế hoạch triển khai Phase 01

Giữ cơ chế local files, Python stdlib và source ghim. Chọn contract + read-only validators trước khi thêm orchestration; không có scheduler. So với giữ nguyên V1, cách này chặn được stale evidence và sai state. So với port Narrative Lab runtime, giảm số state mutation và dependency cần bảo trì. Đổi quyết định nếu production thực chứng minh cần nhiều writer đồng thời; đó là Phase 02 proposal, không quyền triển khai.

| Phase | Kết quả / review trước commit |
|---|---|
| 01.0 | Audit, baseline test receipt, risk register; regression nguyên trạng |
| 01.1 | 9 logical roles, contracts/ownership, config thực tế; TOML + strict CLI parse, không giả invocation |
| 01.2 | 6 P0 skills và entrypoint, P1 references; skill validator và links |
| 01.3 | Flow A–D, G1–G4, modes/resume/revision; walk-through plan-only và interrupted run |
| 01.4 | Hierarchy, beat/shot/action/continuity contracts + templates; cross-reference review |
| 01.5 | Stdlib validation/init/check/resume/invalidation; T01–T20 tests theo risk medium |
| 01.6 | Evidence-bound rubric, blocking findings và gates; negative gate tests |
| 01.7 | Hai script full intake/beat coverage, 3 sequence liên tục mỗi script, giới hạn V1/V2 comparison; G1 scope trung thực |
| Handover | Regression + executable evidence validator, reports/manifest/ZIP nhỏ ngoài repo; không push |

Runtime/assets, animation, camera, timeline, audio, capture chỉ có boundary docs trong Phase 01. Library là index/asset contract chưa là kho đã được chứng nhận. Chỉ runtime/validation có executable logic. Các artifacts tạo trong films/validation-* giữ nguồn nguyên byte, không đổi upstream. Independent review unavailable ghi NOT_VERIFIED. G2/G3/G4 NOT_RUN khi chưa sản xuất.

Risk medium: validator ảnh hưởng quyết định tiếp tục production nhưng không tạo media hay chạy command từ dữ liệu. Invariants: source immutable; references/hash/path valid; một output một writer; transitions hợp lệ; evidence exact revision; continuity không reset; scope/mode/acceptance thật. Oracle: brief T01–T20, fixture file thật và hash tính độc lập, expected state transitions và bản gốc script. Tests đi trước implementation; lưu red/green evidence, không lấy tests existence làm chứng cứ nghệ thuật.
