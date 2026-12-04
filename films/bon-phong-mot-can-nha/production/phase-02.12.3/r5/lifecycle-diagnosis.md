# Phase 02.12.3 — prerequisite DRAFT lifecycle checkpoint

Status: **BLOCKED — reproduced; no lifecycle fix implemented.**

Actor/context: `01a23f5b-5345-7441-be3a-a1b5031a8c37`, generic CLI, remit papercraft_pipeline. Primary director remains `01a23ee4-a039-7390-bc6d-3b9951e53238`. No custom runtime, delegation, chat, layout, production writes, commit, network, TTS, render or media. Independent review: **NOT_VERIFIED**.

## Pinned production scope

HEAD: `048865ad942bb028b1b1cd4a5f135f2e2a98db20`.
Production state rev4/A SHA-256: `305c1229847503fdc6391b7268aa3b88c024d5d1877a5540570d8f028e94a5b5`.
Before/after comparison is identical for HEAD, git porcelain status, state/history/production file inventories and hashes, and six copied source/test files. `final-report.md` and production source story were never opened. Hash comparison does not assert absence of external processes.

## Observations from actual API

A synthetic fixture calls initialize, then director commit to register exact DRAFT ownership and a PENDING packet. Handoff returns WORK_PACKET. A subsequent director commit transitions the task to RUNNING. Thus reproduction begins from registered ownership, not an invented invalid state.

1. Producer writes fresh bytes at its registered DRAFT path. Candidate with advanced artifact version/hash validates in isolation against previous. Actual commit fails in `validate(old, root)` with `file hash mismatch: draft.txt`; old state bytes remain unchanged. Baseline RED is retained, exit 1.
2. Pre-registering a new path whose file does not exist fails missing-file validation.
3. Adding the new path to write_scope without its artifact fails exact scope validation.
4. Control experiment: retain every old byte, fixture-create a fresh path, then director adopt the versioned path. Actual commit succeeds and preserves old snapshot/artifact/evidence bytes and unrelated branch. But the fresh path was explicitly outside the producer's registered write_scope. This is **not** an authorized producer workflow or an approval of an unregistered output.

No supported existing end-to-end path satisfying both prior producer registration and immutable old bytes was found. These results establish the missing intent/staging boundary, not that every conceivable extension is impossible.

## Executed checks

- `run_check.py red`: 1 test, expected lifecycle reproduction ERROR, exact old-file hash mismatch; **fail/RED**.
- `run_check.py diagnostics`: 4 tests **pass**.
- Targeted discovery `python3 -m unittest discover -s tests -p test_studio_packets.py -v`: 18 existing tests **pass**, using a copied minimal harness. Includes actual two-process contention, interruption before/after replace, stale CAS/process observations, immutable receipts, snapshot conflict and scope rejection.
- Evidence receipt validator `check evidence-record.json`: **pass**, exit 0, with claim explicitly `not-verified`. This validates receipt consistency, not a repaired lifecycle.
- GREEN fix, intent authorization/staging failure schedules, full project unittest and check_package: **not-run**. There are no production logic edits. Existing packet tests cannot establish a new staging boundary. No claim of complete requested lifecycle verification.

All logs, immutable runner receipts, scenario matrix, fixture states and tests are inside this staging directory. Copied runtime files are unchanged: studio.py `a5a5b66b7f0000294316c123c7209f9f75ecdc3c86ce4de3e43192556755e5f9`; state_io.py `23f7ec0f7b87d3ec5637d2a5de240c5f4d82ae99dd1e203f60c8ac607e612192`.

## Blocking reason and next owner

The 60k checkpoint was observed at input proxy 61,074 during required inspection. Work was limited to closing reproduction/evidence; no implementation began. Closing telemetry reports input proxy 88,370, above the 80k large-read stop. No new large reads follow this observation. Active occupancy and transport remain NOT_MEASURED; images zero.

A safe extension cannot be implemented and verified within this checkpoint. Director owns the next bounded packet: an explicit state-validated task output intent with exact owner/context, scope, immutable new path, kind/version and dependency snapshots; project that intent with parent state hash/revision; allow cooperative producer staging only against that registered intent; director adopts via existing CAS/lock/atomic commit with all old validations retained. Do not model intended bytes as an already registered artifact, rebind old receipts, or edit existing artifact bytes. The exact schema/API and recovery semantics remain a proposal, **not implemented or approved**.

Before claiming a fix, exercise legal publication, wrong producer/scope/outside intent path, stale parent/input/CAS, unknown process, two writers, interrupted staging and commit, exact mismatch, old snapshot/artifact/evidence preservation and unrelated branch preservation; then full project unittest, check_package and evidence receipt validation on the isolated candidate. No Phase .4–.6 work was performed.
