# Phase 02 implementation plan

Mục tiêu: shared production technology, independent creative identities. Quyền ghi đã được cấp ngày 2026-12-02. Triển khai trực tiếp trên main theo chỉ đạo người dùng; không tạo nhánh. Audit gốc giữ nguyên trong baseline/. Kids production được hoãn; không Phase 03.

| Order | Deliverable thực thi | Exit evidence / commit |
|---|---|---|
| 02.0 | Baseline + semantic audit + TSM; F12/F13/F14 RED; source/upstream manifest | Current checks/logs; audit(runtime): establish multi-channel production baseline |
| 02.1 | Strict versioned resolver/schema; immutable effective JSON, origin map, locks and dependency impact | T01–T10, unknown/override/safety negatives; feat(profiles) |
| 02.2 | Narrative candidate profile/bible/palettes/rubric; reference office R2 + retail R5 | Distinguish identity vs location limitations; no final-approved claim |
| 02.3 | Kids candidate profile, 2–3/4–6/7–10 production segmentation, series/character templates, research mapping | Age band crosswalk to upstream 2–4/5–8/9–10; no universal duration; feat(channels) |
| 02.4 | Asset registry/primitives + configurable layered rig; grounded and rounded test cards | Stable identity/anchors/front-rear, same primitives/different style; feat(runtime) assets |
| 02.5 | Absolute actions and sample-driven/action-driven timeline compiler; F14 fix | T13–T18,T21 + missing/reordered source negatives; feat(runtime) motion/timeline |
| 02.6 | Camera evaluator/controller and profile constraint adapter | Keep authored compositions, deterministic paths and cut state; feat(runtime) camera |
| 02.7 | Resolved voice key/cache, PCM assembly, SRT, mix helpers | No stale/text/voice/settings hit; endpoint tests; feat(audio) |
| 02.8 | Shared capture/receipt/post/media checks; repair F12/F13 in proper contracts | Four F12 RED scenarios and F13 same-scope control/rejection GREEN; feat(runtime) capture |
| 02.9 | Update existing skills/roles/flow with scoped effective profile and shared APIs | TOML parsing + relevant skill/link checks, no extra channel agents; feat(studio) |
| 02.10 | Retail R5 and office R2 migrated revisions, preserving baseline delivery | Numeric every-frame + rendered samples + fresh media QA + measured metrics; refactor(pilots) |
| 02.11 | Narrative comparison + Kids boards/motion and authorized source pilot | Shared modules actually exercised, no style leakage; test(production) |
| Final | Bounded independent fresh-context technical review if available, focused recheck; reports/evidence | Actual identities/hashes/limits; engineering status separate from channel/human acceptance |

F13 must model scope coverage and dependency bindings, not blindly require equality for a representative pilot and later full-film technical delivery. Prohibit unrelated scope and unauthorized expansion; allow explicitly justified pilot prerequisite policy. G3/G4 delivery equality remains required.

F14 must bind source classification/read-disposition to source and explicit review decisions. Default non-heading prose remains required; distinguish intentional nonverbal scene directions from omitted narration. Heading regex alone cannot validate semantic classification across both upstream formats.

Profiles → asset design → action/camera → capture: freeze profile before asset production, record relevant config hashes at each artifact boundary. Metadata-only changes may preserve render only with recorded dependency proof. Fail closed on missing channel, unknown schema, implicit override, parent lock changes or conflicting canon.

Ownership: coordinator integration/director; producer owns code/artifacts; independent reviewer only findings. No upstream/global edits, paid voices, dependency installs, AI video or commercial-compliance claim. Existing source/voice/assets and final media remain immutable baselines.

Current work: implement the reviewed plan and tests directly on main; preserve historical artifacts. Kids actual sequence additionally requires an approved upstream package or explicit experimental-fixture authorization; the other engineering subphases do not depend on that choice.

## Checkpoint runtime-r3 — 2026-12-02

Đã triển khai shared helpers và hai migrations Narrative; 97 Python/42 Node tests, full decode, all 2.479 decoded pixels và PCM exact. Trạng thái chi tiết ở acceptance-report.md; evidence có current input hashes. Các mục trong bảng kế hoạch phía trên là mục tiêu gốc, không đồng nghĩa tất cả đã hoàn thành.

F13/F14 không sửa do patch trước bị từ chối. F12 chỉ mitigated trong đường mới. Kids production/test card/motion DEFERRED_BY_USER; rig/profile consumers chỉ có phạm vi đã ghi trong runtime/README.md. No independent/full-speed AV/G4 claim. Toàn Phase 02 PARTIAL; mốc runtime/two-pilot migration đạt với giới hạn. Commit trực tiếp trên main, không push hoặc Phase 03.

## Checkpoint F13/F14 — sau runtime-r3

Hai findings đã sửa sau khi người dùng cho phép triển khai lại. 114 Python tests/7 probes/7 targeted Node tests và current receipt validation đạt; xem contract-hardening/README.md. Chỉ migrate classification metadata, không sửa source/cinematic/media. Source PENDING/G1 HOLD giữ nguyên. Historical runtime-r3 manifests stale đối với studio.py mới; không relabel bằng chứng. Phase 02 vẫn PARTIAL do creative/independent review và Kids deferred.

## Checkpoint runtime-r4 — current render verification

Hai Narrative pilots đã capture lại toàn bộ 13 segments trên commit 510092df448cea6fb49737bae142e225aa1932ab; 2.479 decoded frames khớp historical, PCM/subtitle/PTS/full-decode/current manifests đạt. Xem runtime-r4/README.md. Chỉ có still/pose self-review; independent/full-speed AV/human acceptance chưa xác minh. Kids deferred, Phase 02 PARTIAL. Không sửa runtime/source/choreography và không tự mở Phase 03.
