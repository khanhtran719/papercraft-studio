# EXP-AV01 — Phase 01.3.2B Part 1

Film-local experimental Direction A / Clover C1 r5. Source/adaptation/profile stay frozen. This directory derives from the preserved interrupted `films/exp-av01/` source; lineage and its exact hashes are in the authorization record. No canonical species or reusable-library approval is implied.

Only two primary 8-second excerpts at 960×540 / 30 fps are executable:

- MT1: absolute frames [900,1140), seconds [30,38), A7 and the beginning of A8. Basket already on the cloth; leaf still basket-owned. Neck reaches, picnic turns, Clover reaches after the plate. This does not show the complete cups → sandwiches → daisies cycle.
- MT2: absolute frames [1200,1440), seconds [40,48), late A8 and A9. Basket leaf tips, meets mouth before f1260, then mouth-owned; foot-touch f1302 precedes gaze-down/crouch/recognition. A9’s later look back up to the picnic and all A10 unloading are outside the verified excerpt.

Absolute state functions retain inherited outside-range choreography for source continuity, but the HTML and adapter expose only MT1/MT2. Do not run inherited full-film source as part of this task.

Performance controls: existing layered arm rig, film-local two-segment legs, world-space foot placement, crouch through knees, gaze/head/body/ear controls; tortoise four independent crawl windows, world-space stance positions and orientations, head/neck bridge, jaw, one leaf, shell-relative props and folded cloth sections. No simulation or engine changes. Clover’s horizontal recognition gaze is distinct from downward gazeY. Tortoise body height/shell tilt are fixed in these excerpts; no claim of independent body-height/shell-orientation controls.

Camera: MT1 stable master. MT2 starts with a closer food-contact view, then cuts at absolute f1290 to the recognition master; the same absolute state clock runs through the cut. The insert serves leaf readability. No orbit.

Sound: seeded local Papercraft flap/step synthesis, low-pass breeze; no voice/music/subtitle. The sounds are stylized paper cues, not recordings of real animals or literal lettuce Foley. Footsteps follow selected authored landings, leaf rustle at 40.5s, bite 42.1s, crunch 42.55s and gentle touch 43.4s. Listening and perceived sync require real AV review.

Media root: `/Users/trankhanh/Movies/Papercraft/exp-av01-part1-20261203`. `stage_workspace.py` copies exact runtime/vendor/Three and this source there without changing them, prepares both wrappers/timelines/audio, and records hashes. This is a self-contained local render workspace to satisfy the existing manifest root contract, not a new renderer. Run only once. `production.py` rejects running capture in the repository, revisions other than r1, and full-film trials. `budget.py` holds one actual file lock, records starts before capture, counts failed starts, refuses retries/unresolved operations, checks deadline and media cap with a 64 MiB margin, and alarms at remaining time. Active human effort cannot be measured by this program.

Checks: `check_trials.mjs` tests all selected authored states; `precheck.py OUTPUT` checks all actual mesh frames, reverse/random seeks, pixel repeat and deliberately broken data. `check_budget.py` uses disposable launch fixtures. `check_delivery.py` uses bounded synthetic video plus procedural SFX to test real mux/stream/decode/endpoint and Narrative behavior; it is not a third animation trial. Numeric contacts do not prove natural movement, readable acting, cloth occlusion, comedy, or children’s response.

Use current dossier under `docs/kids-production/phase-01.3.2B-part1/` for output paths, actual evidence and verdicts. Earlier preflight images are development evidence only, never current delivery acceptance.
