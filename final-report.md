# Phase 02.12.0 — Deep Production Workflow & Context Architecture Audit

Consolidated report. Pinned GitHub snapshot: `4b0e924f491965aec18e16b69f9af1f58906d61e`. Full package includes companion JSON evidence and local implementation prompt.

# Executive summary — Phase 02.12.0

**Ngày:** 04/12/2026 | **Snapshot:** `4b0e924f491965aec18e16b69f9af1f58906d61e` | **Disposition: PARTIAL — design READY_FOR_IMPLEMENTATION_REVIEW; local validation còn HOLD.**

Giữ shared runtime, Papercraft và quy trình G1–G4. Chuyển từ một phiên chat dài thành production theo work packet, dùng disk-first state và một nguồn layout canonical cho preview/production. Chốt visual development (floorplan, greybox, cast, lookdev, camera thực) trong Stage A trước khi đầu tư animation. Stage B thực hiện rough blocking/animatic và geometry preflight trước polish/pilot. Không tạo engine, GUI, agent fleet hay gate song song.

Bằng chứng mới của lượt audit này: truy xuất HEAD từ GitHub connector; đọc trực tiếp code hiện hành, state và hồ sơ Phase 02; tính lại SHA-256 của 9 input film-local trong R3 receipt, 5 khác và 4 khớp; đọc cinematic.json thấy 7 chương, 26 sequences có detail shot, 81 shots, 81 actions, 109 cues. Tính z bounds theo thông số source: bàn–ghế R1 gap -0,15 units, R2 dự kiến +0,20 so với ngưỡng .15; phép tính tĩnh không phải browser collision proof. Chạy 12 checks prototype/fixture (PASS), đo một JPEG sheet synthetic, không phải regression production. Không chạy source repository, không replay session, không gọi reviewer độc lập.

Local audit cung cấp bằng chứng 413 ở background session; production session chỉ có gateway compact failure, chưa xác nhận 413. Image strings chiếm 88,1% và 97,1% bytes JSONL; sau compact còn 14,15/67,80 MB. Không suy JSONL size là request size. Context budgets ban đầu 60k/80k, tổng encoded image ≤2 MB mỗi packet; là policy thử nghiệm chứ không phải relay limit. Fresh session phải tiếp tục từ state chứ không nhập lại lịch sử. Khi 413 xảy ra, không cố compact chính phiên đã hỏng.

FLAGSHIP-015 state revision 3, Stage B, pilot-only, 12 artifact, tasks/findings rỗng; R3 checkpoint HOLD và current R4 code nhưng chưa có R4 media/receipt trên snapshot truy cập. Chưa được tự nhận R4 approved, hay bắt đầu pilot R2 dựa trên dependencies đã đổi. Công việc tiếp theo: reconcile read-only inventory trên máy user, đăng ký outputs/findings đúng revision bằng single writer có quyền, kiểm R4 exact receipt, chọn một canonical layout rồi chốt thiết kế bằng review pack từ renderer thật. Không full film, không Kids AV01.

Đề xuất 02.12.1–.6: state/packet/resume → review pack/budget → layout & design freeze → geometry/animatic → workflow/role integration → bounded validation FLAGSHIP-015. Phần engineering Phase 02 có bằng chứng migration pixel exact 2479 frames; overall Phase 02 chưa final disposition, Kids AV01 loại khỏi phạm vi mới nhất. Không lấy technical PASS làm creative acceptance.

**Blockers:** không có checkout, logs JSONL, R4 originals, MP4, local ~/.codex/AGENTS.md hoặc runtime user; không truy cập máy Mac; không thể đo request relay, actual authoring/AV hay gọi fresh Codex session. Giữ NOT_RUN/NOT_MEASURED. Báo cáo trước và report.md được đọc trực tiếp; các kết quả local được gắn nhãn reported. Không sửa repo, production state, history, relay hoặc vendor.


---

# Phase 02 status reconciliation

Nguồn [current README](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/docs/phase-02/README.md), [completion](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/docs/phase-02/completion/README.md), [scope correction](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/docs/phase-02/completion/scope-correction.md), [runtime results](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/docs/phase-02/completion/runtime-results.md), [findings](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/docs/phase-02/findings-register.json).

| Mốc | Evidence trong repo | Disposition audit |
|---|---|---|
| Runtime r3/r4 | 2479 decoded frames pixel exact hai pilot cùng máy, PCM exact | integration verified theo receipts lịch sử |
| F12 | exact receipt binding đường mới; verifier historical giữ | mitigated new path |
| F13/F14 | FIXED_TESTED và contract hardening, không đọc executive-summary r3 thành current | giữ regression |
| Completion 03/12 | nonverbal mux và concat 121 B-frame segments/3751 PTS; 176 Python, independent fresh review/recheck; hai Narrative pilots r5 2479 frames | technical evidence theo revision |
| Current local audit | 186 tests, package 167 pinned/77 links | reported; chưa rerun |
| Profiles | CANDIDATE; rig humanoid, nhiều lựa chọn còn authored | chưa full creative approval |
| Kids AV01 | scope correction explicitly excluded | DEFERRED/OUT OF SCOPE, không reopen |
| Overall | completion README chưa final disposition, old acceptance PARTIAL | không tự đánh COMPLETE |

Phát hiện documentation drift: director TOML còn yêu cầu giữ F13/F14 OPEN cho tới khi có sửa; register đã ghi fixed. README chứa lịch sử mở/hoãn AV01 dù top note sửa scope. Đề xuất current-status index duy nhất dẫn current receipts, gắn historical label; không sửa raw historical documents. Không cần đóng Phase 02 bằng cách nhận human acceptance chưa có.


---

# A — Incident forensics

Source: report.md sections 1/5; no raw JSONL or relay access in this environment. Two sessions had successful compaction earlier. Background 413 is a transport failure before model according to local evidence, not a model output length issue. Production error is unconfirmed gateway outcome; cannot label same cause. Last input usage/window ratios 59.55% and 92.77% are indicative only, not verified active-context occupancy. Bytes and tokens independent budgets; cached token accounting not unique context. Base64 roughly 4/3 binary bytes, plus JSON envelope and other history. A 2 MB encoded cap permits at most 1.5 MB raw binary before overhead (decimal, no framing). Cumulative per-packet media cap is not total request size.

### Local verification protocol (NOT_RUN)
- Locate exact rollout IDs under ~/.codex only on user's machine; read JSONL line-by-line, parse event types and timestamps, record length of text/image payloads and usage field names, without printing values or secrets. Verify actual compact request failure event vs transcript text; count retained image strings after last successful compaction, not all historical duplicates. Report per message/turn and largest five sanitized event records.
- If relay has sanctioned request-size instrumentation, correlate timestamps, uncompressed request bytes, status, provider reachability. Otherwise UNKNOWN; do not change limits. Distinguish connection failure, context overflow, output truncation and model timeouts. Never replay failed requests blindly.
- No ~/.codex, repo checkout or original session logs accessible here; user machine probe required. Source report did not supply actual error response object. Do not infer hard limit.

### Recovery runbook
1. Stop adding image/tool outputs to failing session. Do not ask that session to summarize/compact again after repeated 413.
2. Preserve raw logs read-only. Inspect existing local processes/locks/receipts with a fresh session. Unknown outcome → reconcile, never auto-retry.
3. Generate minimal handoff from current state + inventory; if incomplete state, register missing artifacts and findings only under authorized coordinator single-writer transaction.
4. New session receives packet ID, film path, exact revision, input hashes, allowed output, next action. No importing prior chat/images; read full source only for intake or targeted reconciliation.
5. Check metrics before loading more media; if transport cap exceeded, reduce sheet/crop scope or stop; if token budget exceeded, persist checkpoint and start fresh. Keep raw evidence paths on disk. Record failure attempt separately, bounded retry.


---

# Context loading map

| Role/work packet | Required | Exclude by default | Return |
|---|---|---|---|
| Intake/adaptation | full source, provenance/approval, factual ledger, relevant research, channel | prior unrelated films, all raw logs/media | coverage index, treatment, cast/set inventory |
| Director | brief, scope, index, current decisions, risks, next packet | full source after verified intake, large cinematic dump, images, logs | decision + state update |
| Art/layout | scoped source spans, global design invariants, set/character requirements, anchor specs, current layout/profile | unrelated sequences, narration audio, render receipts | layout + pack refs/findings |
| Storyboard | sequence beats, layout/cast snapshot, previous exit/next entry, camera constraints | all unrelated scripts/source code | shot/action specification |
| Animation | approved set/cast, exact shot/action timeline, contact anchors, boundary states | all preproduction discourse | code/pose test/receipt refs |
| Pipeline | exact manifests, timeline, outputs, process state | story research, raw reviewer logs | segment/post receipts |
| Reviewer | relevant target hashes, rubric, baseline finding, source scope, compact visual pack | verdict producer as oracle, whole history | severity/locators/decision/limits |

Current AGENTS and contracts already encourage role-scoped loading. Observed case had a monolithic cinematic.json with 7 chapters/26 sequences/81 shots/actions/109 cues. This is not intrinsically excessive coverage. Keep canonical data and extract deterministic read views with IDs, source refs, factual invariants and boundary states; never remove narrative content to reduce active context. Large shared docs can be loaded by exact section/symbol. Only coordinator handles global reconciliation; independent reviewer scope is exact artifact snapshot, not full transcript fork.


---

# Context budget policy (candidate)

| Budget | Initial experiment | Enforcement |
|---|---|---|
| active input tokens | soft checkpoint 60k, refuse new large reads at 80k | actual runtime counters if available; otherwise conservative estimator + NOT_MEASURED |
| media encoded bytes | cumulative ≤2,000,000 per packet | count actual base64 length before tool ingest; precheck derivative sizes and envelope separately |
| text handoff | 1,500–3,000 tokens upper guidance; usually smaller | compact finding list, paths/hash; raw logs local |
| checkpoint cadence | milestone + before budget stop + after approved revision | atomic state update, generated resume view |

Hard threshold belongs to local implementation policy, not relay guarantees. Track media bytes and text estimate independently; do not claim tokenizer from characters alone. If a single input exceeds packet capacity, split into deterministic source units, preserve coverage, and reconcile. A single context still can accumulate prior messages even if each image is tiny; fresh context is necessary. Track repeated image ingestion/crops, scope, request failure and actual tool/runtime usage if exposed. Stop on telemetry uncertainty when approaching conservative cap; no indefinite compact retry. Do not send image data URL in state, Markdown, task receipt or tool stdout. Distinguish path reference from actual image perception.


---

# Architecture options

| Option | Recovery | Rework / cost | Risk | Decision |
|---|---|---|---|---|
| A: compact more + bigger relay | weak when 413 prevents compact | cheap to start, cumulative bloat remains | context/loss and infrastructure change | reject as primary |
| B: fresh context per task, manual handoff | good if handoff complete | extra small startup/context reads | stale manual summary, lost decisions | fallback immediately |
| C: disk-first state, packet views, fresh context | strongest under correct registration | modest state/CLI/view work, bounded review | state transition/atomic write bugs | select, smallest feasible extension |
| D: persistent DB/scheduler/agent fleet | potentially strong | excessive ops/architecture | overengineering, unknown runtime | reject |

Fresh native named-role support is not verified for current environment. Generic fresh CLI contexts exist in prior repo receipts (reviewers); not evidence all roles can dispatch. Default manual new session or explicitly allowed fresh CLI, no history fork, director single writer. A small generated view + existing studio.py is enough; no scheduler required. If fresh CLI fails auth/license/network, save PARTIAL and handoff, do not claim independent review or silently restart. Same-session bounded work is interim, not reliable replacement for fresh context.


---

# B — Observed flow versus intended flow

Source [FLOW.md](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/FLOW.md), [AGENTS.md](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/AGENTS.md), [state](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/production-state.json), [visual bible](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/visual-bible.md).

| Stage | Intended | Observed FLAGSHIP-015 | Rework/failure |
|---|---|---|---|
| A intake | source/authority/profile freeze | source/provenance/context registered | no claim full-film authority |
| A adaptation | full coverage/story treatment | 7 chapters, 26 detailed sequences, 26 beats/scenes, 10 cast, 7 environments, 16 props, 109 cues, 81 shots/actions | large artifacts repeatedly loaded |
| A art | visual bible and spatial planning | prose specifies geography and previews, but state G1 full-film PASS_WITH_NOTES from self-review | geometry/layout not bound as actual artifacts |
| B rig/voice | measured timing & shared assets | 16 cues/1881 frames pilot reported, source authored | design decisions still changing |
| B animation/pilot | continuity + integrated AV | desk/chair defect discovered after output (R2 repair plan) | costly late geometry fix |
| B background | expected same design | R3 HOLD, R4 preview uses separate assembly; stage B stale state | preview cannot predict shot layout |
| C/D | after scope/quality gates | no full film authorization/gate; G2–4 NOT_RUN | stop |

No evidence actual load sizes per stage outside local report. Keep full source coverage and detail for G1; change order of physical design validation and context selection. Review staged work packets by set, cast and sequence.


---

# Two-level plan and packet sizing

Master plan: source unit index/hash, chapter/sequence/beat IDs, full source coverage map, narrative facts, relationships, temporal and financial ledger, cast/set/prop inventory, major actions, dependencies, risks, production order. Capture global story arc and ending before splitting. This is not full-film G1 if only high-level coverage.

Detail: one coherent sequence or one set/character issue at a time, exact source spans and global constraints, entry/exit state, camera and layout dependencies. Merge through canonical cinematic artifacts; use current whole-film coverage validation before G1 full-film. Do not duplicate canonical data into manual context summaries. Use generated views of large JSON; output can remain on disk and not be sent back as a chat dump.

Sizing hypothesis: art packet per reusable environment/variant; story packet per sequence with dependency boundary; motion packet per meaningful action-run spanning cuts; review packet per finding or representative sequence. Avoid splitting action on arbitrary shot boundary. If packet exceeds budget, split by semantic scope, preserving bridge state/ownership. Director owns cross-scope reconciliation. Token counts and active authoring time by packet NOT_MEASURED; benchmark later.


---

# State reconciliation — confirmed mismatch

`production-state.json`: rev3/B, pilot-only/sequence:n015-threshold; 12 registered artifacts (source, provenance, context, direction, profile, cinematic, classification, visual-bible, narration, editing, technical, pilot-authority); no tasks/findings; G1 full-film PASS_WITH_NOTES, G2–G4 NOT_RUN. [State](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/production-state.json). This is mechanical readiness on registered inputs, not evidence visual design is ready.

[Checkpoint](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/background-preview/CHECKPOINT.md) is R3/HOLD after critique. [Receipt](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/background-preview/capture-receipt.json) says R3; current capture.mjs emits background-r4. New check computed 5/9 film-local mismatches (`receipt-hash-check.json`), four unchanged. Did not check remaining shared/vendor inputs. Actual R4/pass04 reported current in local audit; no local receipt/PNG access. R3 cannot support current layout; do not mark R3 findings resolved or transfer R4 acceptance from local report. R2 repair scope and reuse proof depend on original scene/assets; current source changed; validate prior snapshot before any reuse. No claim whether R2 MP4 exists locally.

`runtime/validation/studio.py:431` resume validates state, then checks RUNNING, stale, incomplete, mode, first gate. With no registered task/findings or production evidence it cannot detect R4 review work. It does not inspect filesystem inventory or choose next exact packet. Local audit actually ran and got RECHECK_G2; this audit only reads function. This is workflow integration/registration gap, not a claim validator is defective in its declared contract.

Next authorized local step: inventory current R4 receipt/images and R2 proof/media/process lock; reconcile artifacts, dependencies, findings and decision with exact hashes. Check any writer before update. Never auto-scan arbitrary media directories or bind stale receipts; inventory known manifest roots read-only, explicit adoption by director. For layout changes rewind affected stage with revision_reason and immutable snapshot per transition contract. No production resume until scope/approval/revision match.


---

# Minimal work packet contract (proposal)

One canonical production state; a task extends existing `tasks` fields rather than a parallel task registry. Packet is a generated projection with stable ID, film/revision/scope, role, objective, input refs (id, path, version, sha256, optional bounded source range), global invariant refs, write scope/output IDs, dependency/boundary states, allowed tools/actions, acceptance checks, budgets (active tokens, encoded image bytes, elapsed/retries), stop conditions and next owner. No base64, raw logs or large embedded artifacts. Do not hash partial text as if it were whole file; include range and parent digest. Return only status, output refs/hashes, findings with severity/evidence, metrics and limitations. Existing task input snapshots/ownership remain authoritative.

Director picks next actionable packet using dependencies; user decisions and source authority are explicit. Workers cannot change state directly. Unknown running outcome blocks retry; stale inputs block execution. Large output paths allowed only under authorized film/media roots, external files via verified safe manifest. Packet scope cannot implicitly grant broader source authority.


---

# Resume and state update design

Extend existing studio.py (proposed `inspect`, `handoff`, optional `reconcile --plan` read-only) rather than introducing a separate scheduler. Current validator remains canonical. A generated compact handoff includes film/scope/revision/source/profile/layout hashes; current blockers, current/stale artifacts, unknown jobs, last acceptance, one next actionable task or explicit awaiting decision, read refs, budgets and stop reason. Do not store redundant Markdown state copies; generate on demand.

Reconciliation order: writer/process lock → state revision compare → input/artifact verification → explicit candidate inventory → register findings/evidence → dependency impact → next task/decision. Inventory must not recursively ingest unknown directories or treat file existence as success. For unknown process, record PID/start identity/receipt status where available; no automatic retry. Partial outputs remain preserved.

Write design: one coordinator with local lock, optimistic expected revision + previous state hash, validate candidate transition before write, fsync temp then atomic rename same filesystem, preserve immutable previous snapshot and append checkpoint; reject competing/stale writers. Recovery should distinguish crash before/after rename, never rewrite historical receipt hashes. Reuse existing capture/session locks for media; do not confuse task owner with OS lock. Implementation tests actual filesystem interrupted transaction and concurrency. Prototype here validates logical decision ordering only, not atomic persistence or fresh execution. See prototype-results.json.


---

# C — Visual production audit

Source: [visual bible](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/visual-bible.md), [R3 critique](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/background-preview/review-r3-critique/creative-review.md), [architecture](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/pilot/architecture.mjs), [assets](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/pilot/assets.js), [preview](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/background-preview/scene.js), [pilot](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/pilot/scene.js).

| Domain | Evidence/observation | Early check |
|---|---|---|
| Story geography | visual bible explicitly says layout is artistic assumption: slope/gate/porch/front family area/four guest rooms/stairs/garden | labelled floorplan and routes; do not invent source facts |
| R3 BGR3-01 | house topology incomplete in critique | canonical blockout of all required connected regions; only model detail visible/needed |
| BGR3-02 | door/service bottleneck near landing | sweep/stand zone/route clearance, actual actor proxy |
| BGR3-03 | kitchen negative space too large, weak family geography | functional zones and motivated camera, not random decoration |
| BGR3-04 | windows inconsistent, exterior layers insufficient | aperture and depth/parallax from planned cameras |
| BGR3-05 | FOV review exaggerates space; no scale actor | top + human eye + production lens shots |
| BGR3-06 | guardrail buried in wall | semantic geometry and support test |
| BGR3-07 | label/material visual weight | lookdev crops readable at delivery resolution |
| BGR3-08 | preview assemble differs from shot | parity proof, same layout and approved camera/light variants |
| Cast | visual bible 3.55 units Vy, distinct silhouettes and outfits; actual rig front/rear, hand/feet | cast lineup, pose/contact tests, camera-relative readability |
| Acting/camera | absolute frame evaluator + hand targets; scene assigns world character root and local desk/props | local anchor-based staging, meaningful action and reaction clips |

R3 findings are historical observations, not claims all remain after R4. Local report states R4 improved layout/exterior and checked four samples; this audit has no originals and cannot close findings. R4 code supports new enclosure/route/window probes; static inspection is not visual acceptance. Background revision should not reset all shots or invalidate audio unless dependency proof requires it.


---

# Canonical layout parity — confirmed static mismatch

`pilot/assets.js:63` initializes guestroom at origin and kitchen x=24. `pilot/architecture.mjs:5,227` defines assembly origin [24,0,0], roomAssemblyOffset [5.7,upperFloor,1.2]; assemble() sets room origin to [29.7,upperFloor,1.2], kitchen stays [24,0,0]. Checkpoint gives upper floor 5.61. `background-preview/scene.js` calls assemble after import in environment mode, moves Vy for door review, overrides light/exposure and camera. `pilot/scene.js` film mode never calls assemble; poseAt applies authored world actor positions and prop local coordinates. Motion evaluator contains legacy room-origin and kitchen-origin coordinates. Therefore same asset import is not same evaluated world. Moving room root alone breaks actor/contact/camera consistency; transforms have to be reconciled once as part of layout migration.

Survey camera may differ legitimately, but user approval must include production camera/lighting evidence (separate label). An actual difference in preview and production camera is not automatically a defect when declared survey. Static mismatch confirmed for layout; actual world anchors/browser measurement NOT_RUN. Prototype parity negative test uses these origins in a synthetic fixture; no engine execution. Source refs: [architecture](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/pilot/architecture.mjs), [assets](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/pilot/assets.js), [preview](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/background-preview/scene.js), [scene](https://github.com/khanhtran719/papercraft-studio/blob/4b0e924f491965aec18e16b69f9af1f58906d61e/films/bon-phong-mot-can-nha/pilot/scene.js).


---

# Canonical layout — smallest implementation

Choose film-local layout contract + shared tiny apply/read helpers if reuse emerges. Alternative new generalized scene format requires migrating assets/cameras/animations and increases risk; GUI authoring tool outside scope. Keep artwork and camera intent film-local; only move layout truth out of preview-specific assembly. No new renderer.

Proposed layout fields: schema version, film/environment/variant IDs, revision, units/axis conventions, profile and source refs, transforms parent/local, semantic named anchors (door hinge/handle, landing, floor, desk top, chair back, standing/route zones), relevant geometry IDs/bounds, set coverage/camera-visible areas, approved lighting variants and camera intents. Deterministic assembly returns registry and resolved world transforms. Camera and actor staging should reference semantic anchors/space rather than copy hardcoded global offsets; do not refactor all motion primitives at once. Layout source hash and resolved snapshot bind preview and production receipt, including critical world-anchor checks; mere same hash is insufficient if actual assembly diverges.

Dependency example: layout → blocking/camera → shot/segment → pilot/delivery; layout → review pack/design evidence. Profile/source changes invalidate dependent layout where declared; narration can remain if source/voice/timing proof unchanged. Preserve historical outputs, issue fresh receipt. Avoid promoting house assets to library solely to demonstrate reuse. Kids series retains own design identity, age constraints and canonical continuity; shared mechanism not narrative style.


---

# Visual design freeze within existing gates

Option A (selected): Stage A iterates floorplan → greybox → cast/pose → lookdev → intended-camera review pack; user approves relevant visual batch if production order requires it; register exact current layout/cast/look/camera evidence before G1. G1 still checks whole scope source coverage/storyboard and all existing constraints. Stage B rough blocking/animatic then polish pilot/G2. This avoids treating preview as final movie.

Option B: leave G1 at prose design and add design freeze early Stage B. Easier migration but allows G1 to signal readiness before proven layout; must enforce pre-animation prerequisite anyway. Useful temporary bridge for existing film if explicitly documented, not final architecture. No new G0/G1.5 acceptance system; use scoped prerequisite inside Stage A/G1 and Stage B work packet checks.

Approval record binds user/decision provenance, film/revision/scope, layout/cast/look versions/hash, review pack/renderer inputs, reviewed views, accepted limitations and locked dimensions. Survey-only views cannot stand for production frames. Decision states PENDING/APPROVED/REJECTED/STALE. Approval is not source authority/G1/G2/G4. Changing an approved dependency makes relevant evidence stale; seek renewed approval only for materially changed scope. Batch review by major sets/cast; no request for every texture or minor detail. Internal geometry/camera checks remain internal; full AV/pilot and final human checkpoints remain as production order requires.


---

# Production Flow V3 — proposed

Stage A: intake and freeze canonical source/profile → master film coverage/risks → set and cast inventory → floorplan/greybox → character/pose sheets and lookdev → camera staging + review pack → batch visual design freeze → sequence-detail storyboard and preliminary timing → G1 correct scope. Voice sample can run independently when authorized; do not lock final frames from estimates. For full-film G1, all detailed storyboard requirements still hold. For a pilot scope, only authorize that scope; never enlarge source authority.

Stage B: approved layout assembly and asset instances → measured voice/action timing → cheap blocking/animatic (including nonverbal for appropriate channels) → geometry/camera/pose preflight → polish only passing actions → integrated pilot → G2 with real media/evidence and requested human review. No long render before prerequisite. Stage C: scoped segments/receipts and verified prefix resume → edit/mix/encode → G3 technical. Stage D: independent review if actually available, scoped repair, G4 human delivery acceptance.

Every packet yields compact handoff, evidence and next action; director updates state. If failure: return to earliest affected dependency, preserve unaffected media where proof exists, not restart film. If geometry or design changed after G1, rewind with revision reason and stale relevant gates; do not silently amend G1. For new sets in long films, plan whole film but validate design batch before expensive work on that set; pilot acceptance cannot automatically approve other environments.


---

# D — Geometry / camera / pose preflight matrix

| Risk | Oracle | Scope / limits |
|---|---|---|
| Door sweep | hinge transform, sampled angle/path, actor/service geometry | AABB conservative; targeted mesh/rays where necessary |
| Stairs/landing | route surfaces, foot/step anchors, actor envelope + standing zone | actual walk clip, not construction certification |
| Desk/chair | semantic tabletop/chair-back world bounds, required clearance | .15 units from existing R2 plan; only specific bounds |
| Hand/prop | actual rig world anchor vs prop anchor + silhouette/contact | reach alone not collision or natural acting |
| Feet/floor | actual foot anchor and walk surface, no slide/unintended penetration | contact samples/clip |
| Orientation/eyeline | front/rear/3/4 pose and target, visibility in camera | human/reviewer perception for expression |
| Camera path | first/mid/last/extrema, frustum and occlusion probes, actual shot frame | samples may miss between-frame issue; clip for risk |
| Scene/cut | absolute action clock, ownership, boundary state, planned ellipsis | not full AV proof |

Preflight targets risk by action and location, not arbitrary one global collision engine. Semantic IDs replace children[0]/children[7]; fail if selector cannot resolve expected geometry. Preserve exact thresholds with source/scale rationale, do not change to pass. Record what was not covered. Use actual browser world bounds in implementation; analytic result below only confirms math under axis-aligned assumptions.


---

# Preflight verification plan

1. Existing N015-F06: source-derived analytic gap old -0.15, revised +0.20, threshold +0.15. Actual browser regression run baseline at frame 1880 then all frames 1695–1880. Bind source/scene/layout hash and actual mesh identities. R2 current source may be stale; isolate historical snapshot and never mutate historical media. If missing, reproduce fixture explicitly.
2. Door sweep: baseline historical R3 geometry where available, compare corrected proposed layout; sample continuous angle extrema, actual actor proxy, route/stand zone. Record false positives and precise oracle. Do not assume R4 passed before current receipt check.
3. Layout parity mutation: same ID/hash but altered preview or production transform must reject; changed source/profile/layout evidence becomes stale. Compare resolved world anchors in actual browser at approved static poses.
4. Camera: sample actual production paths and boundary poses, check set coverage and focus/occlusion, use short rough clip for action where stills inadequate.
5. Resume: interruption after visual review, unknown process, missing/stale inputs, different sequence/revision, unresolved finding, changed layout and unaffected audio reuse. Actual fresh context and filesystem tests required after implementation; not covered by logical fixture tests here.
6. Regress existing source classification, scope/authority, profile isolation, timeline, capture receipts and historical media nonoverwrite. Run full project tests on user machine; current report 186 tests PASS historical.


---

# Low-cost blocking / animatic

Select only action risks relevant to approved scope (e.g. door/stairs, seated reach, desk movement). Use actual layout/cast proxies, intended camera, measured timing or explicitly draft timing; 3–10 seconds suggested when representative, not mandatory. Render low-resolution/cheap quality when possible, keep exact frame/pose metadata and no long encode. Check geometry first, then watch clip 1× for readable action and transition, then refine acting/materials. Preserve same semantic anchors, state and camera path when going to final render; compare approved snapshot. If tool cannot watch/listen, mark NOT_VERIFIED and ask user only at major approval checkpoint. No claim silent animatic passes G2. No actual clip generated in this audit.


---

# E — Review packs and image budget

One pack index: film/scope/revision, source/profile/layout hashes, renderer/camera/lighting refs, shot/frame/view/purpose, coverage/limits; originals path + hash + dimensions + bytes, derivative path/hash/dimensions/bytes/encoded estimate, crops with original pixel coordinates. Originals remain untouched. Default 1280×720 JPEG sheet with 2–4 views; use targeted crop at sufficient resolution for text, hand/contact/material; original only if needed. Never judge fine text from unreadable sheet. Budget cumulative encoded size before ingest and reserve envelope margin. Use FFmpeg/Pillow already installed, no new deps by default. Separate actual tool ingestion/transport measurement from file sizes.

Local audit: 8,079,760 bytes four PNG → 69,861 byte sheet (99.135% file-byte reduction; base64 approx 93,148 bytes plus envelope). Not remeasured because originals unavailable. Synthetic fixture in this audit yields 45,877 PNG bytes → 33,585 JPEG bytes / 44,780 base64 bytes; illustrative low-detail image, not a comparable production benchmark or perceptual proof. Do not extrapolate savings. Test cap boundary exactly: 1,500,000 raw bytes → 2,000,000 base64, +1 raw byte exceeds. Actual request size and tokens unknown. Human/AI review fidelity comparison across sheets/crops needs real production stills, same question/scene and evaluator; NOT_RUN.


---

# Review context guidelines

1. Review pack index before opening any image. Ask one concrete review question per scope.
2. Sheet for layout/shot readability; identify exact frame/crop for text/occlusion/contact. Open only relevant crop; do not return data URLs in reports.
3. If crop still insufficient, open original in a fresh scoped review packet within cap. Keep exact revision and file hash; do not reuse old verdict for changed media.
4. Report findings with locator, impact, severity, evidence, fix suggestion, verification limits. No full-speed audiovisual claim from stills. No new human approval claim from coordinator.
5. Log count/bytes of derivative files and actual ingest if exposed; checkpoint before budget exceedance. Stop rather than load another full-size file into old context.


---

# ADR-0212 — Disk-first / design-first production

Status: PROPOSED, ready for implementation review, not accepted or implemented. Context design selects existing state + scoped work packets + generated resume view + fresh execution. Reason: 413 prevents remote compact; actual image payload dominates stored history; current state lacks registration. A larger relay alone cannot repair state or late visual rework. Fresh manual sessions are immediate fallback, no native subagent dependence.

Visual design selects film-local canonical layout with same assembly for preview/production and design freeze within Stage A/G1. Avoid new scene DSL or GUI until actual use case demonstrates need. Geometry preflight uses targeted world bounds, anchor/route checks and rough clips. Reuse shared asset registry, rig, camera/action/timeline/capture and media validation. No full physics engine. No new parallel quality gate or mandatory actor fleet. Existing whole-film G1 and authorization remain hard constraints. New design approval can be batched and does not substitute AV/human acceptance.

Tradeoffs: more explicit state writes and early design iterations, less redundant late animation/render expected but not yet measured. Small startup cost per context, dependency tracking and stale handling must be correct. Risk of over-fragmenting narrative handled by global source coverage and boundary snapshots. Exact scope evidence and real reviewer observation required. Reversible migrations on copies/new revisions; historical media and source unchanged. Kids architecture remains compatible without opening AV01.


---

# Implementation roadmap — proposed only

| Subphase | Changes / owner | RED → GREEN / stop | Commit suggestion |
|---|---|---|---|
| .1 state + resume | Director/pipeline: existing state contract, studio.py, validator, resume docs; inspect/reconcile/atomic write | missing registration, stale revision, unknown jobs, interrupted write, lock; stop before adopting unclear R4 | feat(studio): reconcile production state and bounded handoffs |
| .2 budgets + packs | Pipeline/reviewer: compact pack helper, existing capture/QA refs, task budget fields | exact cap and oversize crop, hash mutation, failed ingest; actual local logs needed | feat(review): add byte-bounded visual review packs |
| .3 canonical layout + freeze | Art/director: N015 layout/assembly and semantic anchors, actual production camera pack, G1 prerequisite | old origin mismatch, same-hash altered world, stale layout/profile evidence; stop for required user design review | feat(layout): unify preview and production world assembly |
| .4 geometry + blocking | Art/performance: film-local preflight, small reusable helpers when evidence | reproduce desk/chair, door sweep/route, foot/hand, camera path; old negative/new positive, rough clip | feat(preflight): validate risky action geometry before polish |
| .5 workflow | Director: FLOW, role contracts, AGENTS, skills/references, current-status index | scoped views, full G1 coverage, prior scope/read disposition, no cross-channel leaks | docs(workflow): establish context-bounded design-first production |
| .6 validation | Director + reviewer: one sequence FLAGSHIP-015, isolated output | actual fresh resume, user design approval where required, actual browser parity, regression, measured review cost | test(production): validate bounded workflow on flagship-015 |

Each subphase has exact baseline snapshot, small scope, test plan, no auto-promote historical evidence, rollback by reverting only new change in isolated branch/revision (never reset user's work). Commit after local acceptance only when authorized. Begin .1 before .3 so future work is captured. Apply immediate manual context budget from .2 during .1. Before .6 check actual local blocker and source authority; only chosen sequence, no full film or AV01. If scope correction, freeze decisions in state. Do not implement all at once in a single context.


---

# Validation and metrics plan

Controlled experiment: one N015 representative sequence/set, existing source and same renderer/machine. Compare old evidence when comparable; otherwise collect fresh baseline on bounded fixture without reproducing dangerous 413 or full render. Keep scope, media settings, hardware/load, review question constant. Log differences and failed attempts.

| Metric | Baseline | Candidate criterion |
|---|---|---|
| Context | reported 153868/239719 last usage, 29.86/128.59 MB history | active usage separately; checkpoint before 80k where measured; no legacy chat import |
| Encoded image bytes | local 26.31/124.82 MB history; sheet example 69.9 KB | ≤2 MB cumulative per packet unless explicit new packet; measure tool bytes if exposed |
| Recovery | state reports RECHECK_G2 despite unregistered work | actual fresh session locates exact revision/blocker/one next task; no unknown retry |
| Layout parity | old room origin vs assembled root | same canonical hash and world anchors from runtime, negative catches mismatch |
| Geometry defects | desk/chair found after pilot | known issue caught pre-animation/encode via actual browser oracle |
| Rework | no controlled baseline | count layout changes after freeze, minutes/frames discarded, active authoring per stage |
| Review fidelity | no paired real benchmark | same questions on full image/sheet/crop; note missed detail |
| Approval | G2/G4 NOT_RUN | exact user design acceptance if needed, no gate inflation |

Tests: real interrupted filesystem transaction, competing writer, unknown render, stale/missing manifest, unregistered artifact/finding, wrong revision/scope, profile isolation, full source coverage and ordering, stale layout review and selective dependencies, budget boundary, actual geometry negative/positive, media nonoverwrite. Run existing Python/Node/package tests; current fixture PASS does not substitute. Metrics missing → NOT_MEASURED, not guessed percent savings. Human/independent acceptance and continuous AV only if actually observed.


## Findings summary

| ID | Priority | Evidence status | Finding |
|---|---|---|---|
| C01 | P0 | REPORTED_CONFIRMED | Background 413; image dominated local JSONL |
| C02 | P0 | UNKNOWN | Production gateway compact failure root cause |
| S01 | P0 | CONFIRMED_STATIC | 12 registered artifacts, no tasks/findings despite revisions |
| S02 | P0 | CONFIRMED_HASH | 5/9 film-local R3 receipt inputs stale |
| V01 | P0 | CONFIRMED_STATIC | Separate preview/production room origins and staging |
| V02 | P1 | CONFIRMED_HISTORICAL | Design preview happened after pilot; R3 critique reopened art |
| G01 | P1 | ANALYTIC_REPRODUCED | Desk/chair z overlap in R1; R2 math gives clearance |
| G02 | P1 | NOT_VERIFIED_CURRENT | Door, stairs, window/route and visual R4 quality |
| P01 | P1 | INFERRED | Monolithic active context, not excessive master coverage |
| Q01 | P2 | CONFIRMED_STATIC | Current docs retain obsolete F13/F14/AV01 narrative |
| M01 | P2 | NOT_MEASURED | Active authoring/real request bytes/rework savings |

## Verification and limits

- Actual fresh SHA-256 check against R3 receipt (9 film-local inputs only), GitHub static source inspection.
- Executed local `python audit_probes.py` in separate sandbox: 12 fixture checks PASS; source-derived analytical geometry and synthetic sheet. Not full repo tests, real Codex resume, browser, AV or independent review.
- Input reports available, but raw logs, Mac local assets/receipts and global configuration inaccessible. No actual HTTP measurement, local checkout, source modification, render or external upload.
- Final disposition: **PARTIAL / READY_FOR_IMPLEMENTATION_REVIEW for design only**. Local evidence and implementation acceptance remain pending.
