# Pilot adapter verification plan

Risk MEDIUM: reversible local render; bad mapping/contact/frame arithmetic could make misleading or broken media. No shared runtime changes. Existing runtime provides capture/recovery; no new server, provider or engine.

|ID|Invariant / failure|Technique and independent oracle|required check|
|---|---|---|---|
|V1|All16sentences exactly u056–u060 in order; no extra/cut speech|Source spans vs CLI cache identity + measured PCM|prepare-contract|
|V2|World deterministic, one prop owner, chair/door/cup contact across cuts|All-frame numerical action evaluation, reverse seek; browser world hand anchors vs prop handles|motion-and-contact|
|V3|Frame/PTS/audio endpoint exact, no corrupt frames or subtitles|Shared compiler + ffprobe/full FFmpeg decode + PCM correlation + literal SRT|delivery-media|
|V4|Inputs/receipts bind exact revision, resume doesn't accept stale material|Existing capture writer/manifest + per-shot validation|capture-integrity|
|V5|Source/profile/art coherent in actual output|Rendered sheets + encoded boundary/pose samples and real-speed review where available|visual-review|

Failure paths: missing/incomplete/stalevoice must stop before freeze/capture. Boundary: first/last frame, action contact/release, every cut. Fullfilm / new paid services / uploads outside scope. Voice authorization exists in current chat; token only getpass, not artifacts. Unverified listening/independence cannot pass by metadata.
