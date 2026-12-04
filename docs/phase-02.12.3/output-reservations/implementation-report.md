# Phase 02.12.3 prerequisite — candidate handoff

Status: IMPLEMENTED_VERIFICATION_BLOCKED. Actual synthetic reserve → write_reserved → validated commit_state adoption is GREEN. Overall required verification remains blocked by environment.

Actor: `01a23f62-9dee-7073-a5f1-148a0218964b`; generic pipeline remit, self-review only. No custom role/model or independent-agent claim. Candidate: `/private/var/folders/v7/ls8ghvtn3vj10mny24fbr6800000gn/T/papercraft-02123-state-xunt62yb/publication-01a23f62-q69pazdd/candidate`.

Design: optional immutable output_reservations in v2; exact task/owner/context/new path/version/source/profile/inputs/scope/revision registered via canonical CAS before new bytes. Exclusive producer write uses the existing local lock and state hash; director publishes exact receipt/hash/dependencies through existing commit validation. Old bound DRAFT/READY/FROZEN and evidence retain exact verify_file. Unpublished intents are outside the artifact graph and cannot satisfy input/acceptance/gate proofs. Existing task output changes require prior reservation even for legacy states; legacy read and unchanged output transactions remain valid. Managed state additionally rejects unrelated artifact adoption. No scheduler/database/engine or CLI change.

Handoff distinguishes RESERVED_WRITE, AWAIT_OUTPUT_ADOPTION and AWAIT_TASK_ACCEPTANCE. Stale revision/inputs and blocking/unknown process/outcome require reconciliation; no retry/overwrite. Reservation is not source/design/G1 approval.

Changed files (SHA-256):
- `runtime/validation/studio.py` — `6fd4a37fe9254f7282411c56de7502f12dd005374ffc536676c60294f5e18fec`
- `runtime/validation/state_io.py` — `e5f0ff8071b075313a21b8e7896b80660d67c26752f4aee48738effa3de37b31`
- `tests/test_output_reservations.py` — `8d7f6371e3c78df690882810bc26180cde17e21341c2eb8f70f21bee9ccaec8d`
- `studio/contracts/production-state.md` — `c6e866f751ea419f0306ae848fe27899639520585d79d0f49d27181921da019c`

Verification: matrix preceded behavior edits. Initial lifecycle RED was task write scope mismatch; final focused 15/15 PASS. Existing packet 18/18 PASS includes real subprocess concurrency and interrupted commits before/after replace; new suite also exercises simultaneous producer writes, simultaneous publications and interrupted producer fsync outcome. Package PASS; persistent actual API fixture PASS at `/private/var/folders/v7/ls8ghvtn3vj10mny24fbr6800000gn/T/papercraft-02123-state-xunt62yb/publication-01a23f62-q69pazdd/evidence/green-fixture-13eaf4d8`. Full unittest: 231 tests, 5 errors (one localhost bind PermissionError and four subtest FileNotFoundErrors for historical WAVs absent from tracked-only export). No install, permission expansion or media copying to force PASS.

Engineering validator: exit 0 on evidence/engineering-final-record.json, claim=implemented with explicit unverified scope; this is receipt consistency, not completion of blocked checks. Earlier RED logs and earlier immutable receipt attempts remain preserved. Original diagnostic directory unchanged; its in-place-write expectation is intentionally still unsupported. Final fixture follows new path publication instead.

Production unchanged: 2217 tracked hashes, HEAD 761a8e2638ca1804f9146b15fffc518269eeb9cf, state rev5/A 3bfbe0d517e8f46bbd780e376aa117050b1e39f6168fe1ced017aed19ba2ae5a. Status remains only ?? final-report.md; that file was never opened/hashed. Production snapshots are hash inventories only; ignored files do not have an invented before/after comparison.

Limits: cooperative identity/context and operator observations do not prove authentic actor execution, global quiescence or protection against external noncooperative writers/forged claims. No source/design/G1 approval, production migration, finding resolution, commit, delegation or media outcome. Independent review NOT_RUN. Context checkpoint saved at input proxy 72,519; subsequent >80k telemetry led to no new large reference reads, only completion/necessary diagnostics. Active context occupancy and transport NOT_MEASURED; images=0.

Next reviewer: inspect candidate.patch, matrix and final receipts; examine GREEN fixture including reserved previous state/history and unchanged old artifacts/evidence. Review reservation transition and cooperative trust limits; rerun blocked full-suite checks only in an authorized environment with required existing media/loopback. Production registration/publication remains a separate task after review; do not mutate rev5 or resolve its finding from this handoff.
