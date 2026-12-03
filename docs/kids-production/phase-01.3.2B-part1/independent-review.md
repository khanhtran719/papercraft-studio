**av01_part1_frozen_review — HOLD.** MT1 và MT2 đều **INSUFFICIENT EVIDENCE** để phê chuẩn motion; khuyến nghị full AV01 hiện tại: **NO-GO**.

Review áp dụng remit được giao, không xác nhận named-agent runtime. Tính độc lập producer–reviewer ở cấp runtime **NOT_VERIFIED** vì chưa có execution receipt đối chiếu. Không sửa file, render, cài đặt, upload hoặc khởi chạy revision.

Đã xác nhận HEAD `62d9240fcee4ddd9f65e74ae8865a16d76f38bbb`, đọc toàn bộ source/adaptation, task contract và rubric. Hash source/adaptation khớp binding. Hash tính trực tiếp từ hai MP4 khớp chính xác:

| Trial | SHA-256 |
|---|---|
| [MT1](/Users/trankhanh/Movies/Papercraft/exp-av01-part1-20261203/workspace/films/exp-av01-part1/media/mt1-r1/segments/pilot.mp4) | `0e33146d53ffdd801a013d39e1a2c42d8b591b836f8300db173e432bacf9b264` |
| [MT2](/Users/trankhanh/Movies/Papercraft/exp-av01-part1-20261203/workspace/films/exp-av01-part1/media/mt2-r1/segments/pilot.mp4) | `995e5384d904d4e357dd1ef32d27d615b50524b8aa6703bd1b920456b29ea061` |

**Modality: FRAME_SEQUENCE_ONLY.** Đã xem hai contact sheet gồm 17/18 mẫu và mở riêng 13 frame ở kích thước 960×540. Chưa xem chuyển động tốc độ thực hoặc nghe âm thanh. Locators bên dưới là frame/thời gian cục bộ từng clip.

`ffprobe` đọc trực tiếp xác nhận mỗi clip **8 giây, 240 frame, 30 fps, 960×540**, H.264 + AAC stereo 48 kHz; hai stream cùng endpoint, không subtitle. QA hiện có ghi full-decode/audio-content PASS; browser diagnostics ghi contact/seek PASS. Tôi không chạy lại các kiểm tra đó và không dùng chúng để duyệt diễn xuất.

Điểm mạnh có bằng chứng: chất liệu giấy và nhận diện nhân vật nhất quán; MT1 f120/4,00s → f210/7,00s cho thấy picnic đổi hướng trong bố cục master ổn định, các đạo cụ vẫn hiện diện. MT2 f89/2,97s → f90/3,00s giữ vị trí tương đối qua cut. f135/4,50s → f150/5,00s → f210/7,00s cho thấy thay đổi đầu, thân và gối của Clover; lá treo ở miệng rùa đọc rõ hơn tại f210. Đây là bằng chứng tư thế/trạng thái, chưa chứng minh độ mượt hoặc nhịp hài.

Các finding đáng xử lý:

- **F01 — MT2, A8, MAJOR; CAMERA / OBJECT INTERACTION.** Tại f45/1,50s, **f60/2,00s** và f75/2,50s, vùng lá–miệng chen giữa đầu rùa, rau trong giỏ và cánh tay Clover. Ở f60, đúng mốc ownership chuyển sang miệng theo diagnostics, đường biên lá khó tách khỏi đầu rùa. **Quan sát:** tiếp xúc chưa đọc rõ trên frame; không kết luận teleport hoặc transfer sai. **Giả thuyết:** chồng hình và màu xanh gần nhau làm yếu thông tin cắn. Tin cậy cao về chồng hình, trung bình về ảnh hưởng khi chạy thật. Đề xuất nếu revision được duyệt: tạo khoảng trống quanh miệng–lá, tách tay Clover khỏi vùng tiếp xúc và giữ silhouette lá rõ trước/sau bite.
- **F02 — MT2, A8→A9, MODERATE; CAMERA / ANIMATION.** f30/1,00s–f60/2,00s đặt đầu rùa sát mặt Clover; hướng mắt Clover chưa phân biệt rõ đang theo đĩa hay nhìn rùa. **Quan sát:** eyeline mơ hồ; **giả thuyết:** khoảng cách hiểu biết giữa khán giả và Clover bị yếu trước trigger f102/3,40s. Chưa đủ bằng chứng kết luận reveal sai thứ tự. Tin cậy trung bình. Đề xuất: làm rõ mục tiêu nhìn/động tác với đĩa trước trigger, rồi tách rõ chuyển nhìn xuống và nhận ra.
- **E01 — Cả hai trial, toàn 0–8s, MAJOR evidence gap; domain UNKNOWN, director điều phối.** Chưa có full-speed AV observation trong review này; QA cũng khai cùng giới hạn. Natural gait, foot sliding theo thời gian, trọng lượng, timing, perceived contact và đồng bộ/độ dễ chịu âm thanh vẫn UNKNOWN. Cách đóng gap trước tiên là xem/nghe chính hai MP4 hiện tại, không cần launch mới.

Điểm chỉ áp dụng phần đọc được từ mẫu hình, theo anchor 0–4:

| Dimension | MT1 | MT2 |
|---|---:|---:|
| Visual Information Readability — mẫu hình | 3/4 | 2/4 |
| Camera & Staging — mẫu hình | 3/4 | 2/4 |
| Fidelity; Acting; Motion; Contact/Props; AV Coherence; Technical Presentation đầy đủ | UNKNOWN | UNKNOWN |

Hai dimension được chấm có trọng số **20/100**; **80/100 chưa chấm**. Không quy đổi thành tổng điểm chất lượng phim. Metadata hợp lệ chưa đủ chấm Technical Presentation đầy đủ vì chưa nghe/xem toàn clip.

| Phạm vi | Verdict |
|---|---|
| MT1 — Motion & Prop Support | **INSUFFICIENT EVIDENCE** |
| MT2 — Leaf Bite & Reveal | **INSUFFICIENT EVIDENCE**, kèm F01/F02 |
| Clover / Tortoise performance rigs | **PARTIAL** — có pose/state evidence |
| Non-verbal delivery | **PARTIAL** — cấu trúc media xác nhận; cảm nhận AV UNKNOWN |
| Narrative regression | **NOT_RUN** trong review này |
| Full AV01 production | **NO-GO ở mức bằng chứng hiện tại** |

Director/producer cần đối chiếu full-speed AV với F01/F02 trước quyết định sửa hoặc xin revision launch. Hai launch đã hoàn tất; review này không cấp quyền launch thêm, không xác lập G2/G4 hoặc audience acceptance.