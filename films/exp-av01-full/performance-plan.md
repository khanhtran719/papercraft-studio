# av01-full-performance — bàn giao art/performance

Actor thực: phiên Codex CLI hiện tại, nhận remit art/performance trực tiếp. Không spawn agent; không nhận reviewer độc lập hoặc claim model configuration. Task contract là chỉ dẫn người dùng cho `av01-full-performance`; authorization full được đọc từ `docs/kids-production/phase-01.3.2-full/authorization.json`. Chỉ các file được giao trong `films/exp-av01-full/` được tạo/sửa. Không commit, không state/status, không production/precheck/contacts/audio, không render/screenshot.

Đã triển khai candidate A1–A10 dài **65s, 1950 frame, 30fps**. Chọn cận trên được giao để giữ lần lấy/đặt từng vật trong A10. Đây là authored frame timeline nonverbal, chưa là measured media/AV hay bằng chứng G2/G3. `TRIALS.full` = [0,1950), mặc định scene. `TRIALS.pilot` = [1170,1410), 8s liên tục gồm tip/bite/contact/reveal. Không reset thế giới tại 30s hoặc 47s.

## Art, asset và lighting plan trong phạm vi được giao

Dùng nguyên artwork Direction A / Clover C1 R5 / Part1R2 từ bản sao `exp-av01-part2/assets.js`, cùng registry/paper primitives/layered rig đã có. Không đổi identity/species/costume/nghề, không đổi scale hoặc tạo channel/library mới. Clover vẫn 2 tay, 2 chân; rùa 4 chân. Giữ matte paper seed13201, thickness .026, palette `#F0D892/#729F97/#C87964`, fur `#D2A16B`, ink `#354C43`, soft key/fill/lens của parent. Head/neck/foreleg artwork không redesign; finding **AV01-R2-LEG-STRETCH** vẫn deferred, không suy thành đã đạt.

Environment và prop inventory: garden; Clover; tortoise; basket với bunch; cup-1; cup-2; plate với sandwiches; jug với daisies; stool; cloth-yellow; một loose-leaf. Giữ factory/instance riêng, không cloning. Chỉ đổi layout ban đầu của jug sang shell-local [-.73,1.455,-.18] để tay A1 chạm đúng thân hoa; layout này giữ suốt phim tới lượt dỡ jug. Rear seat grip của stool là [0,.8,-.24]. Đây là đổi blocking/contact, không đổi hình nhân vật. Tai gập qua mặt; một torso hinge nhỏ quanh pelvis khi nhặt đồ thấp, không kéo dài tay/chân. Từng shoe giữ world yaw trong stance. Bước rùa đầu phim thu chân trước vào trong để tránh dép, mở stance bằng bước có lift trước pilot.

Ba stable masters phía +z: A1–A6 bao vòng đi và ghế; A7–A9 giữ camera parent; A10 rộng hơn để giữ các đồ đang dỡ và khăn trên cỏ. Cut tại 30s/47s chỉ đổi camera; clock/pose/owner giữ tuyệt đối. Các boundary khác trong SHOTS giữ cùng master có chủ ý. Framing bounds thực/occlusion cần coordinator kiểm; kiểm anchor projection không thay full silhouette/frame.

## Action beats và interaction plan

| Beat / source | Authored time | Intent → anticipation/contact → reaction/settle |
|---|---|---|
| A1 / P02–03 | 0–4 | Rùa sniff; Clover nhìn khỏi đầu thấp, tay đến stem thật .85s, chỉnh hoa .9–2s, giữ tới2.3 rồi rút. Basket theo tay trái. |
| A2 / P04 | 4–8 | Clover lùi4–5.8; rùa theo4.5–6.8; cup-1 chạm tummy6.8–7.2, cup không rời mai; blink. |
| A3 / P05 | 8–14 | Crouch/reach trước8.8; stool ground→right hand8.8→ground10.5; lần hai11.8→13.5. Rùa theo trễ; hai hoa nod nhẹ theo shuffle. |
| A4 / P06 | 14–19 | Đi vòng ghế đứng yên; Clover dừng17.5, rùa17.9; mắt Clover thu17.7, rùa18.1, giữ khoảng yên. Không reveal knowledge sớm. |
| A5 / P07 | 19–26 | Clover giấu basket và quay trước; rùa bắt đầu theo19.5, đi cung quanh food target; Clover liếc lại, kết ở đường tiếp cận đặt giỏ. Các mốc/root là absolute, không spin do camera. |
| A6 / P08–09 | 26–30 | Clover tới vị trí26.9; basket lift26.9–28.2, đặt midpoint shell; release, fold arms, firm nod. Sau29.5 bước lùi ra vùng xem thức ăn, tiếp tục xuyên cut30. |
| A7 / P10 | 30–34 | Giữ retime17s của visual-r2; nose lên rồi quanh rim, chưa có leaf; mai bắt đầu xoay32s. Clover hoàn thành bước chuyển32.5, không reset lúc30. |
| A8 / P11–12 | 34–41.9 | Cups→plate→daisies theo cùng shell rotation; right hand reach hụt và bước ngắn; leaf tip39.3, stem gặp miệng trước bite40.9. Đúng một leaf. |
| A9 / P12 | 41.9–47 | Foot nâng qua mặt dép, contact42.3, rút qua cung cao; knowledge đổi cùng trigger. Right hand retract liên tục. Crouch giữ .55 tới47, gaze face→picnic. |
| A10 / P13–14 | 47–65 | Tai che47.1–48.4; tiếp cận, basket49.4–50.9; rùa quay/tiến tới lettuce50.9–51.8; cup-1 51.9–53.4; cup-2 54.4–55.9; plate56.9–58.4; jug59.4–60.9; cloth **cuối**61.9–64.2; settle tới65. |

Mọi lượt dỡ: shell/cloth → hand tại contact → grass, đồ có vị trí thấy được suốt chuyển động, từng ID không mất/clone. Hand nối thẳng giữa các lượt thay vì quay về idle. Khăn được đặt riêng phía trước, sau các vật đã trên cỏ; không kéo khăn qua những vật còn trên mai. Không thêm P15–P17 hay moral/voice.

## Kiểm tra và interface bàn giao

`node films/exp-av01-full/check_motion.mjs` kiểm toàn1950frame, reverse seek, invalid input, owner/transfer order, reach theo độ dài rig thật, shoe polygon/depth sweep 4×2 chân, stance position/yaw, leaf stem, cup tummy, daisy stem, hem clearance và profile/camera/hash. Negative control cố ý hạ foot vào shoe và tạo jump1.037 phải bị oracle bắt. Baseline Part2 đã tái hiện max hand step1.037014 và617 penetration samples bằng checker visual-r2; không dùng historical PASS làm chứng cứ mới.

Scene giữ `window.__pilotCapture`, `pilotSeek`, `pilotDiagnostics`; frame API là local trial, state chứa absolute frame. Diagnostics mới: `shoeVertices`, `tortoiseFootVertices`, `clothVertices` từ BufferGeometry qua matrixWorld thật; `actualHands`, `handTargetError`, `gripReach`, `contactSole`, `shoeTop`, `shoe_contact_error`, `daisyStem`, `daisy_grip_error`, `props` grip/support/shell matrices, `leafTip/mouth`, `legJoints`, `footBottoms`, `projectedBounds`. Những field này đã triển khai nhưng chưa chạy scene/browser trong task.

Coordinator cần preflight mesh hiện hành tại toàn contact range (đặc biệt frame1269/42.3s; 1226–1227 leaf; A1 stem; từng unload), kiểm reverse seek, all feet support/perimeters và framing/occlusion. Không dùng oracle absolute1302/1290 của parent cho full mới; source_time_seconds chỉ trace retime, không frame capture. Sound owner dùng `SOUND_EVENTS` hiện hành (id/time/type/frame) để retime; không dùng audio cũ.

Kết quả số học chỉ là self-check. Mesh runtime, screenshot/render, actual speed/AV, encoded media, independent review, G2/G3/G4 đều **NOT_VERIFIED/NOT_RUN** ở task này. Coordinator giữ capture writer; người dùng giữ G4. Có thể còn khó đọc action, mesh occlusion, body/prop intersection hoặc cảm giác bước nhanh mà anchor checks không bắt; cần actual mesh/AV trước dependent render/release.

## Input snapshots đã đọc / reused

- `AGENTS.md` — `dabe237685a4a9733330caf4a5214c660984804f5076e191e4ef682866e8776f`
- `FLOW.md` — `b40c3f995fe70bb12781d24fad9087fdc764d6b28e992933de54c397ea6254ff`
- `studio/agent-contracts.md` — `c808de59febec077e1b8059a4cd4b46e3ef1570371aaae11086eeeb2536ec3fb`
- `runtime/README.md` — `868e0146fa7a06a5ffdd2c9c5a0e11b70a3b3809ea5ebc3f8c8365c9e5ad10d6`
- `docs/kids-production/phase-01.3.2-full/authorization.json` — `cc559af37dee11c3f086f539c32597680504d86678f23e6caaed05e1f9486502`
- `docs/kids-production/phase-01.3.2A/AV01-character-and-asset-plan.md` — `d12556989aeef73908be5a2e4bcadad8cfa7c68de542f29a5b06a31b495729d4`
- `films/exp-av01-part2/source.md` — `97ae92739ed716e1dd138e8867289792e0b83f8f6768637ac3dce565ecf1782d`
- `films/exp-av01-part2/adapted-sequence.md` — `437b6e64e7bb743abac9bab33af977555f4a019e0ddbdc7441762bce594a5816`
- `films/exp-av01-part2/source-beat-map.json` — `3e6436d6910d37a60ce6e245bd885fc9769e07e23052e8799b237d370083242b`
- `films/exp-av01-part2/profile.json` — `ab4f7202cedec39497dd6ec3a3a4879de361b617f99968e65eac6acaf7b79589`
- `films/exp-av01-part2/effective-profile.json` — `e1526ddd693b63b7f24804c8944dd16abdc8878a2750e83c4730acc09a6d8f98`
- `films/exp-av01-part2/asset-registry.json` — `06747fd9aa1a537373a6325e33db6799fe327dfab4751f62d0759ed19ef2e1e4`
- `films/exp-av01-part2/assets.js` — `853c2e39063638b41ae52bf504f11aa99f66dce09b85c8f3b1bd15a6bd377210`
- `films/exp-av01-part2/scene.js` — `b77adce42cf3409430b4793c6199b45f9aa9e151106b9a13e92ccd96ec8ec368`
- `films/exp-av01-part2/motion.mjs` — `ebe0049b98a8018d822c7ecd30798d63ec3a3511168288eccd26cf39d22db46e`
- `films/exp-av01-part2/visual-r2/motion.mjs` — `aece7c8495c441c7d9cec64be16bb13b357b6abd43c79f170134a2b36c4aba46`
- `films/exp-av01-part2/visual-r2/check_motion.mjs` — `fa48565c27b237b80e4c67b4c55f6e27646012852ac328576782ea4942191880`
- `films/exp-av01/motion.mjs` — `5214b3cd0ab50675bfbf68d0177a809333c11f9227e58ffb2475c93cf14fa311`
- `runtime/animation/math.mjs` — `7e2293bafb07f8d141468ada3042ccb9d97e2d39f07687227307d8a8b969ca7d`
- `runtime/characters/layered-rig.mjs` — `54597a3b339b20864cc31f6b6b4964ad2efd1c2d62d488b75a5fa2ad957e7adb`
