# Pilot r2 — scoped desk clearance repair

Risk MEDIUM: film-local reversible revision. Preserve r1 source/media/receipts; only shot s11 may change. Keep all 16 measured cues, 1881 frames, camera timings and audio samples. No new voice request, shared-runtime change or full-film render.

Finding N015-F06: at the end of s11 the tabletop intersects the solid chair back. Reduce the desk's inward travel by 0.35 world units, carrying actors and their hand targets with it. Require at least 0.15 world units between the actual tabletop rear bound and actual chair-back front bound throughout the move; visual review must confirm readability.

| Scenario | Invariant / oracle | Required evidence |
|---|---|---|
| R1 | Every evaluated state in the first ten shots equals immutable r1; camera/assets/render dependencies unchanged | All-frame state comparison plus 30 same-browser pixel comparisons |
| R2 | Old collision is detected; corrected rendered geometry has clearance; hands remain on actual prop anchors | Browser world bounds over frames 1695–1880, baseline negative result, all-frame rig diagnostics |
| R3 | Same source, timeline except revision label, WAV/SRT and unaffected segment bytes | Original manifest/receipt/hash validation; explicit reuse receipts with old identity and proof hash |
| R4 | Stale proof, altered segment or changed manifest cannot pass reuse validation | Negative checks with copied metadata; no mutations to original media |
| R5 | New MP4 decodes fully and matches expected frames, PTS, PCM and 16 subtitle cues | Shared finish/media validator on r2; encoded keyframes and black/silence scan |

Real-speed audiovisual perception and independent review remain NOT_VERIFIED where the current tool surface cannot perform them. G2 human acceptance stays PENDING. Self-review is not an independent reviewer or release approval.
