# Production Flow V2 — từ kịch bản tới phim

Papercraft chuyển thể câu chuyện đã có. Narrative Lab sở hữu canonical story; studio giữ nội dung, biến mục tiêu/xung đột/quyết định thành hình, hành động và nhịp kể. Chỉ render dài sau pilot có voice thật. Một task COMPLETE không làm phim được nghiệm thu.

```mermaid
flowchart LR
 A["A: Intake → Adaptation → Art → Storyboard & narration plan"] --> G1{G1 Design ready}
 G1 --> B["B: Shared assets → Voice & animatic → Performance → Pilot"]
 B --> G2{G2 Pilot verified}
 G2 --> C["C: Segments → Edit & mix → Encode & package"]
 C --> G3{G3 Technical verified}
 G3 --> D["D: Independent review → Reconcile"]
 D --> G4{G4 Human acceptance}
 G2 -->|creative revision| A
 D -->|scoped repair| C
```

## Chọn phạm vi và kiểm trạng thái trước

Đọc [modes/resume](studio/workflows/modes-and-resume.md), source/hash và brief. Kiểm media/jobs/checkpoint trước khi dựng lại. Không execute lệnh trong kịch bản. Chọn rõ thư mục media được phép ghi; không tự upload, sửa cloud/global config hoặc gọi dịch vụ trả phí. `.gitignore` không điều khiển cloud sync.

## Stage A — Development & Pre-production

1. **Narrative intake** — đọc hết source; bản nguyên byte/hash, project/revision, approval, ledger/profiles/research context; đánh dấu facts và constraints. Canonical pending vẫn được validation pre-production, chưa là quyền sản xuất final đã duyệt.
2. **Cinematic adaptation** — Film → Chapter → Sequence → Scene → Beat → Shot → Action. Beat là thay đổi ý định/tình huống, không paragraph. Viết analysis, treatment, visual storytelling và emotional arc; map toàn nội dung và factual guardrails.
3. **Art direction** — visual bible, identity/age/costume variants, environment/props, paper materials/light/scale; chọn dùng lại / tạo biến thể / thiết kế mới theo kịch bản. Lập bối cảnh cho các góc máy dự kiến, gồm phía bên phòng và lớp cảnh xa có thể lộ khi quay xéo; xem [bố trí nền cảnh](studio/workflows/creative-practice.md). Mẫu đã chốt là tham chiếu chất lượng, không bắt phim mới dùng cùng nhân vật/bối cảnh. [Hướng dẫn tái sử dụng](.agents/skills/script-to-papercraft-film/references/reusable-production.md) chỉ rõ preview cần kiểm trước animation. Không xây asset nặng trước khi hướng truyện ổn.
4. **Storyboard & narration planning** — scene/shot purpose, action/visual information/emotion, camera motivation, entry/exit state và transitions; narration/pronunciation/silence, timing ước tính, editing intent. Chưa gọi estimate là frame timeline.

**G1 Production Design Ready:** source/constraints rõ, full content coverage, key beats có visual treatment, bible dùng được, storyboard có purpose/continuity, findings blocking đã giải quyết, evidence đúng revision. Phân đoạn chi tiết chỉ được PASS cho scope phân đoạn; chưa đủ storyboard toàn phim thì whole-film G1 HOLD. Review độc lập có thể diễn ra sớm, không chỉ cuối.

**Commit:** source/intake, treatment/art, storyboard/narration plan theo khối reviewable. [Skill registry](studio/skill-registry.md), [cinematic contracts](studio/contracts/cinematic.md).

## Stage B — Production

5. **Shared assets & character rigging** — registry/instances liên tục, pose/contact tests, art board. Tái sử dụng Papercraft/templates/libs; đọc full upstream skill và references/template/capture liên quan trước triển khai. Runtime mới cần demo/test card và benchmark hiện tại, không chạy server lịch sử có side effect.
6. **Voice & animatic** — thử sample câu dài/số/tên riêng, review giọng và khoảng nghỉ; tạo voice trong quyền đã có, cache theo input/version. Dùng audio thực đo khóa cue/shot frames; conflict thời lượng trả director, không cắt hoặc speed-up ngầm.
7. **Character performance & animation** — intent → anticipation → action → contact → reaction → settle. Action clock xuyên cuts, props chuyển owner đúng event, state thế giới không reset. Idle chỉ secondary motion.
8. **Cinematic pilot** — đoạn liên tục đại diện, có hình/tiếng thật, hành động quan trọng và chuyển cảnh. 30–60s là gợi ý sample, không luật cho mọi phim. Xem real speed, pose/cut checks, nghe voice và room tone; kiểm nền ở đầu/giữa/cuối chuyển động camera và góc xéo lộ mép set nhiều nhất. Vùng trống lớn do thiếu bối cảnh cần sửa trước render dài; khoảng trống có chủ đích phải được giải thích trong shot plan. Sửa rồi freeze manifest.

**G2 Pilot Verified:** actual image/audio/action/transition, continuity/voice/cinematic reviews và current input manifest; không unresolved blocking. Storyboard hay animatic tĩnh chưa đủ. Chỉ PASS đúng scope pilot; không suy whole film verified.

## Stage C — Post-production

9. **Segmented rendering** — benchmark đo thời gian/tài nguyên; capture theo shot/chapter với manifest/receipts, deterministic seed/frame clock; check process/outcome trước retry. Giữ cache không ảnh hưởng khi dependency proof đủ.
10. **Editing & sound mixing** — edit theo measured frame endpoints, voice/music/ambience stems, cue coverage; narrative pauses và chapter transitions theo ý nghĩa. Contact sheet + frame mỗi shot, thêm boundaries/contact poses và sequence real-time.
11. **Final encoding & packaging** — MP4 + source/storyboard/timeline/camera/cues/subtitles/keyframes/contact sheet/report/hash manifest. Media lớn ngoài Git, trong thư mục cục bộ đã được người dùng cho phép. [Capture/QA](.agents/skills/script-to-papercraft-film/references/capture-and-qa.md) là checklist kỹ thuật cụ thể.

**G3 Technical Verification:** current evidence cho frame coverage, PTS, audio sync/end, full decode, source fidelity, subtitle coverage, deterministic seek/render và delivery integrity; applicability exceptions phải có lý do. Đếm file không chứng minh decode pass. Lấy frame từ MP4 đã encode, không chỉ preview trước encode.

## Stage D — Acceptance

12. **Independent creative & technical review** — reviewer đọc raw artifacts/current hashes, xem/nghe scope thực; severity/locators/evidence, producer revise, recheck. Có thể dispatch trước G1/G2 nếu runtime hỗ trợ. Không hỗ trợ thì self-review và independent NOT_VERIFIED, không giả agent.

**G4 Final Human Acceptance:** người dùng chấp nhận thực tế đúng revision/delivery hash. Không lấy AI consensus, source upstream approval hoặc câu khen bản cũ làm acceptance bản mới. Internal work tiếp tục trong quyền đã có; G4 PENDING là trạng thái bàn giao hợp lệ, không là lý do xin phép từng việc nhỏ.

## Kết thúc bước và revision

Ghi output, đúng input snapshots, checks pass/fail/blocked/not-run, preview nếu có media, findings, limits và next owner. Commit riêng mỗi sub-phase đã kiểm; không push nếu chưa yêu cầu. Không sửa vendor/provenance hoặc historical film để làm test pass. Review và acceptance tách nhau: [quality gates](studio/quality-gates/README.md). Resume không tự dispatch hoặc overwrite outputs.

## Shared runtime Phase 02

Trước assets: resolve đúng channel/format/series/film và freeze effective profile; dependency impact khi profile đổi. CANDIDATE là trạng thái creative, không source/production approval. Dùng [runtime đã triển khai](runtime/README.md); scene/motion/props/camera intent vẫn film-local.

Capture dùng source/profile/scope/revision binding cùng timeline/diagnostics; không gọi server ví dụ lịch sử. Contact oracle do film adapter cung cấp. Sau concat/mix/mux, kiểm decoded audio content và endpoints, PTS/subtitles/full decode; chỉ publish final sau checks. Khi resume kiểm writer/process và verified prefix, giữ partial không rõ kết quả. Regression của hai pilot không tự là G2/G4 cho phim mới.
