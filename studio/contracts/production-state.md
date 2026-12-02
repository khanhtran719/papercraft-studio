# Production state v2 — local contract

Một coordinator ghi `production-state.json`; validator đọc state/artifacts, không scheduler hoặc auth boundary. `scripts/studio.py` cung cấp init/check/resume/impact; chỉ init ghi state mới không overwrite. Revision khác cần lưu state snapshot trước và dùng check --previous để kiểm transitions; không sửa hash chỉ để hợp thức hóa bytes sai.

Root: schema_version=2, film_id, revision integer, mode, stage (`A|B|C|D`), source_id, designated_human, execution_mode, artifacts/tasks/evidence/findings/checkpoints (arrays), gates G1–G4, outstanding_decisions. Mode theo Flow. Source artifact là FROZEN nguyên byte.

Artifact: id/path/kind/owner/version/sha256/status/dependencies. Path relative trong film root; cấm absolute, traversal, symlink, .git, .codex, .agents và duplicate path. Status DRAFT/READY/FROZEN/STALE; READY/FROZEN đòi dependencies fresh đúng snapshot. Dependencies array `{id,version,sha256}`; graph phải DAG. Same bytes/version không được reset state tùy tiện. Hash/path đổi cần version tăng và snapshot lịch sử trong previous. Source revision mới phải giữ nguyên bản cũ ngoài current file; không sửa upstream.

Task: id, role, actor, context, status PENDING/RUNNING/COMPLETE/PARTIAL/BLOCKED/FAILED/CANCELLED; inputs `{id:{version,sha256}}`, outputs IDs, write_scope paths, acceptance_criteria, limits `{seconds,max_retries}`, retry_conditions, stop_conditions, evidence_ids. RUNNING/COMPLETE inputs fresh; COMPLETE outputs fresh và acceptance evidence bind inputs+outputs hiện hành. RUNNING chỉ ghi output sở hữu, paths không overlap với task RUNNING khác. Đây là preflight contract, không lock OS. Unavailable runtime → coordinator-direct hoặc BLOCKED, không independent giả.

Evidence: id/path/sha256/kind/actor/context/targets/result/checks/limitations. Kinds assessment/task_acceptance/independent_review/human_acceptance. Targets exact artifact snapshots. Independent review cần execution `{path,sha256}` chứa actor/context/targets và producer context khác; output owner không cùng reviewer. Human cần designated_human, external_provenance và delivery target. Validator kiểm binding/shape, coordinator kiểm authenticity; không chứng minh danh tính qua chuỗi ký tự.

Finding: id/severity/blocking/status/summary/locator/affected. CRITICAL/MAJOR open block gate liên quan. Resolved cần resolution_evidence_ids current targets đủ affected scope. Disclosed/deferred không resolve. Gate: status/scope/evidence_ids; cached PASS phải suy lại từ evidence/finding/dependency. G1 representative không mở full-film B. G4 không được pass chỉ bằng đồng thuận AI.

Checkpoint: id/revision/stage/source_sha256/next_action; append-only khi so previous. Resume báo repair file/hash trước reconcile RUNNING, rồi stale/review/dependencies, task chưa xong và gate đầu chưa đạt. Không dispatch/retry. Impact nhận artifact IDs, lan downstream theo graph; unrelated branch giữ nguyên. Whole source đổi affects tất cả dependents; selective chapter chỉ khi có chapter dependency/hash tách thật.

Transitions: artifact DRAFT→READY→FROZEN, READY/FROZEN→STALE, STALE→DRAFT/READY khi revalidate; FROZEN revision mới bắt đầu DRAFT/READY. Tasks PENDING→RUNNING/BLOCKED/CANCELLED, RUNNING→COMPLETE/PARTIAL/BLOCKED/FAILED, PARTIAL/BLOCKED/FAILED→RUNNING/CANCELLED. COMPLETE/CANCELLED terminal; revision cần task ID mới. Stage tiến một bước và predecessor gate PASS đúng scope; rewind có revision_reason. Không coi lịch sử COMPLETE là evidence current sau revision.

## Scope binding — F13

Scopes đã hỗ trợ: `full-film` hoặc `sequence:<stable-id>`; không suy quan hệ từ prefix hay label `pilot`. Sequence phải có storyboard chi tiết trong cinematic được G1 review. Trong stage A, G1 representative được phép; khi bắt đầu production, G1 phải phủ production_scope. Full-film phủ sequence; hai sequence khác nhau không phủ nhau.

G2 nằm trong production_scope và phạm vi G1. G3/G4 phải bằng production_scope; G4 vẫn trỏ đúng single delivery snapshot của G3. Scoped revision có thể dùng G1 cùng sequence, nhưng vẫn cần source authority hợp lệ.

Nếu G2 là sequence đại diện còn G3 là full-film, G3 phải có `pilot_prerequisite`: `binding` giống G2 hiện tại (film_id/revision/production_scope/scope/source), `evidence_snapshots` là map evidence ID → `{sha256, targets}` đúng toàn evidence G2, và `reason` giải thích tính đại diện. Không có policy hoặc policy stale thì không PASS. Đây là prerequisite kỹ thuật đã khai báo, không mở rộng source approval/human acceptance.

Source classification là artifact `kind=source_classification`, READY/FROZEN, có dependency snapshots tới source và cinematic. G1 phải target artifact này nếu cinematic dùng nó; thay review/classification làm evidence tương ứng stale.
