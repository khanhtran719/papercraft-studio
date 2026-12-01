# Revision và recovery log

Hai vòng creative sửa có phạm vi, ghi theo nhóm thay đổi đã thực hiện trong phiên dựng; không có stopwatch cho từng vòng. Không bịa execution receipts của một agent khác.

| Lần | Vấn đề | Thay đổi | Evidence / kết quả |
|---|---|---|---|
| Creative R1 | Texture gắt và tay nghỉ gãy góc | Giảm normal/tone của card; điều chỉnh bend tay hai đoạn | Final visual-test/character-sheet; texture vẫn còn khá mạnh, xem C03. Không giữ immutable ảnh trước/sau đầy đủ nên không định lượng cải thiện. |
| Creative R2 | An bị cột cửa che; elbow khi phone gần đầu thiếu hợp lý | Dời endpoint An tới [-4.2,0,4.5]; sửa bend plane tay khi nâng; Huyền chỉ bằng tay trái | Encoded f1937 xem lại: phone và khuỷu tay đọc được, An trước cửa; chưa review chuyển động real-time. |
| Capture T1 | Pixel reverse-seek fail trước khi encode segments | Gọi `ctx.setFocus(...c.target)` cùng camera step để focus không dùng target frame trước | Job 22012 kết thúc fail trước segments; job 25471 chạy lại và hoàn tất năm segments. `browser-checks.json` ghi pixel repeat PASS. Hash ảnh fail ban đầu không được lưu; không bịa. |
| Metadata D1 | registry bag anchor z=0.8 là giá trị cũ, evaluator/render dùng 0.35 | Sửa registry thành [1,2.62,0.35], khai paper-layer offset +0.06 | `verify_delivery.py` đối chiếu với rendered anchor f0 và các contact samples; không đổi picture/input capture. |
| QA helper T2 | Python hệ thống không có `hashlib.file_digest` | Hash theo block bằng stdlib tương thích phiên bản hiện có | Helper chạy thành công; đây là lỗi portability của script kiểm tra, không lỗi video. |

Không có vòng creative R3. Các C01–C05 chưa giải quyết được giữ OPEN/DISCLOSED; không đổi thành RESOLVED để đóng báo cáo. Không render lại vì sửa tài liệu không ảnh hưởng input manifest. MP4 r2 đã đo/verify, không chỉnh âm thầm sau creative review.
