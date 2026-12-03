# Hai channel, một production runtime

## Quyết định

Giữ Film → shared runtime → pinned Papercraft/PaperKit/Three.js. Channel khác nhau ở creative intent và assets; chưa có bằng chứng cần fork renderer hoặc tạo agent/skill mới. Source evidence: `runtime/README.md`, `profiles/channels/{narrative,kids-animation}/profile.json`, `profiles/formats/`, `FLOW.md`, `studio/role-matrix.md`, `studio/skill-registry.md`.

|Layer|Narrative hiện hành|Kids / AV01 đề xuất|
|---|---|---|
|Channel profile|Adult18+, tiếng Việt, Cinematic Paper Documentary; restrained acting, narration-led|English, candidate Playful Paper Storybook, clear silhouettes/cause-effect, sparse effects; safety khóa riêng|
|Format|Cinematic story, source fidelity, measured narration cues|Kids story; entertainment-first; không chèn moral bài học vào AV01|
|Film configuration|Palette/location/voice có provenance|Exact5–7, nonverbal, sequence A1–A10; mọi override explicit|
|Film-local assets|Grounded occupation costumes, office/retail spaces|Clover fictional species, tortoise4 chân, picnic, cloth/leaf states|
|Creative guidance|Atmosphere, subtle gesture, longer source-led sequences|Anticipation/reaction, basket motivation, knowledge gap và visible bite/reveal/unloading|
|Shared runtime|Registry, primitives, rig basis, timing/math, ownership, camera, PCM/capture/validation|Dùng cùng helpers; không tự áp Narrative pose/camera/voice defaults|

Các channel hiện đều CANDIDATE. `visual.style` và `language` khóa ở channel; Kids khóa safety. DirectionB cần candidate channel-variant disposition riêng khi được chọn, không film override phá lock. Primary guidance band không tự tính intensity/speed/visuals. Renderer tham chiếu hiện chỉ tự áp một phần palette; creative profile không phải full renderer settings.

## Workflow và ownership sử dụng lại

|Stage|Dùng chung / điều chỉnh Kids|Logical owner và gate evidence|
|---|---|---|
|Story intake|Hash/source ledger/read disposition giữ nguyên; KAL intake thay Narrative Lab-specific intake|Director/pipeline; G1 source + quyền scope|
|Creative interpretation|Cinematic-adaptation/visual-storytelling bảo toàn cause; không ép narration|Adaptation; A1–A10 coverage + ambiguity disposition|
|Art / character|Cùng primitives/registry; hai still candidates và fictional species cần art choice|Art; provenance, silhouette, expression, contact anchors|
|Storyboard|storyboard-shot-design + continuity; không beat=shot|Storyboard/director; audience biết trước Clover, stable axis|
|Animatic|Action timing thay voice timing cho AV01|Editor/performance; real-speed readable gags, không giả measured voice|
|Assets / animation|Film-local rigs/props; timeline tuyệt đối, ownership events|Art/performance; matching tests/AV evidence tại G2|
|Audio|Sound owner làm ambience/effects/silence; không LucyLab/TTS cho AV01|Sound; licensed/provenanced cues, audition + nonverbal mux check|
|Render|Existing capture/session/receipts; adapter entrypoint riêng sau approval|Pipeline; input hashes, frame/decode/PCM checks G3|
|Review|film-quality-review; source + safety + actual media|Reviewer độc lập chỉ findings; director disposition; human G4|

Chín logical roles không cần chín agents. Coordinator sở hữu dossier2A và ghi self-review; independent reviewer nhận raw packet riêng. Không thay FLOW.md hoặc global roles. Khoảng trống hiện là **evidence và film-local implementation**, không chức danh: quadruped acting, contact geometry, cloth reveal, visual comedy comprehension, nonverbal delivery. Các trách nhiệm này thuộc art/performance/pipeline/sound/reviewer hiện có.

Stage A/G1 → shared assets/voice-or-action/performance/pilot G2 → render/edit/mix G3 → human G4 giữ nguyên. Không biến estimated56s thành measured timeline, không tạo narration giả để qua gate. Trước2B phải xác định source-unit read=false disposition cho nonverbal và giữ visual coverage riêng; compiler không kiểm toàn bộ coverage hình thay reviewer. Review readiness này không thay G2/G3/G4 production.

Narrative impact giới hạn resolver1.1.0: values/origins/locks/layers của profiles cũ giữ nguyên, metadata/hash mới khi re-resolve. Không sửa existing scenes/voice/media. Full tests chỉ bảo vệ fixtures hiện có, không chứng minh mọi historical movie pixel-identical hoặc mọi finish path phù hợp Kids.
