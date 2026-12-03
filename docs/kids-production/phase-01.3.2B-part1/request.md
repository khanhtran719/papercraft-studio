# MASTER TASK — PAPERCRAFT STUDIO
## Phase 01.3.2B — Part 1: Character Performance & Motion Validation

## 1. MISSION

Tiếp tục phát triển Papercraft Studio sau khi hoàn thành Phase 01.3.2A — Kids Production Readiness & Profile Resolution.

External review đánh giá Phase 01.3.2A đạt 92/100 và ACCEPTED WITH CONDITIONS trong phạm vi production readiness.

Hai blocker trước đây đã được giải quyết:

- Repository synchronization và production baseline.
- Kids audience interval 5–7.

Handoff compatibility, profile resolution, art candidates và storyboard planning đã được chuẩn bị.

Tuy nhiên, chưa có bằng chứng về khả năng diễn hoạt thực tế của các nhân vật trong EXP-AV01.

Nhiệm vụ lần này là chuyển từ STATIC ART sang CHARACTER PERFORMANCE.

Tập trung:

- Production-ready film-local character rigs cho phạm vi thử nghiệm.
- Natural stylized movement.
- Character acting.
- Quadrupedal locomotion.
- Object interaction.
- Contact continuity.
- Visual comedy.
- Camera readability.
- Non-verbal audiovisual delivery.

Đầu ra quan trọng nhất là hai video microtrials thực tế, có thể xem và đánh giá ở tốc độ bình thường.

Không chỉ bàn giao báo cáo, screenshots, pose studies hoặc technical specifications.

Không sản xuất toàn bộ AV01 trong phase này.

---

## 2. PROJECT CONTEXT

Production repository:

https://github.com/khanhtran719/papercraft-studio

Reviewed snapshot:

`8385df40e45476739214125a6ab08955484faee2`

Creative repository:

https://github.com/khanhtran719/kids-animation-lab

Frozen handoff commit:

`953888f3f4a8b16de459935e8ef7d916e9c67c83`

Source story commit:

`96f40e42764f4a06d4bdb8ab2b5626c16bd4de0c`

Target experiment:

EXP-AV01 — The Table Was Hungry.

Adaptation revision:

`1.0.0`

Adaptation SHA-256:

`437b6e64e7bb743abac9bab33af977555f4a019e0ddbdc7441762bce594a5816`

Đọc và tuân thủ:

- `~/.codex/AGENTS.md`
- Repository AGENTS.md.
- FLOW.md.
- Existing agents.
- Existing skills.
- Relevant runtime documentation.
- Existing production and quality-review workflows.

Kiểm tra actual HEAD và working tree trước khi thực hiện.

Không mặc định reviewed snapshot vẫn là current HEAD.

Không reset hoặc ghi đè unrelated work.

---

## 3. REQUIRED INPUTS

Đọc:

`docs/kids-production/phase-01.3.2A/`

Đặc biệt:

- `final-report.md`
- `effective-kids-profile.json`
- `candidate-film-profile.json`
- `handoff-binding.json`
- `handoff-compatibility-report.md`
- `AV01-character-and-asset-plan.md`
- `AV01-capability-gap-analysis.md`
- `AV01-production-plan.md`
- `AV01-technical-trial-proposal.md`
- `phase-01.3.2B-execution-brief.md`
- `risk-and-findings-register.md`

Art baseline:

`docs/kids-production/phase-01.3.2A/visuals-r5/`

Storyboard baseline:

`docs/kids-production/phase-01.3.2A/storyboard-r1/`

Đọc trực tiếp:

- Actual rendered art candidates.
- Character pose sheets.
- Tortoise design.
- Storyboard sheets.
- `storyboard.json`
- `shot-plan.md`
- `selected-delivery.json`
- Relevant source implementations.

Đọc frozen EXP-AV01 package từ Kids Animation Lab.

Đặc biệt:

- `adapted-sequence.md`
- `creative-intent.md`
- `beat-map.json`
- `performance-and-storyboard.md`
- `continuity-and-safety.md`
- `production-requirements.md`
- `experiment-protocol.md`
- `handoff-manifest.json`

Không sửa Kids Animation Lab.

---

## 4. SCOPE AND AUTHORIZATION

Phạm vi thực hiện:

1. Input and environment revalidation.
2. Art finalization giới hạn phục vụ motion trials.
3. Film-local character rigs.
4. Film-local motion and interaction implementation.
5. Non-verbal delivery compatibility.
6. MT1 — Tortoise Motion & Prop Support.
7. MT2 — Leaf Bite & Character Reveal.
8. Actual audiovisual review.
9. Technical validation và findings.
10. Production calibration.

Ngoài phạm vi:

- Full AV01 animation.
- Full 56-second production.
- AV02 production.
- AV03 production.
- Official series development.
- Channel-wide art standard approval.
- Shared asset library promotion.
- Commercial publication.

Việc được giao task này chỉ cấp quyền thực hiện bounded research trials.

Không đồng nghĩa full production hoặc commercial approval.

### Working art direction

Sử dụng Direction A — Playful Paper Storybook và Clover C1 từ Art R5 làm working candidate cho trials.

Đây là quyết định phạm vi thí nghiệm, không phải xác lập official channel identity hoặc canonical species.

Chỉ sửa những chi tiết ảnh hưởng đến performance, readability, interaction hoặc safety.

Không tự mở một vòng redesign toàn bộ nhân vật.

---

## 5. EXECUTION PHILOSOPHY

Ưu tiên theo thứ tự:

1. Creative fidelity.
2. Character performance.
3. Readable movement.
4. Physical and visual continuity.
5. Technical correctness.
6. Production efficiency.
7. Visual polish.

Không tối ưu technical metrics bằng cách làm chuyển động trở nên cứng nhắc hoặc thiếu sức sống.

Không sử dụng camera movement, fast cuts hoặc effects để che lỗi animation.

Không dùng narration hoặc text overlays để giải thích những hành động chưa được diễn hoạt rõ.

Không phát triển engine features trước khi film-local approaches được đánh giá.

Không tạo hàng chục báo cáo thay cho actual videos.

---

## 6. PREFLIGHT

Trước khi thay đổi implementation:

- Kiểm tra Papercraft HEAD.
- Kiểm tra Kids Animation Lab frozen commits.
- Revalidate handoff manifests.
- Revalidate effective kids profile.
- Verify Art R5 và Storyboard R1 source bindings.
- Kiểm tra relevant runtime dependencies.
- Chạy relevant baseline tests.
- Xác định media/cache directory.
- Kiểm tra available disk space.
- Xác định capture environment.
- Xác định existing rendering constraints.

Tạo một authorization record riêng cho task này.

Bind:

- Source commit.
- Adaptation revision.
- Adaptation hash.
- Art revision.
- Storyboard revision.
- Profile hash.
- Authorized experiment scope.
- Resource cap.
- Stop conditions.

Không sửa historical approval manifests.

Không gọi readiness acceptance là production authorization.

---

## 7. WORKSTREAM A — ART AND PERFORMANCE FINALIZATION

Sử dụng Art R5 làm baseline.

Thực hiện targeted corrections nếu cần thiết.

### Clover

Kiểm tra:

- Silhouette.
- Body proportions.
- Facial readability.
- Eye orientation.
- Mouth shapes.
- Eyebrow movement.
- Ear movement.
- Hand shape.
- Foot shape.
- Clothing deformation hoặc movement compatibility.

Đặc biệt:

- Confused expression không được vô tình giống angry expression.
- Ears phải có khả năng che mặt ở pose cần thiết.
- Hand poses phải phù hợp với basket interaction.
- Crouching không được chỉ là hạ toàn bộ character mesh xuống.
- Khi đứng, đi và cúi người, chân phải giữ quan hệ hợp lý với mặt đất.

### Tortoise

Kiểm tra:

- Shell shape.
- Four-leg anatomy.
- Head extension.
- Neck articulation.
- Mouth opening.
- Eye orientation.
- Shell support surface.
- Cloth representation.
- Ground contact.
- Character readability dưới khăn.

Không làm con rùa giống một vật thể có bánh xe.

Không sử dụng humanoid motion trực tiếp cho quadruped.

Không bắt buộc realistic anatomy nếu stylized anatomy phục vụ tốt animation.

### Scope

Không cần tạo thêm full Art R6.

Mọi sửa đổi phải gắn với performance requirement cụ thể.

Nếu static art có thể reuse nguyên trạng thì giữ nguyên.

---

## 8. WORKSTREAM B — FILM-LOCAL PRODUCTION RIGS

Tạo hoặc hoàn thiện production rigs chỉ dành cho AV01.

Ưu tiên reuse existing Papercraft runtime helpers.

### 8.1. Clover rig

Cần hỗ trợ trong phạm vi trials:

- Root translation.
- Body orientation.
- Head orientation.
- Eye gaze.
- Shoulder movement.
- Arm articulation.
- Hand placement.
- Wrist orientation nếu cần.
- Hip movement.
- Leg articulation.
- Foot placement.
- Crouching.
- Facial expressions.
- Ear articulation.

Không cần full universal character rig.

Không thêm controls không được sử dụng trong trials.

### 8.2. Tortoise rig

Cần hỗ trợ:

- Root translation.
- Root rotation.
- Body height.
- Shell orientation.
- Four independent legs.
- Foot placement.
- Gait phase.
- Head extension.
- Neck orientation.
- Mouth movement.
- Eye orientation.
- Lettuce contact anchor.
- Shell-relative support anchors.
- Cloth attachment.

Đánh giá khả năng sử dụng authored gait thay vì physics simulation.

Không phát triển universal animal rigging framework.

### 8.3. Rig verification

Kiểm tra:

- Finite transforms.
- Stable hierarchy.
- No duplicate instance identity.
- Local/world transform consistency.
- Anchor consistency.
- Deterministic pose evaluation.
- Forward seek.
- Reverse seek.
- Random seek.

Không coi một pose tĩnh đúng là bằng chứng locomotion đúng.

---

## 9. WORKSTREAM C — MOTION QUALITY

Mục tiêu không phải chỉ làm nhân vật di chuyển từ tọa độ A đến B.

Cần tạo chuyển động có intention và personality.

Áp dụng các animation principles khi phù hợp:

- Anticipation.
- Staging.
- Timing.
- Spacing.
- Slow in and slow out.
- Follow-through.
- Overlapping action.
- Secondary action.
- Arcs.
- Exaggeration có kiểm soát.
- Solid posing.
- Appeal.

Không ép mọi principle xuất hiện trong mọi motion.

### Clover motion

Kiểm tra các chuyển động liên quan:

- Looking.
- Turning.
- Stepping.
- Reaching.
- Following a moving object.
- Hesitating.
- Looking down.
- Crouching.
- Recognition.

Motion cần cho thấy sự khác biệt giữa:

- Clover chưa biết nguyên nhân.
- Clover đang nghi ngờ.
- Clover nhận ra con rùa.

### Tortoise motion

Kiểm tra:

- Walking.
- Turning.
- Head-led movement.
- Neck extension.
- Small weight shifts.
- Food pursuit.
- Stopping.
- Mouth opening và bite.

Phong cách chậm, có trọng lượng và phù hợp nhân vật.

Không khiến bốn chân chuyển động đồng loạt một cách máy móc.

Không để body trượt trên mặt đất trong khi chân chỉ chạy animation tại chỗ.

---

## 10. WORKSTREAM D — CONTACT AND PROP CONTINUITY

Đây là nhóm technical requirements quan trọng nhất của AV01.

### 10.1. Ground contact

Kiểm tra:

- Foot planting.
- Foot sliding.
- Ground penetration.
- Floating.
- Contact timing.
- Body support.
- Turning behavior.

Sử dụng tolerances phù hợp với model scale và camera framing.

Không dùng arbitrary epsilon để tuyên bố visual contact đạt.

### 10.2. Shell support

Các props cần giữ quan hệ hợp lý với mai rùa:

- Picnic basket.
- Cups.
- Plate.
- Sandwiches.
- Jug.
- Daisies.
- Cloth.

Kiểm tra:

- Relative position.
- Local orientation.
- Support.
- Object identity.
- Visibility.
- Motion during turning.
- Continuity through camera changes.

Có thể sử dụng authored transforms và explicit anchors.

Không cần physics engine nếu authored behavior đủ thuyết phục.

### 10.3. Ownership transfer

Đối với các transfers trong trials:

- Xác định pre-contact state.
- Contact event.
- Ownership transition.
- Post-contact state.
- Release.
- Final identity.

Không cho object teleport giữa owners.

Không duplicate object để giả transfer.

Không làm vật thể biến mất trong một camera cut.

### 10.4. Lettuce leaf

Lá rau được chuyển sang miệng rùa phải giữ cùng một identity.

Bó rau còn lại vẫn tồn tại trong giỏ.

Phân biệt:

- Leaf supported by basket.
- Leaf tipping.
- Mouth contact.
- Bite.
- Leaf supported by mouth.

Không sử dụng sound cue để thay thế visible contact.

---

## 11. WORKSTREAM E — CLOTH REPRESENTATION

Khăn vàng là một yếu tố kể chuyện quan trọng.

Nó vừa che một phần con rùa, vừa tạo hiểu nhầm rằng đây là chiếc bàn.

Đánh giá film-local approaches:

- Layered paper panels.
- Articulated cloth sections.
- Authored deformation.
- Controlled shape states.
- Local transform attachment.

Không mặc định cần cloth physics.

Yêu cầu:

- Không xuyên rõ rệt qua chân, đầu hoặc mai.
- Không che mất thông tin khán giả cần thấy.
- Không lộ toàn bộ bí mật quá sớm đối với Clover.
- Không cản trở head extension.
- Giữ shape continuity khi rùa chuyển động.

Full cloth removal thuộc A10 và chưa cần hoàn thiện toàn bộ trong hai trials.

Nếu cần kiểm chứng thêm, ghi rõ deferred requirement.

---

## 12. WORKSTREAM F — NON-VERBAL DELIVERY PIPELINE

AV01 là non-verbal animation.

Không có explanatory narration.

Không có dialogue bắt buộc.

Không có subtitle text cần thiết cho hai trials.

Implementation hiện tại của `runtime/capture/finish.py` vẫn yêu cầu subtitle input và subtitle stream trong mux.

Trước khi capture MT1 hoặc MT2, thực hiện targeted investigation.

Kiểm tra:

- `runtime/capture/finish.py`
- `runtime/validation/media.py`
- Audio mixing.
- Timeline compiler.
- Subtitle handling.
- Media metadata.
- Existing Narrative consumers.
- Existing tests.

### Required behavior

Pipeline phải hỗ trợ:

- Video.
- Real sound effects hoặc ambience.
- Không narration.
- Không subtitle stream nếu không có nội dung cần subtitle.
- English project metadata khi phù hợp.
- Audio/video synchronization.
- Full media decode.
- Exact frame and endpoint checks.

### Implementation constraints

Ưu tiên reuse existing pipeline.

Nếu cần shared-code changes, chỉ cho phép minimal backward-compatible changes liên quan đến optional subtitle delivery.

Không refactor toàn bộ capture system.

Không tạo fake SRT.

Không tạo fake narration.

Không dùng empty text overlays để vượt qua validation.

Không vô hiệu hóa existing audio-quality checks.

### Regression tests

Kiểm tra ít nhất:

- Existing Narrative delivery có subtitles.
- Existing Narrative subtitle validation.
- Non-verbal delivery không có subtitles.
- Valid ambience/SFX mix.
- Audio-video endpoint consistency.
- Missing required media input rejection.
- Existing no-overwrite behavior.

Tạo một bounded integration fixture.

Fixture chỉ xác minh pipeline, không phải animation trial thứ ba.

---

## 13. MICROTRIAL PORTFOLIO

Chỉ thực hiện hai microtrials.

Mỗi clip tối đa 8 giây.

Không ghép hai clips để gọi đó là full AV01.

Không mở thêm trial khi chưa có phê duyệt.

---

## 14. MICROTRIAL MT1 — TORTOISE MOTION & PROP SUPPORT

### Research objective

Kiểm chứng khả năng diễn hoạt con rùa cùng khăn và các props trên mai trong một sequence chuyển động liên tục.

Source scope:

EXP-AV01, đoạn liên quan cuối A6 và A7–A8.

### Initial state

- Tortoise nằm dưới khăn vàng.
- Picnic props được support đúng vị trí trên mai.
- Basket chứa lettuce.
- Lá thử nghiệm chưa nằm trong miệng.
- Clover đang ở trạng thái phù hợp với sequence.

Không cần tái hiện toàn bộ các beats trước đó.

### Required performance

Thể hiện một đoạn chuyển động ngắn bao gồm:

- Tortoise tìm hướng thức ăn.
- Head hoặc neck movement.
- Four-legged locomotion.
- Body translation hoặc rotation.
- Props di chuyển cùng shell.
- Cloth giữ quan hệ hợp lý với body.
- Clover reaction nếu cần cho comic readability.

Nếu cần thể hiện thứ tự props đi qua Clover, giữ đúng causal order:

Cups → sandwiches → daisies.

Không ép toàn bộ A7–A8 vào 8 giây nếu không đủ thời lượng.

Chọn excerpt có ý nghĩa và khai rõ initial/final state.

### Creative acceptance

Người xem phải có thể nhận ra:

- Con rùa thực sự đang di chuyển.
- Con rùa bị thu hút bởi thức ăn.
- Chiếc bàn di chuyển vì con rùa bên dưới.
- Các props là một phần của tình huống, không chỉ được đặt trang trí.

Không camera orbit để giả body rotation.

### Technical acceptance

- Four-leg movement có thể đọc được.
- Không obvious foot sliding.
- Không obvious ground penetration.
- Không floating body.
- Props không teleport hoặc duplicate.
- Shell-relative transforms ổn định.
- Cloth không xuyên hình nghiêm trọng.
- No unexplained state reset.
- Deterministic playback và seeking.

### Safety acceptance

- Không apparent distress.
- Không painful movement.
- Không restraint.
- Không nhấn mạnh việc đặt tải nặng lên động vật thật.

---

## 15. MICROTRIAL MT2 — LEAF BITE & CHARACTER REVEAL

### Research objective

Kiểm chứng visual causality, object transfer, character acting và reveal timing.

Source scope:

EXP-AV01, đoạn liên quan A8–A9.

### Initial state

- Lá rau ở gần mép basket.
- Tortoise đang hướng về lettuce.
- Clover chưa nhận ra con rùa.
- Audience có thể thấy thông tin mà Clover chưa thấy.

### Required performance

Trong phạm vi excerpt tối đa 8 giây:

- Lá rau nghiêng khỏi mép giỏ.
- Tortoise đưa đầu hoặc miệng đến.
- Visible contact.
- Bite.
- Leaf chuyển sang mouth ownership.
- Clover có trigger hợp lý để nhìn xuống.
- Recognition hoặc reveal phù hợp phạm vi đã chọn.

Nếu toàn bộ bite + foot contact + crouch + recognition không thể diễn đạt rõ trong 8 giây, thu hẹp excerpt.

Không tăng tốc toàn bộ diễn biến một cách máy móc.

Ghi những hành động chưa kiểm chứng vào deferred requirements.

Không gọi excerpt thành công là A9 hoàn chỉnh đã đạt.

### Character acting

Clover cần thể hiện sự thay đổi thông tin thông qua:

- Eye-line.
- Head turn.
- Body orientation.
- Pause.
- Crouching nếu nằm trong selected excerpt.
- Facial reaction.

Không chỉ thay một facial expression preset.

Tortoise cần thể hiện:

- Food intention.
- Neck extension.
- Mouth contact.
- Bite.
- Post-bite state.

### Creative acceptance

- Lá rau không tự xuất hiện trong miệng.
- Audience hiểu causal link giữa lettuce và tortoise.
- Clover không nhận ra bí mật trước trigger đã định.
- Reveal không phụ thuộc narration.
- Hành động không bị che bởi camera hoặc props.

### Technical acceptance

- Một leaf identity xuyên sequence.
- Contact trước ownership change.
- No duplicate leaf.
- No obvious mouth penetration ngoài stylized bite được chấp nhận.
- Eye-line và body position nhất quán.
- Nếu có crouch, chân không float hoặc chìm xuống đất.
- No unexplained state reset.

### Safety acceptance

- Gentle contact.
- Không đau đớn.
- Không animal distress.
- Không biến interaction thành hành vi bạo lực với động vật.

---

## 16. CAMERA AND CINEMATIC DIRECTION

Sử dụng Storyboard R1 làm creative reference.

Không bắt buộc giữ nguyên mọi camera của storyboard tĩnh nếu motion cho thấy một phương án tốt hơn.

### Camera principles

- Giữ spatial orientation.
- Giữ action readable.
- Giữ important contact points visible.
- Bảo vệ audience-versus-character knowledge gap.
- Ưu tiên stable master shot khi phù hợp visual comedy.
- Không cắt cảnh quá nhiều.
- Không dùng camera movement để che pose hoặc motion defects.
- Không thêm decorative cinematic movement không có mục đích.

Mỗi trial có thể sử dụng ít shots.

Nếu dùng insert, phải giải quyết một information requirement thực tế.

Ghi reason cho camera changes ảnh hưởng creative interpretation.

---

## 17. AUDIO DIRECTION

Tạo sparse non-verbal sound design.

Candidate sounds:

- Soft footsteps.
- Cloth rustle.
- Basket movement.
- Cup rattle.
- Environment ambience.
- Leaf rustle.
- Lettuce crunch.
- Gentle character reaction sounds nếu phù hợp.

Yêu cầu:

- Sound cues có quan hệ rõ với action.
- Không dùng sound để che missing visual events.
- Không dùng music để ép cảm xúc.
- Không thêm explanatory narration.
- Không dialogue nếu không có lý do sáng tạo và approval.
- Không sensory overload.
- Không harsh peaks.

Đảm bảo audio provenance.

Ưu tiên local/generated procedural sound hoặc assets có quyền sử dụng rõ ràng.

Không mua audio assets hoặc dịch vụ có phí.

Tạo bản delivery có tiếng.

Có thể tạo muted diagnostic variant nếu cần, nhưng không tính variant đó thành một creative revision mới.

---

## 18. RENDER STRATEGY

### Trial quality

Đây là motion validation, chưa phải commercial render.

Working target:

- Aspect ratio: 16:9.
- Resolution: 960×540 hoặc cao hơn nếu resource cap cho phép.
- Frame rate: 24 hoặc 30fps cho bản motion review ưu tiên.
- Duration: tối đa 8 giây mỗi clip.
- Format: MP4.
- Audio: real ambience/SFX.

Có thể dùng 12fps hoặc lower-resolution blocking preview trong development nếu cần.

Tuy nhiên, không kết luận final motion quality chỉ từ low-FPS blocking preview.

### Render constraints

- Sử dụng existing capture pipeline.
- Single capture writer.
- Không overwrite previous deliveries.
- Record exact inputs.
- Record actual resolution/fps/frame count.
- Record capture settings.
- Record output hashes.
- Record failures.
- Record resource usage.

Không sửa browser/vendor dependencies chỉ để loại bỏ warning chưa gây lỗi thực tế.

Nếu capture timeout lặp lại, điều tra nguyên nhân trong phạm vi cap.

Không retry vô hạn.

---

## 19. RESOURCE CAP AND ATTEMPT POLICY

Thống nhất lại giới hạn giữa portfolio Phase 01.3.1 và proposal Phase 01.3.2A.

Cho phép tối đa:

- Hai primary microtrial launches: MT1 và MT2.
- Mỗi microtrial tối đa 8 giây.
- Không tự cấp thêm hai revision launches.

Nếu cả hai primary attempts hoàn thành, bàn giao để người dùng review.

Nếu một attempt thất bại hoặc cần material rerender:

- Lưu failed attempt.
- Xác định root cause.
- Thực hiện source/state corrections không cần capture nếu có thể.
- Đề xuất revision launch riêng.
- Không vượt launch cap đã duyệt.

Không gọi failed jobs là không tính vào cap.

Non-verbal mux fixture là technical integration check, không phải creative microtrial. Ghi effort và capture cost riêng.

### Resource proposal áp dụng cho lượt này

- Tối đa 2 active human-hours.
- Tối đa 90 phút agent elapsed execution.
- Tối đa 30 phút rendering wall-clock.
- Tối đa 2 GiB media/cache.
- Zero paid services/assets.

Các giới hạn này là working limits của bounded task, không phải production-cost forecast.

Nếu runtime không thể enforce một giới hạn trực tiếp, ghi limitation và kiểm tra trước mỗi costly operation.

Dừng khi chạm bất kỳ hard cap nào.

Không tự mở rộng ngân sách.

---

## 20. TECHNICAL VALIDATION

Đối với mỗi completed clip, kiểm tra:

### Media

- Actual duration.
- Resolution.
- Frame rate.
- Frame count.
- Video decode.
- Audio decode.
- Audio-video endpoints.
- Expected streams.
- No fake subtitle stream.
- File SHA-256.

### Scene

- Finite transforms.
- Asset identities.
- Character identities.
- Required object instances.
- Owner states.
- State transition ordering.
- Camera states.

### Motion

- Foot contact.
- Foot sliding.
- Ground penetration.
- Head movement.
- Contact anchors.
- Object support.
- Cloth occlusion.
- Leaf ownership.
- Before/at/after event consistency.

### Determinism

- Forward playback.
- Reverse seek.
- Random seek.
- Same-frame state consistency.
- No cut-induced state reset.

Không chỉ dựa vào numeric validation.

Phải kết hợp actual audiovisual observation.

---

## 21. ACTUAL AUDIOVISUAL REVIEW

Đây là bắt buộc.

Coordinator phải xem lại toàn bộ completed clips.

Nếu có independent reviewer phù hợp, giao exact frozen MP4s hoặc phương thức truy cập actual temporal media.

Reviewer phải xác định evidence scope:

- FULL_AV.
- FULL_VISUAL_NO_AUDIO.
- PARTIAL_AV.
- FRAME_SEQUENCE_ONLY.
- STATIC_FRAMES_ONLY.
- TECHNICAL_METADATA_ONLY.
- INACCESSIBLE.

Không gọi contact sheet hoặc screenshots là full audiovisual review.

Nếu môi trường reviewer không thể xem motion thực tế, ghi rõ limitation.

Không giả independent audiovisual observation.

### Review passes

Pass 1:

Xem clip ở tốc độ bình thường.

Đánh giá overall readability và performance.

Pass 2:

Xem lại những moments có findings.

Ghi timestamp hoặc frame locator.

Pass 3:

Đối chiếu technical checks với actual visible behavior.

Không để automated metrics thay thế creative judgment.

Không suy trẻ em sẽ cười hoặc thích clip từ AI/adult review.

---

## 22. CREATIVE AND PERFORMANCE RUBRIC

Sử dụng một rubric thử nghiệm tập trung vào motion quality.

| Dimension | Weight |
|---|---:|
| Creative Fidelity | 15 |
| Character Acting | 20 |
| Motion Quality | 20 |
| Contact & Prop Continuity | 15 |
| Visual Information Readability | 15 |
| Camera & Staging | 5 |
| Audio-Visual Coherence | 5 |
| Technical Presentation | 5 |
| Total | 100 |

Freeze scoring anchors trước final review.

Scoring anchors phải phù hợp từng dimension.

Không chấm tiêu chí chưa được quan sát.

Nếu evidence thiếu, ghi UNKNOWN hoặc N/A với denominator rõ.

Không chấm toàn bộ câu chuyện từ một clip 8 giây.

### Hard gates

- Critical safety issue.
- Broken causal sequence.
- Object duplication hoặc unexplained teleport.
- Major contact failure.
- Unreadable required action.
- Incorrect reveal order.
- Invalid media delivery.
- Source integrity failure.
- Fabricated review evidence.

Điểm đẹp về hình ảnh không bù được hard-gate failure.

Không ép numeric thresholds thành bằng chứng audience validation.

---

## 23. FINDINGS AND ROOT-CAUSE ANALYSIS

Mỗi material finding cần:

- Finding ID.
- Trial ID.
- Source beat.
- Timestamp/frame locator.
- Observed issue.
- Evidence scope.
- Severity.
- Creative impact.
- Technical impact.
- Root-cause hypothesis.
- Confidence.
- Proposed correction.
- Responsible domain.

Responsible domains:

- SOURCE STORY.
- ADAPTATION.
- STORYBOARD.
- CHARACTER DESIGN.
- RIGGING.
- ANIMATION.
- OBJECT INTERACTION.
- MATERIAL.
- CAMERA.
- AUDIO.
- CAPTURE.
- RUNTIME.
- SAFETY.
- UNKNOWN.

Phân biệt observed behavior với root-cause hypothesis.

Không tự kết luận source story có vấn đề nếu animation chưa đủ tốt.

Không tự mở rộng shared runtime chỉ vì một film-local implementation chưa tốt.

Ghi rõ vấn đề nào có thể sửa trước full AV01 và vấn đề nào cần quay lại Kids Animation Lab.

---

## 24. PRODUCTION CALIBRATION

Thu thập dữ liệu thực tế:

- Character rig preparation.
- Asset preparation.
- Motion implementation.
- Contact implementation.
- Audio preparation.
- Capture time.
- Rendering wall-clock.
- Review effort.
- Failed attempts.
- Shared-code changes.
- Film-local changes.
- Resource usage.
- Remaining technical blockers.

Phân biệt:

- Active human effort.
- Agent elapsed execution.
- Rendering wall-clock.
- Token usage nếu có.
- Actual monetary cost nếu có evidence.

Không quy AI runtime thành human labor.

Không extrapolate hai clips thành chi phí chính xác của full 56-second production.

Chỉ tạo planning estimate có assumptions và uncertainty.

---

## 25. REGRESSION PROTECTION

Papercraft Studio phải tiếp tục phục vụ Narrative Channel.

Nếu có shared-code changes, kiểm tra relevant existing tests.

Đặc biệt:

- Profile compatibility.
- Character rig helpers.
- Object ownership.
- Timeline.
- Camera.
- Capture.
- Audio.
- Subtitle delivery.
- Media validation.
- Existing Narrative adapters.

Film-local AV01 code không được thay đổi behavior của unrelated historical films.

Không promote experimental assets hoặc motion helpers vào shared library khi chưa có evidence reuse.

Không rerender toàn bộ historical films nếu không cần thiết.

Ghi actual regression coverage.

---

## 26. DELIVERABLES

Ưu tiên một dossier nhỏ gọn.

Đề xuất:

`docs/kids-production/phase-01.3.2B-part1/`

Bao gồm:

- README.md
- frozen-inputs.json
- execution-authorization.json
- rig-and-motion-summary.md
- nonverbal-pipeline-validation.md
- motion-trials/
  - MT1/
  - MT2/
- findings-and-disposition.md
- regression-test-report.md
- production-calibration.md
- independent-review.md
- final-report.md
- full-AV01-readiness.md

Mỗi completed trial cần có:

- Actual MP4.
- Source and implementation bindings.
- Render settings.
- Technical QA.
- Output hash.
- Review findings.
- Resource usage.

Media lớn có thể nằm ở dedicated delivery directory theo repository policy.

Cung cấp exact path để người dùng mở và xem video.

Không chỉ cung cấp contact sheets.

Không chỉ cung cấp logs hoặc markdown.

Nếu trial không thể hoàn thành, bàn giao partial evidence cùng blocker thực tế; không tạo placeholder video để đạt deliverable count.

Không tạo hàng chục reports trùng lặp.

---

## 27. EXECUTION CHECKPOINTS

### Checkpoint 01 — Preflight

- Freeze inputs.
- Verify profile.
- Verify handoff.
- Verify art/storyboard revisions.
- Baseline tests.
- Authorization and resource cap.

### Checkpoint 02 — Rig and pipeline

- Film-local character rigs.
- Required performance controls.
- Contact anchors.
- Deterministic state checks.
- Non-verbal mux fixture.
- Relevant regression tests.

### Checkpoint 03 — MT1

- Motion blocking.
- Shell support.
- Cloth representation.
- Camera.
- Sound.
- Pre-capture validation.
- Actual trial render.
- Technical QA.

### Checkpoint 04 — MT2

- Leaf transfer.
- Mouth contact.
- Character reveal.
- Eye-line.
- Relevant body motion.
- Sound.
- Pre-capture validation.
- Actual trial render.
- Technical QA.

### Checkpoint 05 — Review and calibration

- Actual clip review.
- Independent review nếu khả dụng.
- Findings reconciliation.
- Regression.
- Resource accounting.
- Full AV01 readiness recommendation.

Không yêu cầu user approval sau mỗi thao tác nhỏ nằm trong scope.

Dừng khi chạm hard cap hoặc cần material change ngoài scope.

---

## 28. FINAL REPORT

Báo cáo cuối phải trả lời:

1. Hai trial clips có thực sự được tạo không?
2. Actual duration, resolution và fps là bao nhiêu?
3. Clover rig có hỗ trợ performance cần thiết không?
4. Tortoise locomotion có tự nhiên và nhất quán không?
5. Foot planting có hoạt động không?
6. Props có giữ đúng support khi rùa di chuyển không?
7. Cloth representation có phù hợp không?
8. Leaf transfer có visible contact không?
9. Clover recognition có đọc được không?
10. Camera có bảo toàn creative information không?
11. Non-verbal delivery có hoạt động không?
12. Audio có đồng bộ không?
13. Những kỹ thuật animation nào đã được kiểm chứng?
14. Những capabilities nào vẫn UNKNOWN?
15. Có cần shared runtime changes không?
16. Những issues nào cần sửa trước full AV01?
17. Có Narrative regression không?
18. Resource usage thực tế ra sao?
19. Có cần thêm revision launch không?
20. Có nên tiếp tục full AV01 production không?

Báo cáo có:

- Actual video paths.
- Key creative findings.
- Technical findings.
- Review evidence scopes.
- Test results.
- Unresolved blockers.
- Actual changed files.
- Commit SHA.
- Recommendation.

Không chỉ báo PASS hoặc FAIL mà thiếu evidence.

---

## 29. COMMIT STRATEGY

Tạo commits theo meaningful changes.

Ví dụ:

- research: bind AV01 motion validation inputs
- feat: implement film-local Clover and tortoise rigs
- fix: support nonverbal delivery without subtitle stream
- test: protect narrative and nonverbal delivery paths
- animation: implement AV01 tortoise motion and prop support trial
- animation: implement AV01 leaf interaction and reveal trial
- review: assess motion performance and production readiness

Không commit unrelated files.

Không thay đổi global skills.

Không sửa Kids Animation Lab.

Không force push.

Không commit generated media/cache không phù hợp repository policy.

Nếu video không được commit, bàn giao media path và exact manifest bindings.

---

## 30. STRICT CONSTRAINTS

- Không tạo thêm truyện mới.
- Không sửa frozen adaptation.
- Không đổi target audience5–7.
- Không chọn official series.
- Không tạo Art R6 diện rộng.
- Không tạo Storyboard R2 diện rộng nếu chưa có motion evidence.
- Không xây universal character rig.
- Không xây universal animal animation system.
- Không triển khai physics engine.
- Không triển khai cloth simulation engine.
- Không rewrite Papercraft runtime.
- Không xây automation platform.
- Không tạo hàng loạt agents hoặc skills.
- Không tạo fake subtitles hoặc narration.
- Không che motion defects bằng camera cuts.
- Không vượt launch cap.
- Không retry vô hạn.
- Không giả actual audiovisual review.
- Không giả audience validation.
- Không sản xuất full56-second AV01.
- Không sản xuất AV02 hoặc AV03.
- Không xuất bản video.
- Không tự bắt đầu Phase 01.3.2B Part 2.

---

## 31. FINAL VERDICT

Đưa ra verdict riêng cho:

### Clover Performance Rig

- VERIFIED FOR TESTED ACTIONS.
- PARTIAL.
- BLOCKED.

### Tortoise Performance Rig

- VERIFIED FOR TESTED ACTIONS.
- PARTIAL.
- BLOCKED.

### Non-verbal Delivery

- PASS.
- PARTIAL.
- BLOCKED.

### MT1 — Motion & Prop Support

- PASS.
- CONDITIONAL PASS.
- FAIL.
- INSUFFICIENT EVIDENCE.

### MT2 — Leaf Bite & Reveal

- PASS.
- CONDITIONAL PASS.
- FAIL.
- INSUFFICIENT EVIDENCE.

### Narrative Regression

- PASS WITH DECLARED COVERAGE.
- PARTIAL.
- REGRESSION FOUND.
- NOT_RUN.

### Full AV01 Production Readiness

- GO.
- CONDITIONAL GO.
- NO-GO.

Nếu motion trials đạt, chỉ đề xuất chuyển sang Part 2.

Không tự render full AV01.

**STOP CONDITION: Bàn giao hai actual motion trial clips hoặc partial results trung thực, cùng technical QA, actual audiovisual review, production calibration và findings. Commit các thay đổi hợp lệ. Dừng lại để người dùng trực tiếp xem video và quyết định bước tiếp theo.**