# AV01 — character và asset plan

Scope: adaptation1.0.0, C01 exact source/hash ở [intake receipt](evidence/intake-result.json). Chỉ specification, không production asset/rig implementation. Asset IDs dưới đây là proposed film-local identities cho `films/exp-av01/` khi2B được giao; chưa tạo project mới.

## Character design và rig

Clover species chưa canon. Hai fictional candidates C1 leaf-fold và C2 folded-ribbon xem [visuals](kids-visual-direction.md); C1 gợi thỏ chỉ là hình ảnh candidate, không sửa source reference thành rabbit. Cần 2 tay/paws,2 chân, rõ front/back, mắt có pupil targets, brows/mouth, tai gập **qua mặt** A10; reach basket/stool/plate, walk/turn/crouch, stop/blink/confusion/surprise/recognition. Reuse layered humanoid basis có hai tay/mắt/brows/chân, film-local proportions và head/ears controls. Chưa có proof crouch hoặc locomotion với candidate shape.

Tortoise: bốn chân ngắn độc lập, shell root làm support frame, head extension có giới hạn, eyes hướng lettuce, jaw/leaf anchor cho bite. Film-local rig tự đánh giá pose ở frame tuyệt đối; không đưa vào humanoid rig2 chân, không universal animal system. Gait/turn phải giữ planted foot/contact, không biến thành wheel, không distressed face hoặc đè thân. Cloth cover là visual layer được author, không yêu cầu physics. Cần head aperture và reveal pose để bốn chân/mai cùng identity đọc được.

## Registry/state inventory đề xuất

|ID / asset|Initial support/owner|Transitions và contact cần kiểm|
|---|---|---|
|clover|Ground; basket ở arm/hand|Body orientation/gaze độc lập; basket theo người qua A5; không thấy head trước A9|
|tortoise|Ground4feet, shell mang cloth/props|Follow lettuce→stop A6→turn A7/8→stop/reveal A9→hướng food A10|
|cloth-yellow|Shell support; mép che legs, chừa audience head cue|Partial occlusion/reveal; A10 hand→grass **sau cùng**; không strap/restraint|
|basket|Clover hand/arm|A6 hand→shell sau contact; A10 shell→hand→grass; không duplicated owner|
|lettuce-bunch + loose-leaf|Trong basket, một leaf rim-ready|A7 vẫn unreachable; A8 leaf tip→jaw contact→mouth; phần bunch vẫn basket|
|cups (stable instance IDs)|Shell/cloth; handles hướng hợp lý|A2 gentle tummy contact không rời support; A8 pass trước plate; A10 shell→hand→grass|
|plate + sandwiches|Plate trên shell, sandwiches trên plate|A7/8 chuyển khỏi tầm tay, chase rõ; không cần lấy sandwich thành công; A10 đi cùng plate xuống grass|
|jug + daisies|Jug trên shell, daisies trong jug|A3 nod; A8 pass sau sandwiches; A10 jug và flowers xuống cùng nhau|
|stool|Path/ground|A3 ground→hand→ground hai lượt; A4 cố định khi vòng quanh; không là target của rùa|
|picnic path/grass|World-fixed|Enough turn/reach space; grass là unload surface; không thêm barrier chặn rùa|

Props có side/rear faces và anchor surfaces để camera cut không làm biến mất đồ. State ledger phải giữ local transform/shell-relative support, owner event frame, before/after contact và source beat. `ownerAt` chỉ logical owner, không tự parent transform hoặc solve geometry. Future tests kiểm arbitrary frame/reverse seek và continuity trước/sau event; viewer phải thấy transfer cần kể chuyện.

## Phân loại và tái sử dụng

|Class|Assets/capabilities|Disposition|
|---|---|---|
|Reusable runtime primitive|Paper cards/folds/box, registry, math, camera, ownerAt|Dùng hiện có; provenance và seed explicit|
|Existing asset|Narrative humanoid construction examples|Tham khảo implementation, không bê người lớn hay office art sang Kids|
|Film-local asset|Hai characters, toàn picnic set, cloth/leaf variants|Author sau art approval; không copy media cũ|
|Film-local rig|Clover extensions, tortoise4-leg/head/jaw, cloth poses|Trial evidence trước full performance|
|Candidate reusable asset|Validated basket/cloth pattern hoặc quadruped helper nếu có nhu cầu thứhai|Chưa promote; cần provenance/promotion evidence và matching use|
|Missing production capability|Contact-aware staging, bite/reveal performance, nonverbal delivery path|Bounded trials/adapter work; không framework mới|

Trong2B, mỗi definition cần source/license, version/hash, variants, anchors, dependencies và owner; scene instance IDs ổn định. Hiện library README không chứng minh có sẵn tortoise dùng production. Rights record tách source story, code license, art và sound; không suy MIT runtime thành commercial story/music clearance.
