# Workflow probe — 11:20, revision r3

Ngày 02/12/2026 (Việt Nam). Source commit `aadf12fc8ec8f3290824df2f90c3aca2c83a1b6a`. Đây là kiểm thử pre-production của workflow Narrative; **không đóng Phase 02**.

## Kết quả

Từ thư mục chưa có, đã dùng `new_film.py` → bảo toàn nguồn → map vai lời kể → freeze profile Narrative → khai báo reuse → storyboard/camera → adapter diễn xuất → test card → MP4 silent. Preview 8 giây, 2 shot, 240 frame, 1920×1080/30 FPS. Source u004 “Mười một giờ hai mươi, bạn hết việc để gõ.” giữ nguyên. Full FLAGSHIP-014 203 dòng được giữ byte/hash; các unit còn lại ngoài scope, không tuyên bố coverage toàn phim.

Xem [preview](../../../films/muoi-mot-hai-muoi-probe/media/r3/preview.mp4), [source/cách chạy](../../../films/muoi-mot-hai-muoi-probe/README.md), [storyboard](../../../films/muoi-mot-hai-muoi-probe/storyboard.md), [camera + timing thị giác](../../../films/muoi-mot-hai-muoi-probe/timeline.json), [test card](../../../films/muoi-mot-hai-muoi-probe/media/r3/preflight/test-card.jpg), [pose sequence](../../../films/muoi-mot-hai-muoi-probe/media/r3/review/pose-sequence.jpg).

## Kiểm hồ sơ giọng

Hai raw sample An được tạm chấp nhận, narrator vẫn riêng. Quyết định chỉ áp dụng mẫu; ghép vào pilot **DEFERRED_BY_USER**. Lượt này không gọi TTS, không thêm audio, không chỉnh delivery đã có. Source approval upstream vẫn pending human; quyền thử workflow không là canonical full-film approval. Câu u004 có role narrator nhưng audio/duration thực đo để null.

## Kiểm pilot cũ

[Self-review](pilot-review.md), [input hashes](pilot-review-inputs.json), [execution](execution.json). Đã xem contact/pose sheets của retail runtime-r4 và office narrative-r1; không xác nhận đã xem/nghe video1×. Không có native agent dispatch trong inventory được kiểm; không giả lập Independent Reviewer. WR-01 là gợi ý bố cục ở office s08, không kết luận pacing lỗi từ ảnh.

## Kiểm workflow mới và continuity

Reuse3 nhóm artwork: Minh, office, laptop từ factory film-owned. Adapter ẩn An và screens cũ, thêm screen tháng một/11:20. Không copy scene/timeline/audio cũ; không thay runtime, vendor, examples hoặc profile frozen của phim cũ. Factory vẫn tạo An rồi mới ẩn, một giới hạn hiệu suất chưa tối ưu.

Một registry/instance set, một world/action clock. Hai camera cùng phía trục Minh→laptop; cut f104→105 nằm trong release f90–130. Browser đo actual hand anchors cả240frame, max sai số `2.48e-16` world unit; laptop giữ một owner Minh. Numeric check không tự chứng minh contact đẹp hoặc diễn xuất tốt.

## Technical QA

146 Python regression tests PASS (6.152s). Intake/source/overwrite/stale-input/invalid-revision checks PASS; Node motion check PASS; package167 pinned files/54 links PASS. Pixel seek-repeat PASS, không page errors, Chrome158.0.8127.38. MP4 full decode, đúng240frame, mọiPTS trên lưới30FPS, decoded frame hashes sau concat bằng hai segment đúng thứ tự. Không có audio stream theo thiết kế.

[Evidence record](probe-evidence.json) đã được executable validator kiểm PASS; đây là contract cơ học, không là semantic/creative/release approval. [Technical QA](probe-technical-qa.json), [52 frozen inputs](probe-input-manifest.json), [2 segment receipts](probe-segment-receipts.json), [delivery hashes](probe-delivery.json).

## Creative self-review và revision

Đã nhìn r3 test card, character sheet trước/sau, environment, encoded pose sequence và cut boundaries. Mặt sau tóc/áo đọc khác mặt trước; sổ/bút không còn nằm dưới laptop. Động tác rút tay có các pose trước, tại và sau cut; không dùng zoom thay diễn xuất. Một lỗi layout confirmed ở r1 đã được sửa. Không phát hiện discontinuity số học trong240frame đã kiểm.

Góc1 lộ bề dày/cạnh giấy; laptop trong góc2 che một phần tay. Cần xem1× để đánh giá độ rõ của động tác và khoảng dừng. Không chấm narration, emotional impact, timing/animation quality hoặc tổng creative score từ ảnh. Full-speed audiovisual **NOT_VERIFIED**, independent review **BLOCKED_CAPABILITY**. G2 **NOT_VERIFIED** vì đây là silent probe; G4 **NOT_REQUESTED**.

Một vòng sửa creative, ba revision output: r1 có hai segment nhưng layout sổ chồng laptop; r2 chỉ là preflight chưa sửa do chuỗi shell tiếp tục sau guard fail; r3 là bản hiện hành. Giữ artifacts cũ, không sửa hash/receipt lịch sử. [Revision log](probe-revisions.json).

## Số đo và hiệu suất

| Công đoạn r3 | Số đo |
|---|---:|
| Test card/character/environment preflight | 21.752s |
| Capture session gồm diagnostics/khởi tạo/đóng phiên | 47.767s |
| Hai segment trong session trên | 14.859s |
| Finish, full decode, sheets | 5.886s |
| Verification qua evidence runner | 3.949s |

Các mốc orchestration được ghi trước khi bắt đầu: pre-production 325.768s; asset + animation authoring 80.467s; adapter authoring ban đầu 120.161s. Đây là khoảng wall-clock gồm calls/waits, không là active labor; chưa bao gồm mọi điều tra/sửa/báo cáo. Không cộng thành tổng hiệu suất phim hoặc ước lượng cho18–23phút.

R1 capture320.199s trong khi hai segment12.744s; r3 capture47.767s. Chưa xác định nguyên nhân độ trễ r1; lệnh ngắt trả “no such process” vì phiên tự hoàn tất trước đó. Không có job retry chồng phiên. Resource usage và agent execution/overhead chưa đo; số invocation agent phụ bằng0.

Initializer tạo9 files;22 film-local files trước README báo cáo,52 render inputs gồm dependency ghim. Có 205 dòng code production cục bộ (tính cả HTML),52 dòng focused tests; không sửa shared runtime. [Metrics đầy đủ](probe-metrics.json) giữ cách đo và lỗi tooling, không đổi thời gian chờ thành telemetry agent.

## Nhận định và việc còn lại

Workflow đã chạy qua một dossier mới với asset reuse và hành động mới. Tuy nhiên, initializer chỉ tạo hồ sơ; cần tự viết adapter/entrypoint cho scene mới. Shared finish hiện yêu cầu âm thanh thật nên preview silent dùng bước concat nhỏ cục bộ. Đây là friction có evidence, chưa đủ lý do mở rộng framework.

Ưu tiên tiếp theo: review1× có reviewer/context phù hợp; đo riêng lifecycle capture nếu độ trễ lặp lại; chỉ chuẩn hóa template adapter hoặc tách factory chọn asset khi một phim thực tiếp theo cần. Không promote ba asset thành library canonical chỉ từ bài thử8giây. Kids tiếp tục hoãn; không mở Phase03. Chưa cần thêm TTS hoặc ghép giọng để hoàn tất scope kiểm thử này.

## Commit và media

- `cd1bb73`: tạm chấp nhận mẫu giọng, hoãn integration.
- `8356c1c`: review pilot trong phạm vi ảnh đã quan sát.
- `aadf12fc8ec8f3290824df2f90c3aca2c83a1b6a`: dossier/source/scene/tests/cách tái dựng bài thử.
- Commit chứa chính báo cáo này là milestone evidence kế tiếp; xem `git log -- docs/phase-02/workflow-check/probe-report.md`.
- Media local: `/Users/trankhanh/MyFolder/Tools/papercraft-studio/films/muoi-mot-hai-muoi-probe/media/r3`; MP4 SHA-256 `b80dafae03e7b9a757be0a5f016db5e94f2af55d2c6c2af4790f768a32857332`, 7133280 bytes. MP4/WAV/cache không commit; không có upload.
