Không phát hiện lỗi code có thể hành động trong đúng ba module đã staged. Đây là review kỹ thuật độc lập cho `n015-threshold`, với rotation/scale hiện tại là identity; không phải chấp thuận thiết kế, production hay con người. Source vẫn PENDING, G1 HOLD.

`layout.mjs` là nguồn layout chung; hai adapter gọi cùng `assemble`. Guestroom dịch từ `[0,0,0]` tới `[29.7,5.61,1.2]`, kitchen giữ `[24,0,0]`. Ownership của actor, loose prop, contact và camera được khai báo rõ. Mốc 805/806, 1219/1220 và cả 11 shot khớp timeline/evaluator. Desk/chair/door giữ local; phone và cup theo ownership riêng. Mapping clone đầu vào, giữ pose, dịch worldHands/worldFeet; adapter đổi các điểm world về local của rig trước khi pose. Registry/contact anchors tiếp tục dùng hierarchy thực; hai instance xây asset/scene riêng. Assembly entrypoint được thay bằng layout chung, tránh lỗi sibling actor của legacy assemble. Không có thay đổi vào evaluator hay output lịch sử trong R.

Đã kiểm tra README, primary reconciled result, verification, GREEN và receipt; chỉ đọc đoạn evaluator cũ liên quan và delta pilot-r2, không đọc lịch sử/measurement thô. Bằng chứng GREEN thực sự import ba module và chạy Three/rig/camera hiện có, không tạo renderer. Receipt khớp hash cả năm file test/core, exit 0; 16 hash dependency/source/profile/timeline khớp R hiện tại. Đây không phải bằng chứng renderer hoặc release.

Các check đã thực thi:

- `node run-green.mjs`: exit 0; import đúng `C/check.mjs`, argv `green`. Lần chạy đã sửa canonical path chỉ đổi nơi ghi temp/evidence sang D. Pass 1.881 frame mapping, 52 frame runtime, parity preview/production, world hand/foot/camera và contact desk tại 1770. Sai số Vy khoảng `7.23e-15`, Quỳnh `0`. Browser group ABSENT, server CLOSED, images/renderCalls 0.
- `node layout-boundaries.mjs`: exit 0; oracle riêng kiểm tra 1.881 frame, 11 shot, hai cut ownership, frame cuối 1880, từ chối input sai và tính bất biến của layout/timeline/point. Mã evaluator vẫn giữ quy tắc round/clamp cũ; mapper không clamp sang frame khác.
- Python audit receipt/source/core/pin: exit 0; core hash giữ nguyên, HEAD `4437681bf9f7bf531ffd13ff683afdeb47ecdb35` và hash production-state đúng pin. Chi tiết trong `evidence-audit.json`.

SHA-256 của đúng byte đã review:

- `layout.mjs`: `2254fd6de7681cf2f853a78946c0e65d1a9addc5168af12198bf3e577548875c`
- `assembly.mjs`: `1d1b4a1e5e716f4ffba76e52912b0edcc295d04059d77b538e6833ad3b386f1d`
- `adapters.mjs`: `9f6b4cdd019d4b808eb67701f36daa007adad748e20f82fed055c40f0d86369e`

Reviewer thực tế: CLI thread/session `01a23f9f-dcf5-7b41-b051-2b829b11548c`, khác author `01a23f98-46ea-77e2-a563-30e097be6e98`. Remit code_reviewer được thực hiện trực tiếp, không có agent phụ. Model/effort yêu cầu là gpt-6.1-sol/high; không có bằng chứng runtime để xác nhận model thực tế.

Giới hạn: chưa có renderer/views hay tích hợp production. Door/route/standing chỉ là candidate/proxy; không kết luận clearance, motion hay full-film acceptance. Không chạy suite rộng. Images 0; transport/active occupancy NOT_MEASURED.

Sự cố quy trình cần giữ trong handoff: wrapper đầu tiên so sánh `/var` với đường dẫn canonical `/private/var`, nên harness đã ghi lại `C/green-evidence.json` và tạo/xóa `C/.probe-*`, trái yêu cầu chỉ đọc. Ba core module và các input R không đổi. Không có hash GREEN trước review để chứng nhận evidence gốc được bảo toàn; không tự khôi phục khi thiếu byte gốc. Lần rerun đã sửa ghi trong D; GREEN hiện tại ở C không bằng byte với bản rerun trong D; không thể chứng nhận tính toàn vẹn của evidence GREEN gốc. Ngoài ra, giới hạn 12 kB đầu ra trích source đã bị vượt. Chi tiết ở `read-only-incident.json`. Các vi phạm quy trình này không được trình bày thành lỗi của code ứng viên.
