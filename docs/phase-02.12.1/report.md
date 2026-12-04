# Phase 02.12.1 — PARTIAL / HOLD

Ngày 04/12/2026. HEAD đầu vào `4b0e924f491965aec18e16b69f9af1f58906d61e`, working tree ban đầu sạch. Chỉ packet .1; không render, đổi media/history, adopt state, push hoặc mở .2–.6. `final-report.md` do người dùng bổ sung khớp bản trong ZIP, giữ ngoài commit. Bản `report.md` nguồn chưa tìm thấy; kết luận incident được đối chiếu trực tiếp bằng parser streaming, không đưa lịch sử/ảnh/log thô vào model.

## State và incident

FLAGSHIP-015 giữ rev3/B, `pilot-only`, `sequence:n015-threshold`, 12 artifacts, tasks/findings rỗng; G1 PASS_WITH_NOTES là mechanical/self-review, G2–G4 NOT_RUN. Full-source approval PENDING, chỉ có pilot authority đúng source/scope.

- R3: kiểm toàn bộ 22 inputs, 5 stale; 4 ảnh lịch sử vẫn đúng hash.
- R4/pass04: 22/22 inputs và 4/4 ảnh đúng hash. **Chưa xác nhận design approval**, không đóng R3 critique bằng file existence.
- R2: 96 dependencies của reuse-proof đã kiểm; `pilot/assets.js` stale ngay đầu lượt. Thay validator trong .1 làm thêm `runtime/validation/studio.py` stale. Input/post manifests R1 cũng được hash đầy đủ. R2 chưa có segments/manifest/MP4. Không sửa receipt để hợp thức hóa reuse.
- Process scan thấy editor/MCP và probe đọc; chưa thấy render, voice lock không có open holder. Đây là quan sát có thời hạn, không chứng minh mọi process đều vắng mặt. Owner thực của outputs chưa đăng ký chưa đủ bằng chứng để adopt.

Structured error xác nhận background 413 tại dòng 826/831 và các lần tiếp tục; production fork có gateway outcome UNKNOWN, không có bằng chứng gán cùng nguyên nhân 413. [Evidence local](structured-errors.json).

| Session gốc | JSONL bytes | Encoded image bytes | Sau compact event | Last input tokens |
|---|---:|---:|---:|---:|
| Production | 29,855,465 | 26,309,424 | 14,150,200 | 153,868 |
| Background | 128,591,170 | 124,816,596 | 67,800,612 | 239,719 |

Đây là stored-event counters, không phải HTTP request/active context. Transport và retained-context thực NOT_MEASURED. Lượt .1 ingest **0 image bytes**; khi đo được last input usage đã **164,675 tokens**: không giữ đúng checkpoint 60k trước đó; đã dừng đọc lớn sau phép đo. Không tuyên bố đạt context-cap acceptance.

## Thay đổi và kiểm tra

Mở rộng task hiện có bằng packet: objective, revision/scope, source spans gắn whole-parent hash, invariants/budgets; tái dùng inputs/outputs/ownership/stop/acceptance. `inspect`, `handoff`, `reconcile-plan` chỉ đọc; trả một bước hoặc blocker. `commit` dùng director identity contract, lock, revision/hash CAS, validator, fsync/atomic replace, append checkpoint và immutable previous/evidence. Không scheduler hoặc checkpoint thủ công thứ hai. [Contract](../../studio/contracts/production-state.md).

RED tái hiện resume bỏ qua decision/finding. **204 Python tests PASS**, gồm 18 tests mới: actual concurrent subprocess, crash trước/sau replace, snapshot conflict, stale/hash/scope/process/ownership/authority và budgets. Existing source/classification/profile regressions giữ nguyên. Self-review, không review độc lập.

Package tại workspace **FAIL** vì audit ZIP đầu vào; không xóa/ẩn ZIP hoặc nới checker. Source-only export **PASS 167 pinned files/77 links**. Evidence validator đã chạy, vẫn **FAIL** vì required workspace package check; không biến thành PASS bằng exception.

Fresh CLI ephemeral/read-only thực sự chạy, nhận đúng rev3/state hash và `RECONCILE_OUTPUTS` + process blocker, task=null. Đây là actual fresh read-only resume, không chỉ simulation; không execution hay production acceptance. Runtime báo 220,453 cumulative input tokens across calls; active/per-request context NOT_MEASURED. [Fresh receipt](fresh-resume.json).

## Bàn giao

[Reconcile plan](reconcile-plan.json) liệt kê exact candidates, source/profile/layout entry points/authority và findings chưa đăng ký. [Next packet](next-packet.json) là projection có hash, không canonical state mới. Regenerate trước dùng, kiểm process và stale dependencies.

**Bước kế tiếp:** chờ chỉ thị mới cho .2; sau đó refresh hashes/process rồi làm review pack. R4 approval, canonical-layout parity, geometry, R2 reuse và registration owners vẫn HOLD. Không tự chạy .2–.6. [Checks](checks.json), [evidence contract](evidence.json), [full byte reconciliation](reconciliation.json), [context metrics](context-metrics.json).
