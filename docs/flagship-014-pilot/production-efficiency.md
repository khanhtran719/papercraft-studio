# Production efficiency — số đo và phần chưa đo

Phạm vi: một sequence dài 35,2333 giây, 8 shots / 2 nhân vật / 1 office / 1 laptop thuộc An. Số đo máy từ receipts, không quy đổi thành tốc độ dựng toàn bộ phim. [JSON metrics](production-metrics.json) giữ giá trị đầy đủ và nguồn đo.

| Công đoạn | Thời gian thực đo | Giới hạn |
|---|---:|---|
| Voice synthesis/cache 14 cues | 5,746 giây | Lần synthesis thành công; không cộng thời gian đọc/sửa code |
| Sound synthesis | 1,293 giây | Music, room tone, SFX cục bộ |
| Preview lần đầu | 14,801 giây | 3 boards và 17 samples |
| Preview sau sửa camera | 13,185 giây | Cùng frame set |
| R1 capture 8 segments + browser checks/boards | 57,378 giây | Render đầu, trước independent review |
| R1 mix/encode/extract/technical QA | 55,462 giây | Gồm tạo 31 encoded keyframes và sheets |
| R1 delivery check | 6,535 giây | Hashes, source/subtitle/audio, rendered contact checks |
| R2 capture 8 segments + browser checks/boards | 54,758 giây | Sau sửa camera và tay |
| R2 mix/encode/extract/technical QA | 49,883 giây | Current encoded delivery |
| R2 delivery check | 5,391 giây | Current source/input hashes |

Pre-production, asset preparation và animation authoring: **NOT_MEASURED** riêng từng stage. Mốc started/resumed không phải thời gian lao động liên tục. Không dùng wall span của chat hoặc estimates để điền các ô này.

Hai vòng creative revision: vòng đầu cải thiện insert s03/s04 và phản ứng s07, cùng nét mặt Minh; vòng hai xử lý hai MINOR findings R01/R02 của independent reviewer bằng góc nhìn UI và đường rút tay. Có 5 preview invocations tổng cộng; timing hai thử framing trung gian R2 không giữ riêng nên ghi NOT_RETAINED, không ước lượng. Pure motion checks và 280 rendered anchor samples không phát hiện lỗi owner/contact tại phạm vi kiểm; chưa có full collision/continuous AV perception nên không claim tổng lỗi continuity bằng 0.

Capture manifest gồm 18 input files; post manifest 23 inputs; 31 encoded keyframes, 3 review sheets và 3 art boards. Đây là tập đầu vào/sản phẩm thực dùng; không tính mọi report hoặc mọi file nguồn làm “artifact bắt buộc” để chứng minh năng suất.

Tái sử dụng 4 nhóm kỹ thuật: Papercraft/PaperKit/harness/capture; retail layered front/rear rig và card/box helpers; voice cache/pause functions; frame-exact edit/mix/verification. **0 asset được promote chính thức từ shared library**. Không đổi tên vật thể cũ thành asset mới; office, screen states, bố trí hai người và action timing viết riêng. `production-metrics.json` liệt kê line counts các file mới/adapted; đó không phải số dòng viết từ đầu vì có tái sử dụng.

R2 render process self CPU 0,785 giây; child CPU 128,608 giây. High-water RSS self 186.892.288 bytes, child 996.573.184 bytes trên macOS; không phải tổng RAM đồng thời của tất cả process. R1 reviewer có một attempt lỗi kết nối 290,19 giây và một attempt hoàn tất 340,72 giây; R2 recheck đầu lỗi license 335,63 giây; retry hoàn tất 109,32 giây (CPU user 3,59 giây, system 2,96 giây, high-water RSS 244.924.416 bytes). [Receipt R2](execution-receipt.json) và [failed attempt](recheck-attempt-1.json) giữ số đo cùng logs. Không tính thời gian lỗi license là thời gian render. Đây là whole-process time gồm model/tool/I/O, không phải orchestration-only overhead; phần overhead riêng vẫn **NOT_MEASURED**.

Điểm giúp tiết kiệm ở lần này là giữ rig/harness và khóa audio trước animation/capture. Điểm còn tốn công là blocking tay/máy, góc insert và đọc phản ứng bằng hình. Hai mẫu retail và office chưa đủ chứng minh chi phí dựng phim 18–23 phút hoặc mức năng suất ổn định.
