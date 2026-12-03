# Production calibration — measured scope và giới hạn

Số liệu chốt hồ sơ ở `production-calibration.json`; snapshot sau commit ở [completion receipt](/Users/trankhanh/Movies/Papercraft/exp-av01-part1-20261203/delivery/completion-receipt.json). Clock bảo thủ bắt đầu **13:40 ngày 03/12/2026, giờ Việt Nam** (06:40 UTC), deadline 15:10 cùng ngày; không reset sau handoff. Các công đoạn song song không được cộng thành human-hours.

|Công đoạn|Dữ liệu|
|---|---|
|Input/environment/profile/art/storyboard revalidation|Trong cửa sổ đầu của task; 176-test baseline 10.031s. Không có stopwatch riêng cho đọc/đối chiếu.|
|Rig, asset, motion, contact preparation|Được làm chung trong khoảng 06:49–07:09 UTC với targeted corrections; không có measured labor split nên không gán phút giả cho từng vai. Có reuse substantial source từ interrupted prior chat, không tính toàn bộ inherited work là effort mới.|
|Audio preparation|Hai trial prepare hiện tại 0.144s và 0.158s, bao gồm timeline/wrappers/synthesis; không phải riêng thời gian thiết kế âm thanh.|
|Current frozen mesh precheck|54.744s, cả hai trial; actual 480 frames + reverse/random và mutations. Các development previews/failures được tính riêng trong reserve.|
|MT1 primary capture process|47.622s; per-shot WebCodecs/encode 12.183s. Startup/browser cleanup/diagnostics nằm trong phần chênh.|
|MT2 primary capture process|19.873s; hai shot tổng 10.062s.|
|Finish/mix/QA/decoded samples|MT1 3.419s, MT2 3.103s.|
|Rendering/previews/fixtures|Tracked cộng conservative fixture allowance 331.983s; thêm 120s dự phòng cho decoded inspection/fixtures chưa đo riêng → **451.983s ≈7.53 phút**, dưới 30 phút. Đây là conservative ledger, không gọi toàn bộ là GPU render.|
|Review|Coordinator sampled encoded frames, chưa full-speed; fresh CLI reviewer chạy trong cửa sổ ~07:15–07:20 UTC, chồng lấp coordinator. Không quy thời gian agent này thành human labor.|
|Failures|0 failed primary; 3 failed development preflights được giữ lại; 1 staging dependency failure; 1 premature finish bị lock từ chối trước khi ghi post outputs. Không retry creative launch.|
|Storage|Khoảng 248MiB logical bytes, gồm failed staging/previews, raw segments, audio, decoded diagnostics và delivery aliases; dưới 2GiB. Hard links có thể bị đếm hai lần trong logical measure nên bảo thủ.|
|Shared vs local|0 shared-code changes; local source, budget/staging adapters, contact/test oracles và dossier. Existing pinned runtime/vendor/Three được copy nguyên byte vào media workspace.|
|Human/financial/token|0 active human hours được ghi trong execution; không có công cụ đo independent human effort. Không gọi paid service/asset; actual monetary token cost NOT_MEASURED. Parent token usage unavailable. Reviewer CLI usage được lưu nguyên số trong JSON, không extrapolate thành chi phí tiền.|

Planning estimate duy nhất có thể hỗ trợ ở đây: nếu giữ 960×540/30fps, mesh complexity và máy hiện tại, dành khoảng **2–8 phút cho một capture/encode 56s** là một envelope sơ bộ, độ tin cậy thấp, dựa trên 22.24s per-shot render của 16s trial và biến động startup/cleanup. Đây không phải báo giá/thời gian full production và không cấp quyền chạy phim dài. Không bao gồm thiết kế, sửa acting/contact, full-speed review, retry hay 1080p; đổi độ phân giải cần benchmark mới. Remaining blocker chính là staging/readability và evidence, không phải throughput đã đo.

Giới hạn enforcement: launch ledger/file lock thực sự đã dùng; time alarm và media watcher với margin64MiB hoạt động cho production operations, logical tests kiểm các boundary. Không hard-enforce active human hours hoặc billing. Development inspections được kiểm clock/disk và charge bảo thủ; không claim OS-level quota cho toàn hệ thống.
