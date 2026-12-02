# LucyLab — sentence voice trial

Scope: CLI in scripts/, stdlib + existing measure_pcm/voice_key, no renderer edits. Provider and voice from user screenshot. Default dry-run and three sentences; explicit --run submits sequentially. Test sample: first three sentences of FLAGSHIP-014 pilot excerpt, speed 1. Source remains unchanged.

Risk MEDIUM: external TTS may consume credits; credential isolation, exact text, no automatic POST retry and honest local measurements are invariants. One local directory lock prevents competing writers. Unknown request outcomes block resume; known returned audio can be downloaded again without TTS. No claim about server-side billing/idempotency or listening quality from fixture tests.

| ID | Invariant / failure | Boundary and independent oracle | Check |
|---|---|---|---|
| S1 | Sentence order, spelling and offsets; quotes/decimals/abbreviations | Unit; literal Vietnamese expected sentences + reassembly excluding whitespace | focused |
| S2 | Exact screenshot request; credentials only to API | Protocol fixture; expected method/input/header, no token on CDN, no redirects | focused |
| S3 | Auth/error/timeout cannot leak or blindly resubmit | Fault injection; one POST maximum on ambiguous outcome; no secret in saved artifacts/errors | focused |
| S4 | Audio duration/hash match actual PCM; stale/mutated output rejected | Real temporary WAV files with sample-count oracle | focused |
| S5 | Resume finished/known downloads, exclusive writer, changed input rejection | Filesystem integration + lock subprocess, no repeated TTS | focused |
| S6 | CLI plan requires no token/network or output writes; defaults cap trial | Subprocess CLI + actual excerpt | focused |
| S7 | Existing helpers/package preserved | Existing project tests and provenance checker | python, package |
| S8 | Actual API can synthesize selected voice | Authorized live request and measured downloaded WAV; separate from mock evidence | live (pending) |

Before implementation: tests are written first; missing-module RED is only evidence of missing feature, not a reproduced behavioral bug. Live service check may be blocked by auth/network; do not promote fixture checks to real API verification. Self-review, no independent reviewer invoked.
