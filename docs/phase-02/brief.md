# PHASE 02 — REUSABLE PRODUCTION RUNTIME & MULTI-CHANNEL CREATIVE FOUNDATION

## 1. Mission

Repository:

https://github.com/khanhtran719/papercraft-studio

Baseline commit:

`e33e4c9debf86d5f9364786a4b588db61d67293f`

Upstream content studios:

- https://github.com/khanhtran719/narrative-lab
- https://github.com/khanhtran719/kids-animation-lab

Bạn là một hội đồng chuyên gia chịu trách nhiệm phát triển Papercraft Studio thành một phòng sản xuất phim hoạt hình AI có khả năng phục vụ nhiều kênh YouTube với các bản sắc sáng tạo khác nhau.

Hiện tại studio phục vụ hai kênh:

### Channel 01 — Narrative

Nguồn kịch bản: Narrative Lab.

Định hướng:

- Hành trình nghề nghiệp.
- Hành trình kinh doanh.
- Cuộc sống và sự trưởng thành.
- Những quyết định, sai lầm và đánh đổi.
- Kiến thức được truyền tải thông qua câu chuyện.
- Phim dài có narration và character-driven storytelling.

Visual reference hiện tại:

`films/nguoi-viet-phan-tiep-theo/pilot/`

FLAGSHIP-014 — Người viết phần tiếp theo.

Người dùng nhận xét Pilot 2 đã trông ổn hơn. Sử dụng đây làm tín hiệu định hướng sáng tạo, không tự diễn giải thành phê duyệt toàn bộ video hoặc quality gate.

### Channel 02 — Kids Animation

Nguồn kịch bản: Kids Animation Lab.

Định hướng:

- Original animated series.
- Phim hoạt hình tiếng Anh dành cho trẻ em.
- Các câu chuyện phù hợp độ tuổi.
- Nhân vật có tính nhận diện và có thể xuất hiện xuyên nhiều tập.
- Visual comedy.
- Adventure.
- Friendship.
- Emotional learning.
- Everyday discovery.
- Educational storytelling khi phù hợp.

Target age tổng thể từ 2–10 tuổi, nhưng phải phân biệt các nhóm độ tuổi trong từng series và episode.

Không thiết kế mọi nội dung thiếu nhi như thể toàn bộ trẻ em 2–10 tuổi có cùng khả năng nhận thức.

Đọc tài liệu research, series bible, creative guidelines và output contracts thực tế của Kids Animation Lab trước khi quyết định creative direction.

Không tự phát minh lại chiến lược nội dung mà Kids Animation Lab đã nghiên cứu.

### Core philosophy

> One Studio. Shared Production Technology. Multiple Creative Identities.

Papercraft Studio phải tái sử dụng công nghệ sản xuất, không ép tất cả kịch bản sử dụng cùng:

- Visual style.
- Character proportions.
- Color palette.
- Lighting.
- Camera language.
- Narration.
- Animation timing.
- Sound identity.
- Editing rhythm.

Mục tiêu Phase 02:

1. Giảm duplication giữa các bộ phim.
2. Xây dựng shared production runtime tối giản.
3. Hỗ trợ hai channel profiles độc lập.
4. Tách creative decisions khỏi technical implementation.
5. Cho phép sử dụng nhiều character styles trên cùng runtime.
6. Kiểm chứng khả năng tái sử dụng bằng production thực tế.
7. Giữ nguyên chất lượng và khả năng reproducibility của hai pilot hiện tại.

---

## 2. Operating Instructions

Trước khi bắt đầu:

1. Đọc và tuân thủ `~/.codex/AGENTS.md`.
2. Kiểm tra agents, skills và tools toàn cục khả dụng.
3. Đọc toàn bộ project-local AGENTS.md, FLOW.md và README.
4. Đọc Phase 01 và Phase 01.8 reports.
5. Đọc hồ sơ FLAGSHIP-014 pilot.
6. Audit source của hai pilot.
7. Kiểm tra vendor provenance.
8. Đọc các contract liên quan trong Narrative Lab.
9. Đọc research và current architecture của Kids Animation Lab.
10. Kiểm tra Git status, HEAD và working-tree changes.

Không tự ý sửa upstream repositories hoặc global configuration.

Không giả lập việc gọi agents.

Nếu runtime không hỗ trợ native named-role dispatch, sử dụng coordinator-direct kết hợp independent reviewer trong fresh execution context khi khả dụng.

Ghi nhận đúng execution mode.

Lập implementation plan rồi thực thi theo từng sub-phase. Không chỉ dừng ở báo cáo thiết kế.

---

## 3. Scope & Non-goals

### In scope

- Shared production runtime.
- Creative Profile System.
- Channel identity.
- Format profile.
- Series profile.
- Film/episode-specific creative configuration.
- Shared asset contracts.
- Character rig abstraction.
- Reusable action primitives.
- Camera utilities.
- Timeline compilation.
- Voice caching và audio processing.
- Capture và encoding utilities.
- Technical media verification.
- Multi-channel creative QA.
- Backward compatibility.
- Cross-channel production validation.

### Out of scope

- Viết lại Papercraft engine.
- Thay thế PaperKit hoặc Three.js.
- Xây dựng game engine.
- Phát triển web dashboard.
- Xây dựng distributed workflow engine.
- Thêm database hoặc microservices.
- AI-generated video integration.
- Tạo hàng trăm assets trước khi có use case.
- Xây dựng motion framework quá tổng quát.
- Sản xuất hàng loạt video dài.
- Thay thế Narrative Lab hoặc Kids Animation Lab.
- Nâng cấp toàn diện chất lượng đồ họa thuộc Phase 03.
- Thực thi các dịch vụ trả phí chưa được phép.

Ưu tiên code đơn giản, reusable có bằng chứng, dễ bảo trì và dễ sử dụng bởi AI agents.

Không abstract mọi thứ chỉ vì có thể abstract.

---

# 4. Phase 02.0 — Baseline Audit & Runtime Extraction Plan

Audit hai production implementations:

`films/validation-retail/pilot/`

`films/nguoi-viet-phan-tiep-theo/pilot/`

Phân tích từng thành phần:

- assets.js
- scene.js
- motion.mjs
- render.py
- finish.py
- verify_delivery.py
- Voice preparation.
- Audio generation.
- Timeline.
- Camera.
- Contact diagnostics.
- Capture manifests.
- Segment receipts.
- Delivery verification.

Phân loại code thành:

1. Upstream Papercraft functionality.
2. Generic reusable functionality.
3. Channel-specific creative functionality.
4. Series-specific functionality.
5. Film-specific implementation.
6. Temporary workarounds.
7. Duplicated technical logic.
8. Dead code hoặc historical-only code.

Với mỗi extraction candidate, ghi:

- Source files.
- Current implementations.
- Similarities.
- Differences.
- Reuse evidence.
- Proposed API.
- Dependencies.
- Migration risk.
- Required regression tests.
- Expected benefit.
- Reasons not to extract nếu có.

Không đánh giá mức duplication chỉ dựa trên số dòng giống nhau. Kiểm tra semantic duplication và responsibility boundaries.

### Baseline verification

Chạy các test hiện có:

- Studio Python tests.
- Historical Node reference tests.
- Retail motion tests.
- Retail voice-cache tests.
- FLAGSHIP-014 motion tests.
- Receipt mutation tests.
- Package and provenance checks.

Sử dụng các media hiện có nếu khả dụng để thu baseline hashes, frame counts, audio endpoints và contact samples.

Không render lại toàn bộ phim xưởng may.

Nếu baseline media không tồn tại hoặc môi trường không hỗ trợ renderer, ghi đúng limitation.

### Engineering follow-up

Kiểm chứng các findings:

- F12: Retail browser receipt thiếu current input-manifest binding và exact frame-set validation.
- F13: Scope binding giữa G1, G2, G3 và G4 có thể chưa đầy đủ.
- Gate evidence thuộc source, revision hoặc scope khác.
- Narration source-unit classification có thể làm mất nội dung cần đọc.

Tái hiện bằng negative tests trước khi sửa.

Không coi static suspicion là confirmed bug.

### Deliverables

- `docs/phase-02/baseline-audit.md`
- `docs/phase-02/runtime-extraction-plan.md`
- `docs/phase-02/duplication-analysis.md`
- `docs/phase-02/implementation-plan.md`
- `docs/phase-02/risk-register.md`
- Baseline test results.

Commit:

`audit(runtime): establish multi-channel production baseline`

---

# 5. Phase 02.1 — Creative Profile System

Đây là architectural foundation bắt buộc.

Thiết kế creative configuration theo hierarchy:

```text
Studio Defaults
    ↓
Channel Profile
    ↓
Format Profile
    ↓
Series Profile (optional)
    ↓
Film / Episode Creative Profile
    ↓
Scene-specific Creative Overrides
```

### 5.1. Studio Defaults

Chỉ chứa các nguyên tắc kỹ thuật chung:

- Supported render settings.
- Deterministic frame evaluation.
- Source integrity.
- Production state.
- Asset identity.
- Media verification.
- Continuity contracts.
- Dependency and provenance requirements.

Không đặt một bảng màu hoặc hình dạng nhân vật mặc định bắt buộc cho mọi kênh.

### 5.2. Channel Profile

Channel profile định nghĩa creative identity cấp kênh.

Required domains:

- Channel ID.
- Profile version.
- Audience.
- Language.
- Storytelling identity.
- Visual style.
- Character design language.
- Environment design language.
- Materials and textures.
- Color system.
- Lighting philosophy.
- Animation style.
- Camera language.
- Editing principles.
- Narration identity.
- Sound identity.
- Typography.
- Safety constraints.
- Quality requirements.
- Allowed creative variations.
- Locked identity elements.
- Reference artifacts.

### 5.3. Format Profile

Format profile định nghĩa cách sản xuất một loại video cụ thể.

Ví dụ:

- cinematic-story
- narrative-documentary
- dialogue-driven
- kids-story
- kids-adventure
- visual-comedy
- educational-story
- short-form

Chỉ triển khai những format thực sự cần cho hai kênh hiện tại.

Không tạo toàn bộ format catalog giả định.

### 5.4. Series Profile

Series profile đặc biệt quan trọng đối với Kids Animation.

Định nghĩa:

- Series identity.
- Target age band.
- Recurring characters.
- Character relationships.
- Canonical world.
- Recurring environments.
- Signature props.
- Character voice identity.
- Music motifs.
- Recurring visual elements.
- Episode continuity.
- Allowed costume variations.
- Allowed character development.
- Series-specific creative constraints.

Series Profile không thay thế canonical series bible của Kids Animation Lab.

Chỉ chứa hoặc tham chiếu những phần production cần sử dụng.

Đối với Narrative, series profile có thể không bắt buộc nếu mỗi phim sử dụng một nhóm nhân vật độc lập.

### 5.5. Film / Episode Creative Profile

Định nghĩa hướng sáng tạo riêng cho từng kịch bản.

Ví dụ:

```json
{
  "film_id": "FLAGSHIP-014",
  "channel_id": "narrative",
  "format_id": "cinematic-story",
  "series_id": null,
  "creative_direction": {
    "theme": "professional-growth",
    "mood": "reflective",
    "palette_variant": "muted-office",
    "performance_style": "naturalistic",
    "camera_style": "observational"
  }
}
```

Kids example chỉ mang tính minh họa:

```json
{
  "film_id": "KIDS-VALIDATION-001",
  "channel_id": "kids-animation",
  "format_id": "kids-story",
  "series_id": "approved-series-id",
  "creative_direction": {
    "target_age_band": "4-6",
    "language": "en",
    "mood": "playful",
    "performance_style": "expressive",
    "camera_style": "clear-action"
  }
}
```

Không coi series ID, age band hoặc creative choices trong ví dụ là quyết định canonical.

### 5.6. Profile resolution

Xây dựng lightweight profile resolver.

Yêu cầu:

- Deterministic resolution.
- Explicit precedence.
- Schema validation.
- Unknown field detection.
- Versioning.
- Profile inheritance.
- Explicit overrides.
- Locked fields.
- Conflict detection.
- Profile provenance.
- Effective profile snapshot.
- Content hash.
- Clear resolution report.

Không silent fallback sang Narrative khi channel profile bị thiếu.

Không để cấu hình Kids Animation vô tình kế thừa creative values dành cho người trưởng thành.

Scene override không được sửa:

- Canonical character identity.
- Target age safety constraints.
- Source fidelity.
- Locked channel identity.
- Series continuity.

Một production phải freeze effective profile trước khi bắt đầu asset production.

Profile thay đổi phải có impact analysis.

Không tự động invalidate toàn bộ media nếu chỉ thay đổi cấu hình không liên quan và dependency proof đầy đủ.

### Deliverables

- `studio/contracts/creative-profile.md`
- Profile schemas.
- Profile resolver.
- Resolution tests.
- Effective profile templates.
- Channel/series/film override examples.

Commit:

`feat(profiles): establish versioned multi-channel creative configuration`

---

# 6. Phase 02.2 — Narrative Channel Profile

Khởi tạo official channel profile:

`profiles/channels/narrative/`

Creative identity đề xuất:

**Cinematic Paper Documentary**

Sử dụng FLAGSHIP-014 Pilot 2 làm visual reference chính và Retail R5 làm reference bổ sung.

Không sao chép nguyên mọi màu sắc, camera hoặc asset của một pilot vào channel defaults.

Phân biệt:

- Những yếu tố tạo nhận diện kênh.
- Những yếu tố chỉ thuộc bối cảnh văn phòng.
- Những yếu tố chỉ thuộc cửa hàng.
- Những technical limitations không nên trở thành style rules.

### Visual direction

- Layered 2.5D papercraft characters.
- Three-dimensional paper environments.
- Textured paper materials.
- Muted colors.
- Earthy tones.
- Film-specific palette variants.
- Environmental storytelling.
- Grounded proportions.
- Naturalistic visual interpretation.
- Cinematic lighting.

Không bắt buộc mọi phim sử dụng màu nâu hoặc xanh teal.

Phim về vận tải, nhà hàng, lập trình, tài chính hoặc sản xuất có thể có palette variants riêng nhưng giữ cùng design language.

### Character performance

- Subtle emotional changes.
- Eye contact.
- Natural reactions.
- Occupation-specific actions.
- Purposeful body language.
- Deliberate pauses.
- Character-driven storytelling.

### Cinematography

- Motivated camera.
- Observational style.
- Meaningful reaction shots.
- Clear spatial continuity.
- Insert shots phục vụ kiến thức và hành động.
- Visual motifs.
- Không camera cycling.
- Không sử dụng zoom thay thế diễn xuất.

### Narration & sound

- Natural Vietnamese narration theo định hướng hiện tại.
- Voice identity có thể cấu hình.
- Giữ các lựa chọn voice đã được người dùng chấp nhận làm reference.
- Không coi trial TTS endpoint là provider thương mại đã được phê duyệt.
- Music tiết chế.
- Ambience phù hợp từng môi trường.
- Sound effects phục vụ câu chuyện.

### Narrative-specific QA

Kiểm tra:

- Story fidelity.
- Financial and occupational facts.
- Character motivation.
- Visual causality.
- Emotional progression.
- Educational information density.
- Meaningful ending.
- Không thêm kết luận kinh doanh không có trong source.

### Deliverables

- `profiles/channels/narrative/profile.json`
- `profiles/channels/narrative/creative-bible.md`
- Visual style references.
- Palette variants.
- Character design guidance.
- Cinematography guidance.
- Narration and sound identity.
- Narrative quality checklist.

Không tuyên bố channel creative identity đã được final-approved nếu người dùng mới chỉ nhận xét một pilot trông ổn hơn.

---

# 7. Phase 02.3 — Kids Animation Channel Profile

Khởi tạo:

`profiles/channels/kids-animation/`

### 7.1. Research-first approach

Trước khi thiết kế Kids profile, đọc:

- Kids Animation Lab research.
- Audience segmentation.
- Existing creative guidelines.
- Story development workflow.
- Series development guidelines.
- Character/world bible.
- Output contracts.
- Age-appropriate storytelling criteria.
- Các kết quả phân tích tác phẩm và recommendation hiện có.

Ghi rõ tài liệu nào đã được sử dụng, version/hash và giới hạn nếu source chưa khả dụng.

Không áp dụng toàn bộ narrative-documentary style cho nội dung thiếu nhi.

### 7.2. Age-band system

Hỗ trợ tối thiểu ba nhóm cấu hình:

| Age band | Creative considerations |
|---|---|
| 2–3 | Hành động trực quan, đơn giản, dễ theo dõi, ít chi tiết gây nhiễu |
| 4–6 | Visual comedy, mục tiêu rõ, nhân vật biểu cảm, tình huống dễ hiểu |
| 7–10 | Cốt truyện phức tạp hơn, adventure, dialogue, giải quyết vấn đề |

Đây là production segmentation ban đầu, phải được đối chiếu research của Kids Animation Lab.

Không áp đặt video duration, shot duration hoặc tốc độ dựng giống nhau cho mọi age band.

### 7.3. Visual direction

Khởi tạo hướng sáng tạo có thể tùy chỉnh:

**Playful Paper Storybook**

- Rounded visual language.
- Friendly shapes.
- Distinct silhouettes.
- Readable facial expressions.
- Clear foreground/background separation.
- Bright but controlled colors.
- Soft paper textures.
- Whimsical environments.
- Character-friendly scale.
- Readable action staging.

Không mặc định mọi series phải sử dụng động vật hoặc màu pastel.

Character species, world design và art style phải đến từ series bible hoặc creative brief đã được chọn.

### 7.4. Character & animation principles

- Clear anticipation.
- Readable action.
- Expressive reaction.
- Follow-through.
- Exaggeration khi phù hợp.
- Visual comedy timing.
- Clear emotional signals.
- Distinct character personalities.
- Safe physical interactions.
- Easy-to-understand cause and effect.

Các animation primitives dùng chung với Narrative nhưng timing, amplitude và expression style khác nhau.

Ví dụ:

Narrative surprised reaction:

- Small head movement.
- Eyebrow change.
- Brief pause.

Kids surprised reaction:

- Stronger expression.
- Clear anticipation/reaction.
- Larger readable gesture.

Không ép exaggerated animation vào mọi cảnh thiếu nhi.

### 7.5. Camera & editing

- Clear action framing.
- Easy spatial orientation.
- Focused visual hierarchy.
- Avoid excessive visual clutter.
- Avoid unnecessarily fast camera motion.
- Avoid excessive cutting.
- Repetition when it supports comprehension.
- Age-appropriate pacing.
- Visual payoff.

Không mặc định trẻ em cần màu sắc chói, âm thanh lớn hoặc chuyển cảnh liên tục.

### 7.6. Sound & voice

Hỗ trợ:

- English narration.
- Character dialogue.
- Narration-led episodes.
- Dialogue-driven episodes.
- Non-verbal storytelling khi series yêu cầu.
- Distinct recurring character voices.
- Pronunciation consistency.
- Playful sound effects.
- Appropriate music.
- Intelligibility.

Voice provider phải có provenance và quyền sử dụng phù hợp.

Không tự clone giọng người thật hoặc sử dụng dịch vụ trả phí khi chưa được phép.

### 7.7. Child-appropriate production QA

Xây dựng checklist riêng:

- Target age suitability.
- Visual comprehension.
- Emotional clarity.
- Character friendliness.
- Narrative simplicity phù hợp age band.
- Safe behavior portrayal.
- Không khuyến khích bắt chước hành động nguy hiểm.
- Không gây sợ hãi không phù hợp độ tuổi.
- Không sexualized content.
- Không exploitative manipulation.
- Không excessive sensory stimulation.
- Không inappropriate advertising integration.
- Language suitability.
- Accessibility considerations.
- Originality và IP provenance.

Các tiêu chí pháp lý và platform policies có thể thay đổi. Nếu đánh giá khả năng phát hành thương mại, phải kiểm tra nguồn chính thức hiện hành thay vì dựa trên giả định.

Không tuyên bố studio đã đạt compliance chỉ vì có checklist.

### 7.8. Series continuity

Tạo contract cho recurring cast và world:

- Stable character identity.
- Character design version.
- Front/rear/side appearance.
- Height and proportions.
- Signature colors.
- Character voice.
- Personality.
- Canonical relationships.
- Recurring locations.
- Hero props.
- Costume variants.
- Episode-specific changes.

Không thay đổi nhận diện nhân vật giữa các episode một cách ngẫu nhiên.

### Deliverables

- `profiles/channels/kids-animation/profile.json`
- `profiles/channels/kids-animation/creative-bible.md`
- Age-band profiles.
- Series production profile template.
- Character continuity template.
- Kids-specific QA checklist.
- Research mapping report.
- Creative assumptions register.

Profile ban đầu phải ghi trạng thái DRAFT hoặc CANDIDATE nếu chưa có user-approved visual reference.

Commit:

`feat(channels): establish narrative and kids animation creative identities`

---

# 8. Phase 02.4 — Shared Asset Runtime & Character Rig

Trích tách các thành phần reusable đã được chứng minh trong hai pilot.

### Shared asset runtime

Hỗ trợ:

- Asset registry.
- Asset ID.
- Asset version.
- Asset provenance.
- Material reference.
- Geometry reference.
- Instance identity.
- Scale.
- Coordinate system.
- Asset dependencies.
- Asset variants.
- Contact anchors.
- Asset compatibility.

### Character rig

Tận dụng kỹ thuật hiện tại:

- Layered paper characters.
- Front/rear appearance.
- Body yaw.
- Head yaw and tilt.
- Facial expression channels.
- Arms and legs.
- Hand anchors.
- Prop contact.
- Stable identity.
- Deterministic pose application.

Rig phải hỗ trợ cấu hình khác nhau:

Narrative:

- Grounded human proportions.
- Subtle gestures.
- Naturalistic silhouette.

Kids Animation:

- Stylized proportions.
- Rounded silhouettes.
- Expressive facial features.
- Larger readable gestures.
- Character-specific variants.

Không hardcode:

- Số lượng nhân vật.
- Tỷ lệ đầu/thân.
- Human anatomy cho mọi character.
- Tên An hoặc Minh.
- Một bộ trang phục.
- Một material palette.
- Một default emotional style.

Chỉ hỗ trợ character types có use case thực tế.

Không xây dựng generic creature rig hoặc full IK framework nếu chưa cần.

### Asset reuse levels

Phân biệt:

1. Technical primitive reuse.
2. Material/template reuse.
3. Channel asset reuse.
4. Series asset reuse.
5. Film-local asset.

Không tự promote mọi asset từ phim thử nghiệm vào shared library.

Promotion cần:

- Provenance.
- Version.
- Reuse evidence.
- Compatibility.
- QA.
- Known limitations.

### Deliverables

- Shared asset utilities.
- Character rig API.
- Film-local adapter examples.
- Character pose test cards.
- Front/rear orientation tests.
- Contact-anchor tests.
- Documentation.

Commit:

`feat(runtime): extract reusable assets and configurable paper character rigs`

---

# 9. Phase 02.5 — Motion System & Timeline Compiler

### 9.1. Absolute-frame action evaluation

Trích tách các utilities hiện có:

- Clamp.
- Interpolation.
- Easing.
- Local-to-world transform.
- Pose blending.
- Frame ranges.
- Action phases.
- Deterministic frame seeking.

Mỗi action có:

- Action ID.
- Actor ID.
- Start frame.
- End frame.
- Parameters.
- Entry state.
- Exit state.
- Dependencies.
- Contact events.
- Prop ownership changes.
- Blend behavior.

Camera cut không được reset action.

### 9.2. Reusable action primitives

Ưu tiên các primitives đã có bằng chứng sử dụng:

- Turn.
- Look.
- Reach.
- Hold.
- Withdraw.
- Point.
- Pick up.
- Put down.
- Hand over.
- Walk.
- React.
- Idle.
- Simple object interaction.

Không xây dựng hàng chục animation primitives chưa có use case.

Mỗi primitive hỗ trợ parameters cho:

- Duration.
- Intensity.
- Timing.
- Direction.
- Expression.
- Easing.
- Contact target.

Narrative và Kids có thể sử dụng cùng primitive nhưng khác motion profiles.

Ví dụ:

```text
Action: react-surprised

Narrative:
  intensity: subtle
  duration: naturalistic
  expression: restrained

Kids:
  intensity: expressive
  duration: readable
  expression: exaggerated-if-appropriate
```

Đây là conceptual example, không bắt buộc API triển khai giống hệt.

### 9.3. Timeline compiler

Pipeline:

```text
Source
    → Narration cues
    → Measured audio
    → Cue frame ranges
    → Shot frame ranges
    → Action ranges
    → Camera ranges
    → Final production timeline
```

Hỗ trợ:

- Narration-led.
- Dialogue-led.
- Silent/non-verbal scenes.
- Multiple character voices khi cần.
- Intentional silence.
- Audio-driven timing.
- Action-driven timing.
- Mixed timing.

Không giả định mọi video có narration liên tục.

Đặc biệt Kids Animation có thể có hành động dẫn dắt câu chuyện thay vì lời kể dẫn dắt mọi shot.

### Required invariants

- No missing frames.
- No overlapping shot ranges ngoài transition hợp lệ.
- Stable action continuity.
- Correct cue order.
- Deterministic seek.
- Correct prop ownership.
- Frame-exact endpoints.
- Estimated timing khác measured timing.
- Không tự speed-up audio để đạt duration target.

### Deliverables

- Shared motion utilities.
- Action contracts.
- Small reusable action library.
- Timeline compiler.
- Tests.
- Retail/office adapters.

Commit:

`feat(runtime): extract absolute-frame actions and timeline compilation`

---

# 10. Phase 02.6 — Camera & Cinematography Runtime

Tách technical camera implementation khỏi artistic camera decisions.

Shared runtime hỗ trợ:

- Camera position.
- Look-at target.
- Field of view.
- Shot boundaries.
- Camera interpolation.
- Camera movement.
- Cut.
- Hold.
- Push in.
- Pull back.
- Pan.
- Track.
- Optional transition primitives.

Creative profile điều khiển:

- Camera movement intensity.
- Typical shot language.
- Composition principles.
- Perspective choices.
- Visual focus.
- Movement restrictions.
- Age-appropriate viewing constraints.

Film-specific storyboard vẫn quyết định camera cụ thể cho từng shot.

Không dùng channel profile để tự động chọn camera theo round-robin.

### Camera QA

Kiểm tra:

- Subject visibility.
- Occlusion risk.
- Screen direction.
- Eyeline.
- Contact visibility.
- Readability of important props.
- Action continuity across cuts.
- Camera path determinism.

Dùng test cards hoặc rendered sample frames cho những điều không thể chứng minh bằng numeric validation.

Không tuyên bố tự động phát hiện toàn bộ lỗi bố cục điện ảnh.

Commit:

`feat(runtime): introduce profile-aware camera and shot utilities`

---

# 11. Phase 02.7 — Shared Voice & Audio Pipeline

Trích tách reusable components:

- Voice provider interface.
- Voice configuration.
- Narration cue preparation.
- Speech cache.
- Cache identity.
- Provider provenance.
- Audio hash verification.
- PCM duration measurement.
- Pause policy.
- Audio assembly.
- Subtitle generation.
- Music/ambience/SFX stems.
- Mixing.
- Loudness checks.
- Audio endpoint validation.

Cache key phải phản ánh toàn bộ inputs có tác động tới output:

- Text.
- Language.
- Provider.
- Voice identity.
- Model/version khi có.
- Speaking rate.
- Pitch.
- Processing settings.
- Relevant pronunciation configuration.

Không tái sử dụng WAV chỉ vì filename giống nhau.

### Channel differences

Narrative:

- Narrator identity.
- Vietnamese pronunciation.
- Numbers and professional terminology.
- Long-form narration.

Kids Animation:

- English.
- Character voices.
- Dialogue.
- Reactions.
- Non-verbal audio cues.
- Age-appropriate speech delivery.

Provider adapter không được hardcode một giọng hoặc một ngôn ngữ.

Không cần tích hợp nhiều provider nếu chưa có use case hoặc authorization.

Trial TTS provider phải được đánh dấu đúng trạng thái. Không tự tuyên bố commercial-ready.

### Deliverables

- Shared audio utilities.
- Voice-cache implementation.
- Provider contracts.
- Existing provider adapters nếu hợp lệ.
- Audio assembly tests.
- Cache mutation tests.
- Subtitle synchronization tests.

Commit:

`feat(audio): extract channel-independent voice and audio production pipeline`

---

# 12. Phase 02.8 — Shared Capture, Encoding & Media Verification

Trích tách logic thực tế từ hai pilot.

Shared components:

- Capture input manifest.
- Browser receipt.
- Expected frame-set calculation.
- Segment receipt.
- Capture recovery.
- Frame integrity.
- Post-input manifest.
- Encoding.
- Audio/video mux.
- Subtitle verification.
- Full decode.
- PTS verification.
- Encoded keyframe extraction.
- Contact sheet generation.
- Delivery manifest.
- Media hashes.

Giữ nguyên upstream harness và capture implementation nếu phù hợp.

Không xây renderer mới.

### Evidence binding

Bắt buộc:

- Exact source snapshot.
- Effective creative profile hash.
- Current production revision.
- Current input manifest.
- Exact expected frame set.
- Render output.
- Post-production inputs.
- Delivery hash.

Reject:

- Stale browser receipts.
- Missing frame samples.
- Duplicate samples.
- Reordered samples.
- Segment thuộc revision khác.
- Delivery verification thuộc file khác.
- Profile thay đổi nhưng sử dụng evidence cũ.
- Quality gate mở rộng scope trái phép.

### Technical QA

Technical invariants dùng chung giữa hai kênh.

Creative QA phải sử dụng channel-specific criteria.

Không coi technical PASS là bằng chứng video hay.

Commit:

`feat(runtime): consolidate deterministic capture and delivery verification`

---

# 13. Phase 02.9 — Studio Workflow & Agent Integration

Cập nhật agents và skills hiện tại để sử dụng shared runtime và creative profiles.

Không tạo một nhóm agents mới cho mỗi channel.

### Director

Nhận:

- Channel profile.
- Format profile.
- Series profile.
- Film-specific creative direction.
- Source context.
- Constraints.
- Effective profile snapshot.

Chịu trách nhiệm bảo vệ creative identity và điều phối production.

### Adaptation

Chuyển thể source phù hợp với audience, format và series.

Không sửa canonical script trái quyền.

### Art & Performance

Sử dụng profile để quyết định:

- Character proportions.
- Materials.
- Palette.
- Expression.
- Motion style.
- Environment.
- Asset reuse.

### Storyboard & Editor

Sử dụng:

- Channel camera language.
- Audience requirements.
- Visual clarity.
- Story rhythm.
- Film-specific emotional arc.

### Narration & Sound

Sử dụng:

- Language.
- Voice identity.
- Dialogue/narration mode.
- Sound identity.
- Age-band requirements.

### Pipeline Engineer

Sử dụng shared runtime.

Không sao chép runtime implementation vào mỗi film nếu utilities hiện tại đã đáp ứng.

### Reviewer

Kiểm tra theo ba lớp:

1. Shared technical quality.
2. Channel-specific creative quality.
3. Film/episode-specific storytelling quality.

Đối với Kids, thêm age suitability và series continuity.

Đối với Narrative, thêm factual integrity và character-driven storytelling.

### Knowledge loading

Agents chỉ tải:

- Skills phù hợp task.
- Effective profile.
- Required upstream context.
- Relevant artifacts.

Không tải toàn bộ repository cho mỗi task nhỏ.

Giảm review token usage bằng scoped review và dependency-aware recheck.

Không giảm context tới mức reviewer thiếu bằng chứng để phát hiện lỗi.

Commit:

`feat(studio): integrate creative profiles and shared runtime into production workflow`

---

# 14. Target Repository Structure

Đây là cấu trúc định hướng, không bắt buộc tạo mọi thư mục nếu chưa có implementation.

```text
papercraft-studio/
├── .codex/
├── .agents/
├── studio/
│   ├── contracts/
│   ├── workflows/
│   ├── quality-gates/
│   └── rubrics/
│
├── profiles/
│   ├── channels/
│   │   ├── narrative/
│   │   └── kids-animation/
│   ├── formats/
│   └── schemas/
│
├── runtime/
│   ├── profiles/
│   ├── assets/
│   ├── characters/
│   ├── animation/
│   ├── camera/
│   ├── timeline/
│   ├── audio/
│   ├── capture/
│   └── validation/
│
├── library/
│   ├── shared/
│   └── channels/
│       ├── narrative/
│       └── kids-animation/
│
├── channels/
│   ├── narrative/
│   └── kids-animation/
│       └── series/
│
├── integrations/
│   ├── narrative-lab/
│   └── kids-animation-lab/
│
├── films/
│   ├── validation-retail/
│   └── nguoi-viet-phan-tiep-theo/
│
├── scripts/
├── tests/
├── docs/
└── vendor/
```

Không di chuyển toàn bộ historical films chỉ để khớp folder structure.

Không tạo breaking changes không cần thiết.

Giải thích trách nhiệm khác nhau giữa:

- profiles/
- channels/
- library/
- runtime/
- films/

Chỉ tạo `channels/` nếu có dữ liệu vận hành hoặc series registry thực tế cần lưu, không duplicate profile definitions.

---

# 15. Phase 02.10 — Backward Compatibility & Migration

Chuyển hai pilot hiện tại sang shared runtime ở phạm vi phù hợp.

### Migration A — Retail R5

Yêu cầu:

- Giữ historical delivery.
- Không thay đổi canonical source.
- Không thay đổi visual identity đã có.
- Giữ character identity.
- Giữ measured narration.
- Giữ shot timing và action continuity nếu không có lý do sửa.
- Sử dụng shared receipt verification.

### Migration B — FLAGSHIP-014 R2

Yêu cầu:

- Giữ nguyên creative treatment.
- Giữ scene-specific assets.
- Giữ camera decisions.
- Giữ timeline.
- Giữ voice identity.
- Sử dụng shared motion, camera, audio và capture utilities phù hợp.

Không sửa artwork hoặc creative decisions chỉ để chứng minh runtime mới.

### Regression verification

So sánh:

- Source hashes.
- Effective profile.
- Frame count.
- Cue timings.
- Shot boundaries.
- Action positions.
- Contact anchors.
- Prop ownership.
- Audio sample counts.
- Rendered keyframes.
- Delivery technical QA.

Ưu tiên exact equivalence khi môi trường deterministic cho phép.

Nếu pixel equivalence không khả thi giữa môi trường khác nhau, định nghĩa tolerance và ghi rõ phương pháp so sánh.

Không overwrite historical MP4.

Không tuyên bố migration equivalent nếu chỉ test code mà chưa kiểm tra relevant rendering outputs.

Commit:

`refactor(pilots): migrate existing production paths onto shared runtime`

---

# 16. Phase 02.11 — Multi-Channel Forward Validation

Đây là acceptance test quan trọng nhất.

Không đóng Phase 02 chỉ vì đã tạo shared modules.

## Validation A — Narrative

Sử dụng FLAGSHIP-014 Pilot 2.

Mục đích:

- Kiểm tra backward compatibility.
- Kiểm tra Narrative creative profile.
- Kiểm tra shared runtime.
- Xác định lượng film-specific implementation còn lại.
- Kiểm tra giữ đúng visual identity.

Không cần sản xuất một phim Narrative dài mới.

## Validation B — Kids Animation

Sử dụng một kịch bản hoặc sequence thực tế từ Kids Animation Lab.

Ưu tiên một original series hoặc creative concept đã qua các bước phát triển phù hợp.

Không tự tạo lại toàn bộ script nếu upstream đã cung cấp.

Không sử dụng nhân vật có bản quyền không được phép.

Nếu Kids Animation Lab chưa có production-approved script, chỉ tạo một experimental validation fixture khi người dùng cho phép và ghi rõ non-canonical.

### Kids test card

Trước khi render sequence, tạo:

- Character design sheet.
- Front/rear/side test.
- Expression sheet.
- Environment board.
- Palette test.
- Lighting test.
- Motion style comparison.
- Representative camera compositions.

Tối đa hai visual direction candidates nếu creative direction chưa được chốt.

Mục tiêu là kiểm tra studio có thể tạo visual identity khác Narrative bằng cùng runtime.

Không mặc định visual direction mới là final-approved.

### Kids pilot

Target scope:

- Một sequence hoàn chỉnh.
- Khoảng 30–60 giây, có thể thay đổi theo source và age band.
- Có tối thiểu hai character interactions nếu phù hợp source.
- Có meaningful action.
- Có emotional progression hoặc visual payoff.
- Có camera continuity.
- Có sound.
- Có narration/dialogue nếu source yêu cầu.

Không ép narration vào sequence được thiết kế non-verbal.

Không dùng lại nhân vật An hoặc Minh rồi đổi màu để gọi là Kids Animation.

### Required comparison

So sánh hai channels theo:

| Domain | Narrative | Kids Animation |
|---|---|---|
| Runtime | Shared | Shared |
| Character rig primitives | Shared where applicable | Shared where applicable |
| Character design | Channel/film-specific | Channel/series-specific |
| Materials | Configurable | Configurable |
| Palette | Narrative identity | Kids identity |
| Performance | Naturalistic | Age/series-appropriate |
| Camera language | Story-specific | Age/series-appropriate |
| Audio | Narrative voice identity | Series voice/sound identity |
| Technical QA | Shared | Shared |
| Creative QA | Narrative rubric | Kids rubric |

### Validation objective

Chứng minh:

- Thêm channel mới không yêu cầu viết lại engine.
- Khác biệt visual style không yêu cầu fork runtime.
- Shared utilities có thể phục vụ hai dạng phim.
- Profile resolution ảnh hưởng thực tế tới production.
- Kids-specific constraints không bị bỏ qua.
- Narrative không bị thay đổi bởi Kids configuration.

Ghi nhận trung thực nếu validation chỉ đạt technical execution nhưng chưa đạt creative acceptance.

Commit:

`test(production): validate shared runtime across narrative and kids animation`

---

# 17. Test Strategy

Tối thiểu kiểm tra:

| ID | Scenario |
|---|---|
| T01 | Resolve Narrative profile |
| T02 | Resolve Kids Animation profile |
| T03 | Unknown channel bị reject |
| T04 | Invalid profile version bị reject |
| T05 | Film override vi phạm locked field |
| T06 | Profile resolution deterministic |
| T07 | Profile thay đổi làm stale evidence liên quan |
| T08 | Hai channels không leak creative settings |
| T09 | Kids age-band constraints được áp dụng |
| T10 | Recurring character identity xuyên episode |
| T11 | Shared rig hỗ trợ hai character styles |
| T12 | Front/rear orientation |
| T13 | Action clock xuyên camera cut |
| T14 | Prop ownership không bị reset |
| T15 | Deterministic frame seek |
| T16 | Narration-driven timeline |
| T17 | Non-verbal action-driven timeline |
| T18 | Multiple dialogue cues |
| T19 | Voice cache key thay đổi đúng inputs |
| T20 | Voice cache stale output bị reject |
| T21 | Source cue order |
| T22 | Missing/duplicate frame samples |
| T23 | Stale browser receipt |
| T24 | Stale capture segment |
| T25 | Post-input manifest mutation |
| T26 | Audio/video endpoint verification |
| T27 | G1–G4 scope mismatch |
| T28 | Pilot authorization không cấp full production |
| T29 | Historical delivery không bị overwrite |
| T30 | Migrated pilot regression |

Không giới hạn test suite ở đúng 30 tests. Bổ sung tests theo failure modes phát hiện thực tế.

Tách:

- Unit tests.
- Contract tests.
- Integration tests.
- Regression tests.
- Render smoke tests.
- Media verification.
- Creative assessment.
- Human acceptance.

Không dùng mechanical tests thay cho creative quality review.

---

# 18. Production Efficiency Measurement

Đo thực tế trước và sau migration.

### Technical metrics

- Render wall time.
- Post-processing wall time.
- Voice cache hit rate.
- Frame capture throughput.
- CPU/resource usage.
- Number of rerendered segments.
- Number of reused runtime modules.

### Engineering metrics

- Semantic code duplication.
- Film-local source size.
- Number of film-specific adapters.
- New technical code required.
- Number of reusable actions.
- Number of reusable assets.
- Number of changes required để hỗ trợ channel mới.

### Creative production metrics

- Adaptation time.
- Storyboard authoring time.
- Asset preparation time.
- Animation authoring time.
- Camera adjustment time.
- Review time.
- Revision count.
- Time spent on creative versus technical tasks.

### AI orchestration metrics

- Agent invocations.
- Successful reviewer runs.
- Failed reviewer runs.
- Input/output usage nếu được expose.
- Review scope.
- Recheck scope.
- Process wall time.

Không tự suy token usage thành monetary cost.

Không dùng mtime hoặc thời gian giữa các commit để giả lập active authoring time.

Nếu không đo được, ghi NOT_MEASURED.

Không đặt mục tiêu giảm code hoặc thời gian rồi chỉnh cách đo để đạt KPI.

---

# 19. Git & Change Management

Thực hiện từng sub-phase.

Sau mỗi sub-phase:

1. Review implementation.
2. Chạy relevant tests.
3. Kiểm tra scope.
4. Kiểm tra regressions.
5. Cập nhật findings.
6. Ghi limitations.
7. Commit riêng.

Không commit:

- Large MP4.
- WAV/MP3 caches.
- Credentials.
- Tokens.
- Temporary render files.
- Large generated artifacts không cần thiết.

Không sửa vendor provenance để tests pass.

Không xóa historical evidence.

Không push hoặc merge nếu chưa được yêu cầu.

Nếu cần lưu media ngoài Git, sử dụng đường dẫn được người dùng cho phép và ghi delivery manifest.

---

# 20. Phase 02 Acceptance Criteria

## Shared runtime

- Có các module dùng chung thực sự được thực thi.
- Hai pilot hiện tại sử dụng shared components ở phạm vi migration.
- Code duplication giảm hoặc các extraction chưa thực hiện có lý do hợp lý.
- Không xây engine mới.
- Không có unnecessary framework abstraction.

## Creative Profile System

- Hai channel profiles độc lập.
- Effective profile resolution deterministic.
- Profile version/hash được bind vào production artifacts.
- Series profile được hỗ trợ.
- Film-specific override được hỗ trợ.
- Locked identity và safety constraints được bảo vệ.
- Không silent fallback.
- Không cross-channel configuration leakage.

## Narrative

- Giữ visual identity của pilot reference.
- Không regress source fidelity.
- Không áp đặt palette của Kids.
- Không thay đổi artwork ngoài scope.

## Kids Animation

- Sử dụng upstream research/context phù hợp.
- Có creative identity riêng.
- Có age-band configuration.
- Có recurring character/series continuity contract.
- Có kids-specific QA.
- Có rendered test card nếu runtime khả dụng.
- Có pilot validation nếu source và quyền production phù hợp.

## Technical quality

- Baseline regression pass.
- Profile validation pass.
- Shared runtime tests pass.
- Manifest and receipt binding pass.
- Scope validation pass.
- Media verification có evidence phù hợp.

## Creative quality

- Technical PASS không thay thế creative review.
- Không chấm actual animation nếu chỉ có stills.
- Không chấm actual voice nếu chưa nghe audio.
- Không chấm emotional impact nếu chưa có bằng chứng xem phù hợp.
- Human acceptance phải gắn đúng delivery revision.
- Kids profile chưa duyệt giữ trạng thái candidate.

## Final disposition

Sử dụng:

- COMPLETE
- COMPLETE_WITH_LIMITATIONS
- PARTIAL
- HOLD
- BLOCKED

Phân biệt engineering foundation completion và channel creative acceptance.

Không tự động chọn COMPLETE khi chưa có cross-channel production evidence.

---

# 21. Final Report & Handover

Tạo:

`docs/phase-02/`

Báo cáo tối thiểu:

- executive-summary.md
- baseline-audit.md
- implementation-plan.md
- architecture-review.md
- runtime-extraction-report.md
- creative-profile-review.md
- narrative-channel-review.md
- kids-channel-review.md
- upstream-research-mapping.md
- migration-report.md
- cross-channel-validation.md
- production-efficiency-report.md
- test-results.json
- findings-register.json
- acceptance-report.md
- phase-03-recommendations.md
- commit-log.md
- evidence-manifest.json

Bàn giao các preview/media hợp lệ:

- Narrative migration comparison.
- Kids character sheet.
- Kids expression sheet.
- Kids environment preview.
- Kids motion test.
- Kids pilot nếu thực hiện được.
- Contact sheets.
- Technical QA reports.
- Creative review.
- Revision evidence.

Executive summary phải trả lời:

1. Shared runtime đã giải quyết vấn đề duplication nào?
2. Có bao nhiêu thành phần thực sự được tái sử dụng?
3. Hai channels khác nhau về creative identity như thế nào?
4. Profile đã ảnh hưởng thực tế vào production ra sao?
5. Có giữ được chất lượng của pilot cũ không?
6. Kids Animation sử dụng chung runtime đến mức nào?
7. Những gì vẫn cần code riêng?
8. Việc tạo video mới có đơn giản hơn không?
9. Còn bottlenecks nào?
10. Phase 03 nên tập trung vào đâu?

Tạo reviewer ZIP nhỏ nếu cần, không bao gồm large media hoặc secrets.

---

# 22. Execution Order

Thực hiện theo thứ tự:

- 02.0 — Baseline & Extraction Audit.
- 02.1 — Creative Profile System.
- 02.2 — Narrative Channel.
- 02.3 — Kids Animation Channel.
- 02.4 — Assets & Character Rig.
- 02.5 — Motion & Timeline.
- 02.6 — Camera Runtime.
- 02.7 — Voice & Audio.
- 02.8 — Capture & Verification.
- 02.9 — Agent & Workflow Integration.
- 02.10 — Migration & Regression.
- 02.11 — Multi-Channel Forward Validation.
- Final Review & Handover.

Các sub-phase có thể điều chỉnh implementation order nếu dependency analysis chứng minh cần thiết, nhưng không bỏ acceptance criteria hoặc mở rộng scope tùy ý.

Không bắt đầu Phase 03.

Nguyên tắc cuối cùng:

Papercraft Studio không phải một phong cách hoạt hình.

Papercraft Studio là một hệ thống sản xuất có khả năng thực hiện nhiều phong cách hoạt hình, phục vụ nhiều đối tượng người xem, trên một nền tảng kỹ thuật được chia sẻ.

Bắt đầu Phase 02 ngay bây giờ.
