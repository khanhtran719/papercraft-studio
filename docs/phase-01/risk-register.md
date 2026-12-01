# Rủi ro và giới hạn

| ID | Rủi ro | Kiểm soát / bằng chứng cần |
|---|---|---|
| R01 | Nhầm config với execution | Parse riêng; invocation NOT_RUN, reviewer NOT_VERIFIED |
| R02 | Vượt scope engine/runtime | Boundary-only runtime folders, giữ vendor; backlog Phase 02 |
| R03 | Source/ledger bị diễn giải sai | Hash + line references, full read, financial guardrails từng phim |
| R04 | Dùng PASS cũ sau revision | Dependency snapshots, hash-bound evidence, selective invalidation |
| R05 | State reset sau cut | Structured continuity/action runs; test contradictions; review hình vẫn chưa chạy |
| R06 | Giả quality từ fields/counts | Rubric stage-aware, score phải có evidence; blocking findings thắng score |
| R07 | Upstream chưa human acceptance | G5 PENDING bảo toàn; mode pre-production, không production approval |
| R08 | Overhead làm chậm | 9 logical roles nhưng dispatch theo nhu cầu; một coordinator ghi state; không service |
| R09 | Đưa media vào cloud | Không upload/thay setting; media ngoài repo; ignore không kiểm soát cloud |
| R10 | Validator bị coi như bảo mật/concurrency engine | Local trusted coordinator, snapshots kiểm contract; không authentication hay process sandbox |
