# Forward validation — Phase 01.7

Hai kịch bản chưa được dùng để xây baseline đã được chuyển thể ở mức tiền kỳ, theo phạm vi brief Phase 01. Execution mode là coordinator-direct; tất cả đánh giá sáng tạo là self-review. Không có công cụ spawn/followup trong runtime được cung cấp ở lần tiếp tục này. Không giả lập dispatch bằng chat hay bằng cấu hình agent.

| Case | Intake toàn nguồn | Thiết kế chi tiết | Phần còn lại |
|---|---|---|---|
| [Bán lẻ — FLAGSHIP-010](../../films/validation-retail/README.md) | 8 chương, 105 source units, 95 narration cues, 31 beats trong 25 sequences | 18 shots: r-open, r-count, r-end | Beat-level, chưa storyboard toàn phim |
| [Vận tải — FLAGSHIP-006](../../films/validation-transport/README.md) | 9 chương, 183 source units, 171 narration cues, 34 beats trong 28 sequences | 19 shots: t-open, t-delay, t-end, t-coda | Beat-level, chưa storyboard toàn phim |

Source units bao gồm cả tiêu đề/ghi chú không đọc; số cues thấp hơn không có nghĩa cắt lời. Các cue narration giữ nguyên text và thứ tự; tham chiếu một cue từ nhiều shots không cho phép phát lặp cue. Tests kiểm coverage, dòng nguồn liên tục trong từng sequence, các action runs xuyên cut và ước tính chưa bị coi là measured frames.

Mỗi case có provenance, context snapshots, analysis, treatment, emotional arc, visual bible, scene/shot/storyboard/camera, assets/performance/action plans, narration/sound/editing direction, continuity ledger, feasibility, review và revision/recheck. Có 54 artifacts đăng ký trong mỗi production-state. Mechanical PASS xác nhận các contract được kiểm, không tự chấm nghệ thuật.

## Fidelity và generalization

Hai bản source khớp nguyên byte với commit Narrative Lab bc4943c2c70ec3ccf2a137afb2ed0cebed300de3 và với source trong working tree tại lần kiểm cuối; 14 context snapshots cũng khớp commit đó. Xem [kết quả đối chiếu](final-logs/upstream-fidelity.json). Upstream có thay đổi không thuộc task này; không tuyên bố repository upstream sạch và không sửa các thay đổi ấy.

Bán lẻ giữ phân biệt chuyển khách/khách mới, chênh tồn/suy đoán mất cắp, tiền công/phân phối/vốn và cash/lợi nhuận. Vận tải giữ giờ nhận hàng, nghỉ của tài xế, trách nhiệm với chuyến giao cho đối tác, tiền rút của chủ và xe thuộc công ty. Art direction, nghề và motifs khác nhau; không dùng số chương, thời lượng hoặc camera cycle của xưởng may. Hai case là bằng chứng khái quát hóa ban đầu, chưa bao phủ mọi thể loại.

## Review, revision và so sánh

Initial proposals được giữ ở review/shot-design-initial.json. Self-review phát hiện hold budgets dài nhưng chưa có động cơ; revision giảm ngân sách hold theo ước tính lời và pause có chủ đích. Các action bị tách ID qua cut đã được nối lại; custody của xe được phân biệt với quyền sở hữu pháp lý. Recheck hiện tại không phát hiện lỗi blocking trong phạm vi tiền kỳ đại diện. Chưa nghe giọng để xác nhận nhịp kể tự nhiên.

[So sánh V1/V2](comparison/comparative-review.md) dùng cùng u004–u007 của retail. V1 có bốn shots thực sự được author theo FLOW/template baseline; V2 có năm shots trong r-open. [Kiểm tra phạm vi](comparison/comparison-check.json) xác nhận cùng tập nguồn. Cùng tác giả, V1 được author sau V2, không blind/randomized, không đo thời gian hay viewer response; đây là so sánh artifact design, không chứng minh quan hệ nhân quả hoặc tăng tốc sản xuất.

## Kết quả và giới hạn

- Full-source/contract checks: PASS cho cả hai hồ sơ. Hai mutation bỏ ending và reset bag owner bị từ chối.
- Representative design: PASS_WITH_NOTES, self-review 3,6/5 trên 75% trọng số đã đánh giá. Không phải điểm chất lượng phim; 25% performance/narration/emotional impact thực tế chưa kiểm chứng.
- Whole-film G1: HOLD cho cả hai vì các sequence còn lại chưa chi tiết. G2/G3/G4: NOT_RUN; upstream approval: PENDING.
- Resume CLI trả CONTINUE_STAGE_A, dispatch=false. Hai dossier không có task dispatch lịch sử; task lifecycle, writer conflict và interrupted recovery được thực thi bằng fixtures/CLI tests, không bằng đoàn sản xuất nhiều agent.
- Camera axes/eyelines phần lớn là chỉ dẫn bằng chữ, cần blocking/pose layout khi production; generic action phases chưa là curves hoặc rig. Đây là giới hạn tiền kỳ, không bằng chứng diễn xuất thực tế.
- Không render, tạo voice, art board hoặc contact sheet mới. Các preview này tùy chọn trong brief Phase 01; chưa có media mới để review.

Chi tiết kỹ thuật và receipts nằm trong [engineering-evidence.json](engineering-evidence.json), final-logs/ và [test matrix](test-scenario-matrix.md). Kết luận nghiệm thu toàn Phase 01 được lập riêng trong bước bàn giao sau 01.7.
