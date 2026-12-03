# AV01 — capability matrix theo evidence

Runtime motion/render không đổi. Source evidence không bằng successful performance. Không requirement AV01 motion nào được ghi **VERIFIED IN MATCHING SCENARIO** ở phase này.

Mã evidence level: **V** VERIFIED IN MATCHING SCENARIO; **T** TESTED IN DIFFERENT SCENARIO; **I** IMPLEMENTED WITH SOURCE EVIDENCE; **F** POTENTIALLY FEASIBLE; **P** REQUIRES TECHNICAL PROBE; **L** LIKELY UNSUPPORTED; **U** UNKNOWN. Mỗi row đánh giá requirement cuối, không chỉ helper hiện diện.

Locators repo-relative: R=`runtime/`, T=`tests/`; S=`docs/kids-production/phase-01.3.2A/visuals/`. [Regression receipts](evidence/verification-record.json) gắn exact source hashes. PNG chỉ chứng minh static assembly.

|Requirement / beats|Level|Evidence locator và điều đã biết|Gap / film-local hướng xử lý|
|---|---|---|---|
|Clover biped locomotion / A2–5|T|T/runtime_migration.test.mjs every-frame state office/retail; R/characters/layered-rig.mjs|Candidate proportions/gait chưa matching; thử trong MT1|
|Clover turn/orientation / A4–5|T|R/animation/math.mjs, T/runtime_motion.test.mjs absolute interpolation|Author food-relative path, không spin vô cớ|
|Head/gaze/brows / A1,A4,A9|T|R/characters/layered-rig.mjs apply pose; S/A-faces.png,B-faces.png|Static pose chưa knowledge-gap evidence; sửa confused/tai che mặt|
|Reach/gesture / A3,A6,A8,A10|T|R/animation/actions.mjs:3 evaluateReach; T/runtime_assets.test.mjs anchor offset|World target có basis; support/contact timing còn film-local|
|Crouch / A9|P|Layered rig2legs/default pose; không A9 fixture|Author knees/body/head không xuyên cloth; MT2|
|Tortoise4-leg locomotion/turn|P|R/characters/layered-rig.mjs:10 bắt2legs; S scene có4feet tĩnh|Film-local4feet/root gait; MT1 planted foot/turn|
|Humanoid rig nguyên trạng cho tortoise|L|R/characters/layered-rig.mjs node contract|Không phù hợp4legs; không universal animal system|
|Tortoise head extension/eyes|P|Three transforms, S head tĩnh|Bound extension, lettuce target, no rim clipping; MT2|
|Basket ownership / A1–6–10|T|R/animation/actions.mjs:9 ownerAt; T/runtime_motion.test.mjs|Events được kiểm; geometry/reparent chưa; anchor transfer film-local|
|Prop support/shell-relative movement|P|R/assets/registry.mjs anchors; S scene support tĩnh|Stable shell parent, cups/plate/jug/basket không trượt; MT1|
|Geometric contact consistency|P|ownerAt không contact solver; reach clamps endpoint|Authored transforms, distance/penetration checks và visual audit|
|Leaf tip/transfer/bite / A8|P|Không bite fixture/helper; source A8 exact event|Leaf pivot→edge/jaw→mouth, một identity; MT2|
|Unloading / A10|F|Owner events/reach primitives; frozen A10 order|Basket xuống trước; cups/plate/jug; cloth cuối. Chưa acting|
|Cloth cover/partial occlusion|I|S/scene.js yellow mesh và actual stills|Rigid stylized layer render được; chưa final collision/reveal|
|Head/legs visibility/reveal|P|Stills có head/feet, chưa beat staging|Author flap/pose variants; camera/gaze tách knowledge|
|Cloth removal / A10|F|Primitives/transforms; không cloth simulation|Hand-driven folded variants, no physics; chưa motion proof|
|General cloth physics|L|Không module/API trong inventory|Không cần brief này; không xây|
|Relative motion/reaction|T|Absolute action/camera và Narrative fixtures|Causal wide cần actual timing; helper không chứng minh gag|
|Anticipation/repetition/false success/payoff|P|Frozen A1–10 và compiler action timing|Animatic/acting observation, không idle thay action|
|Audience vs Clover information visibility|P|S still; source A1/A9; R/camera/shot.mjs|Gaze tách head cue; mobile/comprehension chưa kiểm|
|Camera endpoints/continuous clock|T|T/runtime_motion.test.mjs; T/runtime_migration.test.mjs reverse seek|Giữ thời gian qua cut, không camera orbit giả prop rotation|
|Eyeline/spatial reveal coverage|F|Camera position/target interpolation có sẵn|Storyboard choices/contact probes; chưa shot list approved|
|Action timeline không spoken cues|T|R/timeline/compiler.py:33 timing=action; T/test_runtime_timeline.py|Read=false phải có disposition; visual coverage ngoài compiler|
|Footsteps/cups/crunch/ambience/silence mix|T|R/audio/production.py PCM/mix; T/test_runtime_audio.py|Chưa AV01 rights/audio/audition; silence là beat, không whole deliverable|
|Nonverbal final delivery/empty subtitles|P|R/capture/finish.py:13 subtitle required, :40 maps2:0; gain rejects no signal|Adapter + bounded mux fixture trước full production; không thêm narrator/fake captions|
|Optional music rights/efficacy|U|Chưa chọn music asset|No-music default trong trial; không claim audience response|
|Capture/validation/resume|T|R/capture/{driver,session,receipts}.py; T/test_capture_session.py,test_runtime_media.py|Fixtures đã test; chưa AV01 adapter. render_runtime_pilot.py chỉ2 migration slugs|
|Static art loading/finite geometry|V — static only|S/capture-receipt.json và4PNG đã mở xem, zero page error|Matching static-study scenario, **không** matching AV01 motion/production assets|

## Quyết định

Chưa cần shared engine capability mới. Film-local tortoise rig/cloth/leaf/support staging là đường nhỏ nhất; vẫn probe-required tới khi có evidence. Optional-subtitle support trong shared finish có thể là extension nhỏ **nếu** nonverbal fixture xác nhận thiếu đường dùng được; không triển khai2A. Mọi sửa sau phải giữ Narrative subtitle/audio contracts và tests, không hạ validator để PASS.

[Hai microtrial proposals](AV01-technical-trial-proposal.md) xử lý critical unknowns. Art approval, mux check và contact trials chặn full56s, không chặn bàn giao readiness. Không suy chi phí AV02/03 từ static render timings.
