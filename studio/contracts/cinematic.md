# Cinematic authoring contracts v2

Hierarchy: Film → Chapter → Sequence → Scene → Narrative Beat → Shot → Action. Stable IDs không gắn vị trí array hoặc camera choice. Source units là đoạn/heading có line/hash; không mặc định unit=beat=scene. Phân tích tạo hierarchy trước, mapping về units giữ traceability.

`cinematic.json` là bundle authoring máy kiểm; các beat-map/shot-list/continuity/camera files là handoff views có dependency tới bundle. Không phải renderer format. `schema_version: 2`, `source_sha256`, `detail_scope: representative|full-film`, `source_units`, `chapters`, `sequences`, `scenes`, `beats`, `characters`, `environments`, `props`, `cues`, `actions`, `shots`, `coverage_exclusions`.

## Source units và hierarchy

Unit: id, chapter_id (null cho framing), line_start/end inclusive 1-based, kind (`narration`, `heading`, `framing`), text_sha256 trên đoạn dòng nối LF. Mọi dòng nonblank nguồn phải nằm trong đúng một unit. Byte hash source riêng giữ BOM/CRLF. Heading/framing không đọc vẫn phải có exclusion reason; không được exclude narration để ép duration.

Chapter: id/title. Sequence: id/chapter_id/purpose/detail (`shot` hoặc `beat`), initial_state của sequence chi tiết. Scene: id/sequence_id/location_id/story_time. Beat: id/scene_id/source_unit_ids/story_event/goal/emotion/conflict/new_information/visual_representation/required_facts/entry_state/exit_state/dependencies. Fields list có thể rỗng khi thật không có; text không được bỏ trống. Beat dependency phải tồn tại, không cycle. Source coverage chỉ chứng minh map có, không chứng minh diễn giải đúng.

## Shots và action

Shot: id, scene_id, beat_ids, purpose, subject_ids, visible_action, visual_information, emotional_purpose, composition, shot_type, camera `{motivation,movement,axis,eyeline}`, timing, narration_cue_ids, action_run_ids, entry_state, exit_state, events, transition_events, transition_in, transition_out, asset_ids.

Timing estimate: `{kind: estimate, seconds: positive finite, basis: text}`. Measured: `{kind: measured, start_frame: int, end_frame: int, fps: positive, audio_artifact: id}`; half-open range, không trộn estimate và measured trong một sequence. Full production yêu cầu voice/frames thực, không đổi nhãn estimate. Frame/PTS/decode thuộc production QA, không được suy từ authoring validator.

Cue: id/source_unit_ids/text (verbatim nguồn selected narration), delivery/pause_intent; audio/timing chưa có để null. Action: id/actor_id/prop_id (null khi không có)/clock=`sequence-absolute`/phases gồm intent, anticipation, contact hoặc action, reaction, settle/shot_ids. Một run tiếp tục qua cut; time shift cần event, không tạo run lại vì camera. Trong Phase 01 đây là specification, chưa kiểm reach hoặc real motion.

## State và continuity

State là map `entity_id.property` → JSON scalar. `owner` chỉ một ID trong registry (character/environment/prop), không list. Sequence initial_state chọn các facts cần kiểm; mọi shot trong sequence phải giữ đủ tracked keys. Events `{key,from,to,reason,source_unit_ids}` áp theo thứ tự; from phải bằng state hiện tại. Shot entry bằng state sau transition_events; exit bằng state sau events. Không silently thêm/xóa fields. Quy tắc này bắt reset và double ownership cơ bản, không thay physical simulation.

Ledger đầy đủ theo dõi identity/age/appearance/costume/location/time/emotion/relationships/prop ownership+state/environment/occupation/business/financial facts/unresolved events. Mỗi milestone nêu source refs, entry/exit và assumptions. Chi tiết sequence có initial state bắt nguồn milestone; time jump giữa sequence phải được nêu trong ledger, không suy continuous action giữa hai đoạn sample xa nhau.

Camera axis/eyeline/light/audio có intent trong shot/ledger, review dựng thật sau này. Intentional discontinuity cần reason/source và trạng thái thay đổi rõ; vẫnness/repeated work được phép nếu giữ tension/tiến độ/motif. Anti-patterns: literal illustration từng câu, đổi góc không thêm thông tin, ba pushes cùng bố cục, idle thay nghề, hậu quả không nguyên nhân, đổi số liệu/danh tính, infographic quá tải hoặc motion tranh giọng.

## Read disposition — F14

Default là đọc toàn bộ source units. Nhãn heading/framing, beat mapping hoặc exclusion reason riêng lẻ không cấp quyền bỏ lời đọc. Mọi unit không được cue đọc phải có decision trong classification review hiện tại; narration luôn phải được đọc.

Review JSON v1 gồm `source_sha256`, `source_units_sha256`, `actor`, `context`, `provenance`, `decisions`. Unit digest là SHA-256 UTF-8 của `json.dumps(source_units, ensure_ascii=False, sort_keys=True, separators=(',', ':'))`, bao gồm IDs, line spans, kind và text hashes. Đổi nguồn hoặc phân loại thì review cũ không hợp lệ.

Mỗi decision có `source_unit_id`, `kind` trùng current unit, `disposition` enum `read|not-spoken|visual-only`, `reason`. IDs không trùng/không lạ. `read` vẫn cần cue; nonspoken không được đồng thời có cue. `not-spoken` chỉ dành heading/framing và cần coverage_exclusions; `visual-only` chỉ dành framing/heading và thêm `beat_ids` không rỗng, mỗi beat phải map unit đó và có visual_representation. Không dùng regex heading thay semantic review.

Validator nhận `validate_cinematic(..., classification_review=record)`. Khi validate toàn state, record được nạp từ source_classification artifact có dependency tới cinematic/source; không tự tin một file nằm cạnh source. Xem hai hồ sơ validation-retail/validation-transport để có ví dụ đã gắn hash.

Review có thể là coordinator self-review; provenance ghi đúng phạm vi quan sát. Contract không xác thực actor, không chứng minh chất lượng phân loại và không thay source/user approval. Chỉ review nội dung không đọc; không tự đổi canonical source hoặc lời kể để làm gate pass.
