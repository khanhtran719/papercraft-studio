# av01-full-performance — kế hoạch kiểm tra

Rủi ro MEDIUM: chuyển động film-local mới, không thay engine/shared helpers; lỗi reach, penetration, ownership hoặc reset có thể phá causal story. Không chạy render/screenshot trong task. Actor: phiên Codex thực hiện trực tiếp theo remit art/performance, self-check; không nhận independent reviewer/model identity.

| ID | Invariant / oracle độc lập | Kiểm tra cần chạy |
|---|---|---|
| clock | User: A1–A10, 50–65s, FPS30; finite input và reverse seek, không reset ở 30/47s | all-frame analytic, negative input, adjacent frame |
| reach | Frozen rig: hai đoạn tay .56+.48, max1.035; chân .5+.5 | actual target distance và actual mesh diagnostics bởi coordinator |
| shoe | Frozen shoe/foot polygons, top surface .28; không xuyên toàn perimeter/depth | reproduction trên parent, full candidate polygon sweep; actual mesh coordinator |
| planted | Không trượt/xoay shoe vertices khi foot ở ground; bốn chân rùa, >=3 support | world position/yaw/perimeter theo mỗi frame |
| transfers | Source: daisy grip, cup tummy, stool hai lần, basket midcloth, một leaf, unload order cloth LAST | contact endpoints, owner transitions, shell-relative state |
| art | Direction A/C1 R5/Part1R2 giữ proportions/material/light | source delta review; image NOT_RUN |
| AV | G2/G3 phải có media hiện hành | NOT_RUN: coordinator sở hữu writer/capture/encode/review |

Ngưỡng hand step .18 units/frame bắt regression 1.037; không dùng ngưỡng này để tuyên bố diễn xuất tự nhiên. Grip error .035, support .04 card tolerance; geometry penetration không được tăng tolerance để né lỗi. Test mutation cố ý thêm hand jump/foot penetration phải fail. Đối chiếu hình/tiếng vẫn là việc tiếp theo, không được suy từ số học.

## Kết quả trên source bàn giao

- PASS — `node films/exp-av01-full/check_motion.mjs`: 1950 frame / 65s, reverse seek, source/profile hashes, negative inputs, negative contact controls, owner order và camera profile.
- PASS — polygon/depth sweep mọi cặp 4 chân rùa × 2 dép: **0 penetration samples**; planted translation/yaw **0**; tối thiểu **3** chân rùa support; Clover luôn có chân đỡ.
- PASS — target reach tối đa tay **1.020000** (<1.035), chân **.954085** (<.999); maximum hand displacement **.154786/frame**, root **.143816/frame**, prop **.183166/frame**. Đây là numerical pose limits, không chứng minh tốc độ tự nhiên.
- PASS — hai lượt stool và unloading **basket → cup-1 → cup-2 → plate → jug → cloth-yellow**; daisy stem/cup tummy/leaf stem/shoe-top contact; cloth hem không vào đất. Một loose-leaf basket→mouth.
- PASS — Node syntax cho `motion.mjs`, `assets.js`, `scene.js`.
- PASS — mechanical receipt validator, claim chỉ `implemented`, giữ actual mesh/AV check `not-run`. [Record và receipts](/tmp/av01-full-performance-usrkm48o/record.json). Receipt setup lần đầu thiếu `cwd`, dừng trước intent/subprocess; đã kiểm không có attempt, bổ sung record rồi chạy thành công. Các attempt cũ được giữ; receipt cuối binds hash source hiện hành.
- NOT_RUN — actual scene/browser mesh/hand/contact/frustum checks; render/screenshot, real-speed picture/audio, encode/PTS, independent review và human G4. Đúng scope single writer coordinator, không tự mở các bước này.

Một kiểm tra anchor projection độc lập (không screenshot) cho max |NDC|=.898608 ở frame1921; hem thấp nhất=.04. Chỉ anchor/projection, không xác minh silhouette/occlusion: dùng `projectedBounds` từ mesh thật để preflight frame đầu/cuối và A10 trước capture. Không dùng phần này làm visual PASS.

## Điểm cần coordinator kiểm trên mesh hiện hành

- A1 stem: frames26–69. Cup tummy:204–216. Hai stool lifts:264/354; sets315/405. Basket lên midpoint:846.
- Leaf stem chạm trước ownership:1226→1227. Foot contact/reveal:1269, rồi cả range1257–1287; thử cả shoe perimeter depth thật, không chỉ sole center.
- A10 basket1482→1527; cup-1 1557→1602; cup-2 1632→1677; plate1707→1752; jug1782→1827; cloth1857→1926; lastframe1949. Kiểm actual hands, owner-before/after, không che khỏi frame, cloth LAST và không đè những đồ đã xuống cỏ.
- Cut boundaries899/900,1256/1257,1409/1410 cùng state liên tục. Full default [0,1950), pilot [1170,1410) dùng local→absolute rõ trong diagnostics.
- Giữ finding `AV01-R2-LEG-STRETCH` deferred; không gọi bản sửa shoe/grip là sửa tỷ lệ. Cần review hình body/prop overlap và nhịp vòng A5; numeric checks không giải quyết các câu hỏi này.

