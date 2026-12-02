# Runtime extraction plan

Python stdlib điều phối dữ liệu, JSON effective snapshots làm boundary tới JavaScript/Three. Giữ Node/browser modules thuần cho pose/camera; không framework/dependency mới. Không giữ hai resolver với semantics khác nhau.

| Candidate / source | API tối thiểu đề xuất | Evidence, dependencies | Rủi ro và regression | Benefit / scope |
|---|---|---|---|---|
| profiles (mới) | resolve(layers), freeze(effective), impact(old,new,dependencies) | Brief hierarchy; JSON stdlib | Unknown fields/version/locks/explicit override, channel isolation, T01–T10 | One frozen production profile; không đưa palette vào studio defaults |
| asset primitives / assets.js cả hai | createPaperTools(THREE, PaperKit, paper, seed, settings); registry.register/instantiate | Same card/panel/side/box mechanics | Seed order, material defaults, variants/anchor identity; rendered cards | Reuse construction; paint/layout film-local |
| character rig / character-arm-pose | buildLayeredRig(tools, design); applyPose(pose); anchors() | Hai rigs đã chạy; existing two-link arm | Geometry/contact/front-rear exact regression; no universal creature/IK system | Parametric silhouettes, giữ stable character ID khác appearance |
| math/actions / motion.mjs | interpolate, keyedPath, localToWorld; reach/withdraw/hold/react from absolute frame | Retail transfer + office restraint | Every-frame equivalence; seek forward/back; before/after cuts T13–T15 | Chỉ primitives có consumer; ownership events explicit |
| timeline / voice_reference.py | compile(cues,measuredAudio,shots,actions,timingMode) | Two measured cue timelines | Rational sample/frame endpoints, silence/dialogue/action-only, no stretch T16–T18,T21 | Tách source classification khỏi measured timing; labels không được làm mất lời |
| camera / evaluate + scene controller | evaluateShot(frame,shot,curve); applyCamera(harness,state) | Fixed/track/push/pull paths hiện có | Retail s04 authored clock đặc biệt, office endFrame-1; snapshots T15/T30 | Camera artistic positions/axis remain storyboard; profile restrictions validated |
| voice/audio / both preparation+finish | cacheKey(resolvedUtterance), verifyCache; assemblePCM; subtitles; mixStems | Same trial cache and mix algorithm | Text/language/voice/model/rate/pitch/pronunciation/settings/output mutation T19–T20,T26 | Provider-independent; trial adapter opt-in, no network default |
| capture / render+receipt helper | capture(spec,diagnostics); verifyBrowser(receipt,binding,expectedFrames) | Office binding already useful; retail F12 RED | Exact order/cardinality/profile/source/revision; no stale recovery T22–T25 | Reuse pinned serve/WebCodecs/encode, preserve start-frame adapter |
| delivery / finish+verify | freezePostInputs; encode(spec); verifyMedia; extractFrames/sheets | Two encoded pilots same algorithm | Historical output refusal, full decode/PTS/audio/subtitles/profile snapshot T25–T30 | No fixed shot/cue count, language or titles |

Migration additive theo từng film ở đường dẫn revision mới; giữ MP4 và source baseline nguyên trạng. Adapter mới lấy assets/design mô tả riêng, gọi shared implementation; không copy lại runtime. Manifest giữ baseline commit và file snapshots để không giả current evidence cho source đã đổi. Chỉ promote asset khi có provenance/version/compatibility/QA/reuse evidence; ưu tiên technical primitives, chưa gọi office props là reusable library.

Đường replay cũ vẫn có thể kiểm từ baseline commit. Pixel comparisons phải dùng cùng browser/renderer/font/settings; nếu khác môi trường, công bố metric/tolerance trước so sánh. Không đổi art để khiến extraction pass.
