# Hai demo treatment — 03/12/2026

Owner: coordinator/director, self-review. Scope: pilot-only comparison, not full r2 delivery or Phase 02 completion. User requested two opening/chapter-transition demos after selecting chapter titles over live scenes.

A: title at lower left, modest serif, small chapter label, direct cut. B: larger serif title, softer entrance and brief dark dip at chapter boundary. Both: six seconds without narration over working Minh with continuous camera push; cached original speech resumes at first story sentence. Old framing voice and opaque chapter banners absent.

Use same fresh clean plates for both variants so design differences can be compared. Demo contains opening followed by a clearly labelled comparison break, then the actual chapter 1→2 window. Demo separator is not a proposed film chapter card.

Assets reused from original film factory. All demo footage captured fresh; no historical segment relabelled. Freeze source/runtime/profile inputs before capture. Offline, no TTS or external calls. Canonical/r1 unchanged. Outputs local in media/edit-r2/demo-r1.

Risk MEDIUM: wrong frame/sample mapping or cut narration. Oracles: original measured cues, 30fps/1600 samples per frame, original state outside changed opening, actual rig anchors, encoded video timestamps and decoded AAC vs exact reference PCM.

| Invariant | Failure/boundary | Check |
|---|---|---|
| Only two framing cues removed | First narration at183; no partial selected cue | mapping tests + retained text/hash |
| Continuous action outside changed opening | discontinuous camera/pose or mapping at shot ends | motion tests + actual browser diagnostics/seek |
| Accurate delivery | A/V length, subtitles, corrupt mux | full decode/PTS/audio comparison |
| Readable titles | face covering/cropped text/old banner | encoded title/boundary stills self-review |

Not claimed: full-speed listening, independent film review, user acceptance, full-film r2 completion.
