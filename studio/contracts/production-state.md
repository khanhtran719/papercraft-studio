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

## 02.12.1 — bounded packets và local transaction

Chọn mở rộng `scripts/studio.py` thay vì scheduler hoặc checkpoint thứ hai. State v2 vẫn canonical. `resume` giữ API cũ nhưng trả `AWAIT_DECISION`/`RESOLVE_FINDINGS` khi còn blocker. `inspect`, `handoff`, `reconcile-plan` chỉ đọc; exit 0 nghĩa đã tạo projection, **không** nghĩa được tiếp tục sản xuất. Đọc `action`, `blockers`, `validation` và `dispatch=false`.

Task cũ vẫn validate; muốn có actionable handoff phải thêm `packet` với đúng các fields: `objective`, `revision`, `film_id`, `scope`, `source_spans`, `invariants`, `budgets`, `next_owner`. `inputs` hiện có là parent artifact snapshots; generated root `state_sha256` + `revision` ghim parent state. Không nhân đôi input registry. Scope packet bằng active production_scope; revision cũ phải reconcile, RUNNING không được stale. Mỗi source span có `artifact`, `line_start`, `line_end` (1-based inclusive), `parent_sha256` là **hash toàn file**, nằm trong inputs; không hash đoạn rồi giả làm toàn nguồn. Handoff chỉ trả refs, không source body/history/images/logs.

Fields cũ tiếp tục bắt buộc: role/actor/context; inputs; outputs và write_scope exact owner; acceptance_criteria/evidence_ids; limits.seconds/max_retries; retry/stop_conditions. Pending output vẫn phải là artifact có file DRAFT/READY theo validator hiện hành; file xuất hiện chưa đăng ký không tự thành output hợp lệ. `--candidate` chỉ chọn đường dẫn relative đã biết; không recursive scan hoặc tự adopt. `reconcile-plan` thêm hướng dẫn adoption, không ghi state.

Budgets thử nghiệm: soft_tokens ≤60000, stop_tokens ≤80000, encoded_image_bytes ≤2000000, handoff_bytes ≤16000 (UTF-8 JSON bảo thủ). `--tokens` là telemetry do caller cung cấp; thiếu → NOT_MEASURED, không suy token từ bytes. 60k trả CHECKPOINT; 80k STOP_LARGE_READS; encoded bytes vượt cap trả STOP_IMAGES. Count phải là tổng payload encoded đã nạp trong packet; CLI không đo transport hay tự xem ảnh. Tổng payload thực được thực thi tại media helper ở packet .2; .1 chỉ guard counters và không ingest media. `compact` từ chối oversize/inline base64, không cắt bỏ blocker cho vừa. Không force compact session lỗi.

```sh
python3 scripts/studio.py inspect films/<slug> --candidate path/to/receipt.json
python3 scripts/studio.py handoff films/<slug> --expected-revision 3 --scope sequence:example
python3 scripts/studio.py reconcile-plan films/<slug> --candidate path/to/receipt.json
```

Process observation là evidence ngắn hạn do operator đối soát, **không** state song song/approval. `--observation file.json`: `{state_sha256, scope, actor, checked_at_unix, status:"QUIESCENT", processes:[]}`; phải đúng state/scope, tuổi ≤300 giây. Danh sách process không rỗng hoặc state lock tồn tại → reconcile, không retry; thiếu/expired observation → AWAIT_PROCESS_CHECK. Caller phải kiểm PID/start identity, OS media locks và outcome trước khi attest. CLI không thể phát hiện mọi process khác từ state rỗng; không biến observation thành bằng chứng surveillance. Không xóa lock còn sót tự động.

`commit --state candidate.json --expected-revision N --expected-sha256 HASH --role director --actor ID --observation file.json` là đường ghi revision hiện có. State có `director_actor`; lần đầu migration phải khai báo actor trong candidate theo quyền director hiện hành. Đây là cooperative contract, không authentication/OS sandbox. Không thêm quyền từ source hay từ field actor.

Transaction lấy `.production-state.lock` exclusive; CAS revision + exact state bytes; validate old, candidate và transitions; revision tăng đúng 1, checkpoint append; evidence cũ không sửa/xóa/rebind. Gate evidence cho revision mới cần record mới và phép review thực tương ứng; không sửa receipt cũ để PASS. Snapshot `history/production-state.rN.HASH.json` lưu exact old bytes, exclusive create, fsync, read-only; existing snapshot chỉ reuse nếu bytes giống. Candidate ghi temp cùng filesystem, fsync, CAS recheck, validate rồi atomic replace và fsync directory. Artifact bytes cũ phải còn hợp lệ; dùng path revision mới khi thay nội dung. Không overwrite media.

Crash trước replace: state cũ còn nguyên; snapshot/temp/lock có thể còn. Crash sau replace: kiểm hash state hiện tại để phân biệt committed/unknown, không retry mù. Không force/unlock/recovery command; director đối soát process và outcome rồi chọn revision mới. Lock chỉ phối hợp các writer tuân thủ API, không chặn editor độc lập; nếu workspace đổi ngoài scope phải pin evidence và dừng mutation. Legacy `init` chỉ tạo dossier mới exclusive, không dùng để migrate state.

FLAGSHIP-015 ở .1 chỉ đối soát; không adopt receipt/finding chưa rõ owner/approval và không sửa rev3 để resume PASS. Fixtures kiểm thật concurrent subprocess và interrupted filesystem write; fresh Python CLI projection khác với actual fresh agent resume. Xem report/evidence theo packet hiện hành.
