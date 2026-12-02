# Validation cục bộ

Python stdlib kiểm state, snapshots, source/shot/continuity và evidence-bound review; không chứng nhận nghệ thuật.

`python3 scripts/studio.py init films/<slug>` sau new_film; `check`, `resume`, `impact --changed artifact-id` đọc state/files. `check --previous <saved-state.json>` kiểm transitions. Không mutation/retry/dispatch ngầm. Hash/refs không chứng minh chất lượng hay danh tính thực.

Phase 01.8 hardening: PASS gate evidence requires a `binding` object with
`film_id`, state `revision`, `production_scope` (defaults to `full-film`), gate
`scope`, and current `source` snapshot `{version, sha256}`. G4 human acceptance
and independent review must each target the single delivery verified at G3.
Dossiers with omitted headings/framing now need a source_classification artifact; older PASS records require
reassessment/binding and must not be silently relabelled current.

`source_approval` is UNKNOWN/PENDING/APPROVED/REJECTED. APPROVED requires
`source_approval_provenance` with actor, external_provenance, current source
snapshot and full-film scope. Outside stage A, fail closed unless APPROVED or
an explicit `pilot_authorization` names the designated human, external
provenance, film_id, exact source snapshot and a non-full-film production_scope
matching a pilot-only run. This local contract records authority; it does not
authenticate an actor or replace real user approval.

## Media Phase 02

`media.py` kiểm delivery thực bằng FFprobe/FFmpeg, PCM content và phụ đề. Đây là technical QA, không promote G3/G4. F13/F14 đã có scope prerequisite và reviewed read-disposition checks; xem [báo cáo](../../docs/phase-02/contract-hardening/README.md). Classification provenance không tự xác thực reviewer hoặc cấp approval.
