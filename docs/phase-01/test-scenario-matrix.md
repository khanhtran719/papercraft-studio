# Test scenario matrix — risk MEDIUM

Local validator quyết định readiness nhưng không thực thi rendering/network. Failure oracle từ brief Phase 01 và cinematic/state contract, fixtures dùng file/hash thật. Đây là self-authored tests, không independent review.

| IDs | Invariant / failure | Technique / oracle | Check |
|---|---|---|---|
| T01,T20 | source giữ nguyên; instruction-like text inert | integration, original bytes + absent command sentinel | test_studio/new_film |
| T02,T03,T18 | hash/file/evidence freshness | filesystem mutation + independent SHA-256; unrelated graph branch unaffected | test_studio |
| T04,T05 | stale input và writer collision bị từ chối | contract state fixtures, two RUNNING tasks same output | test_studio |
| T06,T07 | unavailable runtime không giả independence | fallback no task dispatch; same actor/execution missing rejected | test_studio; actual agent invocation NOT_RUN |
| T08,T15,T17 | gate/evidence/human/finding đúng scope | valid gate vs counterexamples; pending acceptance preserved | test_studio |
| T09,T10 | source/character refs thật | full fixture then remove source/insert ghost ID | test_studio |
| T11,T12 | single owner và continuity | handoff state oracle (shop→girl→table) vs double owner/reset | test_studio |
| T13,T14 | arbitrary chapters, no silent shortening | one-chapter fixture + real 8/9 chapters later; duration decision blocks PASS | test_studio + forward check |
| T16,T19 | resume/plan-only honor scope | RUNNING returns reconciliation read-only; B in plan-only rejected | CLI integration |
| Additional | path/cycle/transition/JSON malformed | temp files and strict parse denial | test_studio |

Scope boundary: no OS writer locking/process scheduler, actual audio/render, visual evaluation or independent actor authentication claimed. Contract red run fails module import because implementation absent; behavioral regression tests run after API exists, supplemented with mutation counterexamples. No claim that red import alone validates all oracles.

## Forward-validation extension — 01.7

S4 exercises two authored dossiers (8 and 9 chapters), exact source hashes, pending approval, contiguous detailed sequences and estimated timing. S5 removes the ending source mapping and resets bag ownership across a cut; both mutations must be rejected. See tests/test_forward_validation.py and the current executable engineering-evidence.json receipt. These are contract/integration checks, not a rendered film or an independent review. Real task lifecycle remains fixture-tested; no retrospective dispatch history was created.
