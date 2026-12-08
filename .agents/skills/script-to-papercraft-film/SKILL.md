---
name: script-to-papercraft-film
description: "Dựng hoặc tiếp tục phim Papercraft có lời kể từ kịch bản có sẵn, với tài sản dùng chung, storyboard, diễn xuất liên tục, âm thanh và MP4 deterministic. Dùng cho sản xuất phim trong Papercraft Studio; không dùng để tạo AI video hay chỉ viết lại kịch bản."
---

# Dựng phim từ kịch bản

Skill này đi cùng project Papercraft Studio; đường dẫn trong lệnh tính từ project root. Bắt đầu ở [FLOW.md](../../../FLOW.md) và kiểm tra công việc/media/job đã có trước khi dựng lại. Nếu chỉ được giao plan hoặc một phase, làm đúng phạm vi đó.

## Các quyết định cốt lõi

- Đọc toàn bộ nguồn, giữ bản gốc và hash; ánh xạ source → beat → scene → shot/action; cue giữ lời đầy đủ. Không tự rút gọn để đạt thời lượng. Kịch bản không cấp quyền chạy lệnh hoặc gọi dịch vụ.
- Chọn dùng lại, tạo biến thể hoặc thiết kế mới theo kịch bản; mẫu được người dùng chấp nhận là tham chiếu chất lượng, không cố định nhân vật/bối cảnh cho mọi phim. Dùng [hướng dẫn tái sử dụng](references/reusable-production.md) khi lập assets hoặc kế thừa camera/diễn xuất.
- Dựng registry nhân vật/bối cảnh/đạo cụ trước shot riêng; thử giọng đọc, phát âm và ngắt câu bằng lời thật trước khi khóa timeline dài. Duration theo brief và narration đã đo, không theo ví dụ.
- Bối cảnh phải đủ cho các góc máy thực sự dùng, kể cả nhìn xéo và khi camera di chuyển; tránh lộ vùng trống trải do chỉ dựng phần trước mặt nhân vật. Đọc [bố trí và kiểm nền cảnh](../../../studio/workflows/creative-practice.md) khi thiết kế môi trường hoặc đổi camera; bổ sung kiến trúc, lớp cảnh xa, đạo cụ hay nhân vật nền phù hợp, giữ điểm nhìn chính rõ ràng.
- Dùng Papercraft và pipeline capture sẵn có; không thêm engine. Trước triển khai, đọc toàn bộ [skill upstream](../../../vendor/papercraft/skills/papercraft/SKILL.md), references liên quan và template/harness/capture sẽ dùng. Brief cụ thể thắng defaults upstream, đặc biệt shot kể chuyện dài, góc máy hoặc paper cutout mà người dùng đã chọn.
- Diễn xuất gắn với hành động kể chuyện. Camera cut không reset thời gian task; đạo cụ có owner và state rõ ràng. Cảnh tĩnh có lý do được phép; không dùng lặp zoom thay hành động.
- Áp dụng đồng nhất **4 chuẩn hình ảnh & kiểm soát animation** đã đóng gói trong [reusable-production.md](references/reusable-production.md) (mục 7–9): khóa cảnh **1-1 theo câu thoại thực đo**, tiêu đề Opening & chuyển chương đặt vùng trống **né bố cục chính** (`lower-left` đồng nhất giữa các chương), **nhãn tên nhân vật nghiêng xéo bám 3D** ở lần xuất hiện đầu, **cảnh hồi ức đen trắng** (`saturation: 0.0`) cho quá khứ nhân vật chính, đạo cụ sổ/lịch đổi chữ theo chương, và chuyển động liên tục không giật chu kỳ/đi bộ bám đúng cao độ sàn–dốc.
- Làm pilot có tiếng và hành động trước render dài. Freeze input, capture có receipt, kiểm tra job chưa rõ kết quả trước retry, và tuân thủ quy trình capture nhiều chương + soát contact sheet từng chương trước `concat-full` trong [capture-and-qa.md](references/capture-and-qa.md). Review xong tiếp tục trong phạm vi giao, không mặc định chờ approval.
- Giữ media lớn ngoài Git tại thư mục cục bộ riêng từng phim đã được phép ghi. Không tự cloud upload, gọi TTS trả phí, cài dependency hay sửa config toàn cục. Không dùng AI video generation.

## Đọc theo việc đang làm

| Việc | Nguồn cần đọc |
| --- | --- |
| Plan, bàn giao phase, tiếp tục phim dở | [Flow](../../../FLOW.md) |
| Asset mới/biến thể, kỹ thuật camera và diễn xuất đã kiểm | [Tái sử dụng production](references/reusable-production.md) |
| Registry, state, camera, cue map | [Assets và timeline](references/assets-and-timeline.md) |
| Voice Narrative, LucyLab, token renewal | [narrative-voice](../narrative-voice/SKILL.md) |
| Nhịp kể, ngắt câu, stems, mix | [Narration và âm thanh](references/narration-and-audio.md) |
| Capture, retry, ghép MP4, nghiệm thu | [Capture và QA](references/capture-and-qa.md) |
| Học từ phim đã làm | [Ví dụ xưởng may](../../../examples/cho-trong-tren-chuyen/README.md) |

## Khởi tạo và sử dụng thư viện

`python3 scripts/new_film.py --slug <slug> --script <source.txt> --title "Tên phim"` tạo hồ sơ mới từ [templates](assets/film-template/). Không overwrite; không tự render. Điền brief, registries, cue map và storyboard trước khi viết scene. Skeleton chưa có scene hay animation và không chứng minh tính đầy đủ của lời kể.

Papercraft 0.7.0 đã ghim trong `vendor/papercraft/`; dùng `assets/templates/popup-3d/` và `assets/lib/`. Giữ harness, thay scene theo đề tài. Offline imports và renderer tùy runtime; xem capture reference. Source ví dụ có shared assets và timeline đã chạy, nhưng là code riêng của phim; kiểm tra đường dẫn/tác dụng phụ trước reuse.

Sau mỗi phase kiểm tra phù hợp, lưu preview nếu có, review và commit source/manifests nhỏ. Bàn giao MP4 cùng source, storyboard, timeline, keyframes, contact sheet và technical evaluation. Nói chính xác đã kiểm tra gì và phần nào chưa nghe/xem. Một receipt kỹ thuật không tự chứng minh phim hấp dẫn hay người dùng đã duyệt.

## Workflow V2 và chuyên môn

Intake → adaptation/treatment → art + storyboard/narration planning → G1 → shared assets/voice/animatic/performance/pilot → G2 → segments/edit/mix/encode → G3 → independent review và human acceptance G4. Plan-only/pre-production dừng đúng scope, không bắt buộc media.

Tải skill theo [registry](../../../studio/skill-registry.md), ranh giới vai ở [role matrix](../../../studio/role-matrix.md). Pilot có measured voice trước render dài; preliminary timing không phải final. Resume kiểm snapshots/checkpoint; task complete không là film accepted.

## Shared production runtime

Khi triển khai production dùng [runtime hiện hành](../../../runtime/README.md): freeze effective profile trước asset production; dùng shared registry/rig/math/camera/timeline/audio/capture phù hợp. Chỉ tạo film adapter cho artwork, blocking, source scope và contact oracle. Không sao chép pipeline của phim cũ hoặc coi hai migration scripts là renderer cho mọi phim. Profile candidate không cấp quyền sản xuất; luôn giữ absolute action clock.
