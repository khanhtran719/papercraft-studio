# MASTER TASK — PAPERCRAFT STUDIO
## Phase 01.3.2B — Part 2: Continuous A7–A9 Pilot

**Trạng thái: PROPOSED EXECUTION CONTRACT.** Lượt hiện tại chỉ soạn brief theo yêu cầu tiếp tục. Các chỉ dẫn thực thi dưới đây áp dụng khi người dùng giao thực hiện bản này và chốt cap; tài liệu không tự kích hoạt capture hoặc mở lại Part 1. Ngày soạn: 03/12/2026.

## 1. Kết quả cần đạt

Dựng một đoạn A7–A9 liền mạch để kiểm tra khán giả có đọc được chuỗi nguyên nhân bằng hành động và âm thanh: rùa với rau → picnic xoay → Clover đuổi theo đĩa → rùa ngoạm lá → chạm chân → Clover nhìn xuống và nhận ra.

Đầu ra khi thực thi là **một MP4 có tiếng, mục tiêu 19 giây, tối đa 20 giây**, cùng source, timeline, QA và findings đúng revision. 19 giây là kế hoạch dựa trên R2, chưa phải duration đã đo của Part 2. Không thêm narration, thoại, chữ giải thích hoặc phụ đề giả.

Giữ source/adaptation, audience 5–7, Direction A — Playful Paper Storybook, Clover C1 r5 và art R2. Clover chưa có loài canonical xác định. Người dùng tạm chấp nhận R2 và để cải tiến chân rùa sau; không mở vòng redesign mới.

## 2. Baseline và quyền

|Binding|Giá trị|
|---|---|
|Production repository|`/Users/trankhanh/MyFolder/Tools/papercraft-studio`|
|HEAD lúc lập brief|`66a90c8e18484aff29007e2946e7e996c47062c9`|
|R2 implementation commit|`9a55259d4ad26b53e76ffc5563c05753a8816ec1`|
|KAL source commit|`96f40e42764f4a06d4bdb8ab2b5626c16bd4de0c`|
|KAL handoff commit|`953888f3f4a8b16de459935e8ef7d916e9c67c83`|
|Adaptation|1.0.0; SHA-256 `437b6e64e7bb743abac9bab33af977555f4a019e0ddbdc7441762bce594a5816`|
|Effective profile content hash|`7bc1632bc9ba66115067a677b68099d1b1d6ad8190ba8559ed166c2c9ea77178`|

Byte hashes của input và hai delivery R2 nằm trong [planning record](planning-record.json). Revalidate actual HEAD/working bytes khi triển khai; không coi HEAD lúc soạn brief là HEAD tương lai. Phân biệt effective-profile **file hash** với **resolved content hash**.

Part 1 đã dùng hết hai primary captures và hai R2 captures. Không sửa authorization/ledger cũ, không gọi Part 2 là R3 để dùng lại cap. Chỉ dẫn mới cần ghi scope, thời điểm bắt đầu, deadline, cap và user reference riêng. Không chuyển ngân sách còn dư của Part 1 sang đây.

R2 có technical QA và coordinator FRAME_SEQUENCE_ONLY review. Phản hồi tạm chấp nhận của người dùng không là FULL_AV review của assistant, independent review hoặc phê duyệt toàn phim. Reviewer R1 không chứng minh chất lượng R2/Part 2.

## 3. Input và phạm vi sửa

Đọc `AGENTS.md`, `FLOW.md`, `studio/role-matrix.md`, task contracts và relevant skills. Trước implementation đọc upstream Papercraft skill, `runtime/README.md` và harness/capture đang dùng.

Dùng [source C01](../../../films/exp-av01-part1-r2/source.md), [adaptation A1–A10](../../../films/exp-av01-part1-r2/adapted-sequence.md), [beat map](../../../films/exp-av01-part1-r2/source-beat-map.json), [storyboard R1](../phase-01.3.2A/storyboard-r1/shot-plan.md) và [R2 dossier](../phase-01.3.2B-part1/revision-r2/README.md). Đọc frozen KAL creative-intent/continuity/production requirements trong revision đã ghim; profile5–7 resolution ở Phase 2A/Part 1 đã supersede age blocker trong tài liệu KAL cũ. Không sửa KAL hoặc giả rằng tài liệu lịch sử đã được cập nhật.

Source mới dự kiến: `films/exp-av01-part2/`; tái sử dụng registry/art/helpers phù hợp từ R2 và shared runtime. Không sửa source/delivery R1/R2, pinned examples, vendor hoặc unrelated working tree. Không copy pipeline thành engine mới. Không promote artwork/motion thử nghiệm vào library.

Cho phép trong scope đề xuất: film-local blocking/timing, các khoảng chuyển tiếp chưa capture, gaze, camera framing có lý do, sound cues, kiểm tra và dossier. Mọi thay đổi phải phục vụ A7–A9. Không làm A1–A6/A10, full 56 giây, AV02/03, publication, paid services/assets, installs, uploads, pushes hoặc global config.

## 4. Đoạn liên tục và nhịp kể

**Entry:** trạng thái ngay sau A6: giỏ đã trên khăn/mai, picnic có đủ hai cốc, đĩa sandwich, bình hoa và bó rau; rùa chưa có lá ở miệng. Clover vẫn tưởng đây là bàn. Không dựng lại hành động đặt giỏ hoặc chèn context card. Đây là excerpt cho review, không đánh giá opening toàn phim.

|Beat / nguồn|Thời gian pilot dự kiến|Ý định, hành động và thông tin phải đọc được|Exit|
|---|---|---|---|
|A7 / P10|0–5s|Mũi rùa với lên rồi vòng mép giỏ, chưa tới rau. Mai và picnic bắt đầu quay chậm. Clover nhìn theo sandwich rời tầm.|Rau còn giỏ; picnic chuyển động có nguyên nhân.|
|A8 / P11–P12|5–13s|Cốc → sandwich → hoa lần lượt đi qua. Clover với hụt và bước theo picnic. Lá lỏng nghiêng/trượt qua rim; rùa bắt mép/stem dưới khăn. Clover còn theo đĩa.|Cùng một lá ở miệng; bó rau còn giỏ; Clover chưa nhận ra.|
|A9 / P12|13–19s|Chân rùa chạm nhẹ chân Clover, rồi Clover đổi gaze, cúi xuống, nhìn rùa và nhìn lại picnic. Nhận ra qua sự chú ý và khoảng dừng.|Rùa dừng, lá ở miệng, Clover ở pose nhận ra/cúi; không unload.|

Frozen adaptation ước tính 18s (5+7+6); R2 đang dùng 19s (5+8+6). Chọn 19s làm starting estimate để giữ nhịp đã có, không ép về 18s. Có thể tinh chỉnh tổng trong 18–20s trước freeze, không bỏ event, đảo reveal hoặc tăng tốc clip hậu kỳ. Nếu vẫn không đủ trong 20s, báo vấn đề và đề xuất scope/timing mới; không tự vượt cap.

**Coverage còn thiếu:** R2 MT1 [30,38), MT2 [40,48) theo clock tuyệt đối; A7–A9 R2 [30,49). Hai đoạn [38,40) và [48,49) chưa có capture R2. Không nối hai MP4 bằng fade hoặc jump cut để coi là diễn xuất liên tục. Cần evaluate/capture cả chuỗi từ cùng một timeline.

**A8 cần kiểm lại:** R2 Clover chỉ bước ở [35,37), sau đó đứng root tại chỗ. Bổ sung hành động đi theo plate trong phạm vi cần thiết để đọc đúng source; chân trụ phải theo đường đi mới, không reset tại mốc 40s. Không dùng động tác tay lặp thay cho việc bước theo.

**A9 cần settle:** R2 crouch giảm trong [48,49), ngoài delivery MT2. Kiểm và chỉnh endpoint để không tự đứng lên trước khi ý định nhận ra đã hoàn tất. Không kéo A10 vào pilot.

## 5. Camera, diễn xuất và liên tục

Bắt đầu từ master camera ổn định R2. Ưu tiên giữ một góc đủ đọc sự quay của picnic, Clover và vùng dưới khăn. Chỉ thêm tối đa một cut có động cơ nếu full-resolution blocking chứng minh contact/reaction không đọc được; cut không được che leaf transfer hay foot trigger. Không orbit camera để giả rotation, không cắt che lỗi chân.

Giữ trục +z như storyboard. Entry/exit qua cut giữ cùng absolute action clock, pose, vị trí, hướng nhìn, props và audio. Không có cut thì ghi kiểm cut là N/A có lý do; không tạo cut để đủ checklist.

Tách tay/đĩa ở vùng trên với lá/miệng ở vùng dưới. Khăn che đủ để Clover còn hiểu lầm; audience nhìn thấy bite mà không làm Clover nhận ra trước foot contact. Khi reveal phải đọc được bốn chân và đầu thuộc cùng một thân rùa dưới khăn. Gaze theo sandwich → chân → mặt rùa → picnic. Dành khoảng dừng cho mỗi lần đổi sự chú ý; không thêm nhiều động tác phụ tranh trọng tâm.

Giữ một identity cho từng prop. Giỏ/cốc/đĩa/bình/khăn được support trên cùng mai và quay cùng body. Ghế giữ world position. Lá chỉ chuyển basket → mouth sau visible contact; không teleport/nhân đôi. Event order là tip → contact/bite → leaf mouth → foot touch → gaze down → crouch/recognition. Đồng thời chuyển gaze/crouch mượt sau trigger được phép; Clover không biết trước.

Các mốc R2 f1260 (bite), f1302 (foot contact) là **tham chiếu implementation cũ**, không final frame lock Part 2. Khi retime phải đổi cả action, audio, oracle và manifest. Lock timeline từ diễn xuất nonverbal và audio đã chuẩn bị; không tạo voice chỉ để đáp ứng template narration.

### Backlog được hoãn

`AV01-R2-LEG-STRETCH`: chân trước rùa nối tới giày Clover dài quá mức ở contact. Người dùng đã thấy và tạm chấp nhận; giữ như hạn chế của pilot, không gọi rig tự nhiên hoặc production-ready. Không sửa lại tỷ lệ/rig trong Part 2. Nếu blocking mới làm lỗi tăng mạnh, contact mất nghĩa hoặc chân xuyên/teleport, xử lý staging tối thiểu trong scope; nếu không giải quyết được thì ghi blocker, không miễn hard gate vì có backlog này.

## 6. Âm thanh

Reuse procedural ambience/SFX có provenance. Một bed ambience liên tục, không reset ở ranh giới hai microtrials cũ. Cue theo contact thật: shuffle lúc bước, rustle lúc lá trượt, bite/crunch sau visible catch, foot touch nhẹ; hạ mật độ khi Clover nhận ra. Không narration/dialogue, music mới, laugh track, harsh peak hoặc cue giải thích thay hình.

Retime cue từ timeline mới. Kiểm provenance, decoded PCM/AAC, endpoints và nghe tốc độ thật khi có phương thức truy cập. Metadata/correlation không chứng minh âm thanh dễ chịu hoặc kể chuyện tốt. Voice/subtitles là N/A do scope nonverbal; audio review vẫn bắt buộc.

## 7. Tài nguyên và lượt thử — đề xuất cần chốt

|Mục|Cap đề xuất cho Part 2|
|---|---|
|Primary creative capture|1 lần, một clip A7–A9, tối đa 20s|
|Creative revision/retry capture|0 tự động; lần fail vẫn tính launch|
|Agent elapsed execution|90 phút, clock mới chỉ khi được giao thực thi|
|Rendering wall-clock|20 phút tổng, tính preflight/browser capture/encode và lần fail|
|Media/cache Part 2|1 GiB peak, tính workspace, intermediates, failed outputs và delivery|
|Human active effort|Tối đa 1 giờ dự kiến dành review; ghi actual/UNKNOWN riêng, không đổi AI runtime thành công người|
|Chi phí dịch vụ/assets|0|

960×540, 30fps, H.264 + AAC stereo48kHz; tối đa 600 frames, dự kiến 570. Chưa tăng 1080p. Dùng single capture writer và pipeline hiện hành. Không chạy capture ở bước prepare/preflight. Bounded preflight tối đa 12 ảnh raster/frame selections được ghi rõ; numeric mesh/seek diagnostics có thể kiểm toàn timeline trong cap. Không lách launch bằng nhiều preview video hoặc một full capture gọi là preflight.

Media root đề xuất: `/Users/trankhanh/Movies/Papercraft/exp-av01-part2-<execution-date>/`, tạo riêng không overwrite. Kiểm quyền ghi, disk và benchmark trước costly operation. Giữ dự phòng tối thiểu 2 GiB disk ngoài dự báo peak; đây là policy đề xuất, không số free hiện tại đã đo. Nếu không đủ thì báo thiếu, không tự xóa cache phim khác.

Ưu tiên encode stream hiện hành, giữ ít frame đại diện và tránh bản sao media. Tính peak bytes thực tế; không đợi vượt 1 GiB rồi mới dọn. Trước xóa intermediate phải có MP4 full-decode PASS, hash/manifests, selected first/event/last frames và proof nguồn thay thế khớp. Lưu cleanup receipt gồm exact paths/bytes; chỉ báo dung lượng đĩa, không gọi đó là RAM tiết kiệm. Giữ original sources/audio/deliveries/reports và failed-job evidence.

Không đụng cache `work/workshop-captures/opening` ~7,2 GiB: lượt trước chưa chứng minh được video thay thế. Không chạy lại script cleanup cũ. Chỉ đóng process do chính task tạo và đã xác minh; không kill app người dùng.

## 8. Trình tự thực thi khi được giao

1. **Preflight/authorization:** revalidate source/profile/R2 và HEAD, lưu working tree, xác định media path/caps/clock, reconcile mọi process hoặc job chưa rõ outcome. Freeze authorization mới, không sửa receipt cũ.
2. **Scope design:** chốt treatment và storyboard A7–A9, entry/exit, continuity, timing estimates, audio intent và deferred finding. Review G1 đúng pilot scope; không thừa hưởng PASS toàn phim từ R2.
3. **Film-local implementation:** làm đường đi A8, hai khoảng nối, gaze/settle A9 và audio. Reuse runtime/art. Tạo plan kiểm tra dựa trên rủi ro trước sửa behavior; không tạo engine hoặc helper tổng quát.
4. **Pre-capture checks:** kiểm toàn timeline mới, actual mesh, reverse/random seek, continuity/event boundaries, 12 frame selections và nguồn audio. Resolve blocking findings trong scope, freeze current inputs. Có failure/cap thì dừng đúng việc phụ thuộc; không vẫn capture để đủ deliverable.
5. **Một capture:** kiểm budget/file lock trước launch; capture/finish vào output mới, ghi start/end/outcome. Nếu failure hoặc cần material rerender, giữ partial và root cause; không tự launch lần hai. Mux/QA dùng capture đã có phải ghi riêng và nằm trong resource cap, không tạo pose/frame mới.
6. **QA/review/delivery:** kiểm encoded MP4, xem/nghe đúng capability, reconcile findings, dọn intermediates đủ proof, commit scoped source/dossier và bàn giao paths/hashes. Tiếp tục các việc đã được giao không cần hỏi từng bước.

## 9. Kiểm chứng và tiêu chí chấp nhận

|Rủi ro|Evidence cần ở revision mới|Điều kiện đạt / giới hạn|
|---|---|---|
|Mất đoạn nối hoặc reset|Full timeline coverage; sample trước/tại/sau ranh giới 38/40/48s cũ và boundaries mới; normal-speed visual review|Không nhảy pose/root/props/audio, không gap hoặc reset. Numeric continuity chưa chứng minh nhịp tự nhiên.|
|Sai cause/reveal|Encoded event frames và temporal observation A7–A9, map P10–P12|Đúng thứ tự picnic và tip/bite/touch/gaze; Clover theo đĩa trước nhận ra.|
|Chân trượt/nhảy lùi|Actual sole/contact/ground checks, forward/reverse/random seek, full-speed motion|Giữ support hợp lý, bước đúng hướng; retained leg stretch ghi rõ, không chấm naturalness PASS từ metric.|
|Props/cloth/leaf|Registry identity, owner/support samples và encoded visual checks|Một lá, một owner, contact trước transfer; không xuyên/teleport hay mất props.|
|Nhịp/chồng hình|Normal-speed xem cả MP4 rồi xem lại locators|Mũi, lá/miệng, chạm chân và recognition đọc rõ; không che bằng camera/sound.|
|Audio lệch hoặc đứt|Decoded streams/endpoints/PTS, cue mapping và actual listening|Đúng cues, không tail/clip ngoài chủ ý; không harsh peak; thiếu listening thì UNKNOWN.|
|Media sai|ffprobe + full video/audio decode, exact frames/endpoints, SHA-256|Đúng frozen duration/fps/size/streams, không subtitle stream giả.|
|Regression|Relevant film-local tests; existing tests cho shared paths thật sự bị tác động|Nếu đổi helper chạy Python suite/package check; không rerender historical Narrative vì riêng task này.|
|Bằng chứng sai revision|Frozen/post manifests, source commit, immutable receipts và executable evidence validator|Không lấy test/QA R2 làm PASS cho Part 2; implementation behavior cần receipt hợp lệ.|

Reviewer phải khai modality: FULL_AV, FULL_VISUAL_NO_AUDIO, PARTIAL_AV, FRAME_SEQUENCE_ONLY, STATIC_FRAMES_ONLY, TECHNICAL_METADATA_ONLY hoặc INACCESSIBLE; ghi thời lượng/phần đã quan sát và exact hash. Nếu có independent reviewer thì context/identity phải thực và khác producer; reviewer chỉ viết findings. Nếu không có, ghi coordinator self-review và independent NOT_VERIFIED.

Normal-speed whole-clip observation là điều kiện kết luận temporal readability. Contact sheets không thay FULL_AV. Nếu chỉ frame sequence/numeric, giao actual MP4 và ghi **INSUFFICIENT EVIDENCE** cho chất lượng diễn xuất/âm thanh chưa quan sát; không cấp G2 PASS. Technical PASS vẫn có thể báo riêng nếu đủ current checks.

Hard blockers: source/profile drift chưa reconcile; causal/reveal order sai; missing required action; duplicate/teleport; major contact failure; invalid delivery; critical safety issue; fabricated evidence. Deferred leg proportion không xóa các blocker này. Không cần áp một tổng điểm số để hợp thức hóa finding.

G1 chỉ xét thiết kế pilot; G2 chỉ pilot current image/audio/action, với chuyển beat liên tục là transition nếu không camera cut. G3 kỹ thuật ghi scope delivery pilot, không whole-film certification. G4/human acceptance cần phản hồi thật đúng delivery mới. Không suy trẻ 5–7 đã hiểu/thích từ adult/AI review.

## 10. Deliverables, stop và bước sau

Giữ dossier nhỏ trong `docs/kids-production/phase-01.3.2B-part2/`: cập nhật README, authorization/frozen bindings, sequence/timeline và một report kết hợp QA/findings/resource/cleanup. Raw receipts có thể nằm media root, report phải link/hash chính xác. Không tạo nhiều report trùng nội dung.

Khi thực thi hoàn thành, bàn giao `delivery/pilot-a7-a9-r1.mp4`, source commit, actual duration/resolution/fps/frames, provenance audio, technical verdict, modality/review findings, backlog chân rùa, peak disk/elapsed/render time và launch ledger. Preview MP4 thực cho người dùng, không chỉ markdown/contact sheets. Nếu không hoàn thành thì giao partial và blocker, không placeholder video.

Commit riêng file thuộc task, không push. Không gom untracked/modified work khác vào commit. Không tạo hoặc sửa permanent production-state thay actor director.

**STOP:** hết scope một pilot hoặc chạm cap/blocked prerequisite; không tự revision launch, full AV01, A10 hay publish. Pilot A7–A9 kết thúc khi picnic còn trên mai chỉ là excerpt nội bộ. Full-film sau này vẫn phải có A10 unloading; không dùng pilot làm ending phát hành.

Bước sau chỉ được khuyến nghị từ findings mới: sửa blocker pilot nếu có; hoặc lập scope cho các beat còn thiếu/full-film. Chưa có pilot mới thì chưa kết luận GO toàn AV01.
