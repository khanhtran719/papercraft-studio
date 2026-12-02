# Kết quả thử voice — 02/12/2026

Đã triển khai CLI và lấy ba mẫu thật từ API LucyLab theo endpoint/voice người dùng cung cấp. Phạm vi là voice trial; narration/timeline phim hiện có chưa đổi. Không phê duyệt chất giọng, G2/G4 hoặc Phase 02 từ kết quả này.

## Lần gọi thực tế

Nguồn: ba câu đầu của `films/nguoi-viet-phan-tiep-theo/pilot/source-excerpt.txt`; giữ nguyên chữ, speed 1. Request thành công bắt đầu lúc 14:24:25–14:24:27 giờ Việt Nam. Media ở `films/nguoi-viet-phan-tiep-theo/media/lucylab-trial-20261202/` (Git ignored). [Live receipt đã bỏ URL/credential](live-result.json).

| File | Nội dung | Thời lượng đo | PCM samples |
|---|---|---:|---:|
| c0001.wav | An đem tới một lỗi mà bạn từng sửa hộ. | 2.344854 s | 112553 |
| c0002.wav | Cậu đã thử hỏi AI vài lượt; mỗi lượt lại đổi thêm một chỗ. | 3.766021 s | 180769 |
| c0003.wav | Bây giờ bài kiểm tra chạy được, nhưng cậu không biết vì sao kết quả đúng. | 4.166896 s | 200011 |

Cả ba: PCM s16le, mono, 48 kHz. Tổng audio nguyên bản 10.277771 giây, chưa chèn khoảng nghỉ giữa các file. Provider trả `creditsUsed=0`, `creditsRemaining=84` cho từng câu; đây là số liệu của lần gọi này, không cam kết giá cho lần sau.

## Lỗi đã gặp và cách xử lý

- Lần nhập token đầu vướng giới hạn dòng canonical của terminal macOS; dừng trước khi tạo manifest/request. Đã sửa nhập ẩn noncanonical và kiểm thử token giả 3.000 ký tự không echo/truncate.
- Một POST nhận HTTP 403, không có audio. HEAD không gửi credential trả 404, xác nhận endpoint có phản hồi. Sau khi thêm User-Agent rõ ràng, gọi lại request đã bị từ chối và ba câu thành công. Điều này phù hợp với vấn đề xử lý HTTP/User-Agent nhưng **chưa chứng minh nguyên nhân server**. Không lặp request có kết quả chưa rõ. Manifest phiên đầu chưa có lịch sử attempt; lỗi 403 được bảo tồn tại báo cáo này, không tự dựng lại receipt cũ.
- Kiểm thử trước triển khai dừng ở missing import của module chưa tồn tại: evidence missing feature, không phải bug behavior được tái hiện. 13 tests đầu pass; sau sửa terminal là 14; bổ sung redirect thật/auth resume/interruption là 17 focused tests.

## Kiểm chứng và giới hạn

**PASS: 131 Python tests (gồm 17 tests mới), package: 167 pinned files/50 links, cả ba WAV qua ffprobe/full decode và resume không network; executable evidence validator PASS.**

Kết quả chính thức của bộ Python toàn repo, package/provenance và kiểm audio thật được ghi trong [evidence.json](evidence.json) cùng receipt của executable evidence runner. [validation.json](validation.json) là kết quả mechanical validator; không thay review ngữ nghĩa hoặc nghe thử.

Tests exercise literal sentence oracle/offsets, exact screenshot payload/header, credential isolation, redirect qua HTTP localhost, lỗi API được lọc, timeout/crash không tái POST, resume download/cache, audio bị thay đổi/không hợp lệ, hai tiến trình tranh lock, hidden terminal và CLI dry-run. Artifact check dùng sample count/hash, ffprobe, full FFmpeg decode và resume thực tế không network. Fixture tests không tự chứng minh mọi lỗi provider thật hoặc billing/idempotency server.

Self-review bởi coordinator. Chưa nghe/phán xét giọng, phát âm AI/tên riêng, cảm xúc hay nhịp câu; mẫu phát được bàn giao để người dùng nghe. Không gọi giọng này là “Lê Minh” khi chỉ có ID. Chưa ghép mẫu vào pilot hay thay các measured voice cũ. Runtime/capture/provenance lịch sử không bị sửa.

Evidence runner lần đầu từ chối safe-argument index ngoài argv trước khi tạo attempt/chạy test. Đã kiểm record vẫn not-run, không có process/receipt cần đối chiếu; sửa cấu hình allowlist rồi chạy. Đây là lỗi cấu hình kiểm chứng, không phải test code thất bại.
