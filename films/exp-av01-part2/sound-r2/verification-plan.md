# Sound r2 — bounded repair, same picture

User feedback on r1: footsteps unpleasant/impact-like, overall pace somewhat slow. This repair uses the existing 570 video frames without retiming, rendering, or a second capture. R1 and its receipts stay immutable. Existing Part 2 deadline, 20-minute render/post budget and 1 GiB cap still apply. One sound-only candidate, no automatic retry. It is authorized as a reversible fix within the user's continuing Phase 01.3.2 request; it does not expand the capture cap.

Risk MEDIUM: changing a delivered audio stream can lose sync or overwrite evidence. Use existing Papercraft synthesis, shared PCM/mix/QA and exclusive publishing. Film-local post adapter only; no shared helper change.

|Invariant|Failure mode|Independent oracle|Check|
|---|---|---|---|
|Quiet nonverbal foley|Sparse impacts boosted to narration loudness|User feedback + upstream sound.md: no normalization boost without music; proposed master peak ceiling -18 dBFS|Old master reproduction fails at -1.75 dBFS; new PCM measured against ceiling|
|Sound tied to actual contacts|Rescheduling produces footsteps without landing|Subset of original event IDs and identical timestamps; nearby secondary footsteps may be omitted|Pure event selection test|
|Gentle distinct textures|Foot-touch is treated as walking; all leaf events are generic flaps|Separate event kinds; scuff for steps, fine paper texture for leaf, low contact cue|Determinism, finite PCM and quiet envelope tests; listening remains required|
|Same image/action timeline|Accidental retime or re-encode; audio truncation|570 frames/30fps, 912000 samples/channel; complete decoded video hash equals r1|Shared verify_media plus decoded-video comparison|
|Preserve prior delivery|Repeat launch overwrites candidate or original|Exclusive ledger/output creation; original SHA-256 pinned|Second invocation rejects before producing media|

Pacing is not repaired by changing playback speed. Review identifies long intervals separately; a visual revision needs an explicitly available capture allocation. No new FULL_AV or pleasantness claim from numeric checks.
