# Người viết phần tiếp theo — toàn phim

Phạm vi mới do người dùng giao ngày 02/12/2026: dựng **toàn bộ sáu chương** FLAGSHIP-014. Đây là production riêng; các pilot, quyết định hoãn ghép voice vào pilot cũ và bằng chứng lịch sử giữ nguyên.

Nguồn `../source.txt` được giữ nguyên byte. `source-map.json` ánh xạ từng cue về source unit và khoảng ký tự; `sequence-plan.json` chia theo biến chuyển câu chuyện. Heading thể hiện trên hình, framing hư cấu được đọc; không cắt narration để ép thời lượng. Timeline cuối chỉ khóa sau khi đo toàn bộ WAV. Media cục bộ: `../media/full-r1/`, ngoài Git.

Voice Narrative đã chọn; giọng nam thoại đã được chấp nhận tạm; Thảo dùng mã người dùng gửi riêng cho lần dựng này. Không gọi cùng một narrator cho mọi vai. Hương có diễn xuất nhưng lời trong nguồn là lời kể gián tiếp, không tự viết thêm thoại.

Trạng thái, kiểm chứng và giới hạn xem `../production-state.json`, `verification-plan.md` và báo cáo trong `docs/flagship-014-full/`. Source approval upstream và acceptance bản phim là hai trạng thái khác nhau. Không có independent reviewer thực thi trong runtime hiện tại; coordinator làm trực tiếp và ghi self-review.

## Tiếp nối r1 ngày 02/12/2026

Bốn preview có tiếng (opening, phone, mentor, finale) đã technical QA: 5.852 frame/195,0667 giây, AAC 48 kHz stereo, SRT/mov_text; mọi decoded frame khớp thứ tự segment. Người dùng đã xem/nghe cả bốn ở 1× và xác nhận ổn để dựng tiếp; feedback gắn đúng bốn SHA-256 tại `user-pilot-feedback-r1.json`. G1 full-film và G2 sequence:mentor đã reconcile; G3/G4 toàn phim vẫn pending. Không đổi acceptance của pilot lịch sử.

`cinematic.json` là bundle authoring theo contract, không thay renderer timeline. `source-classification.json` ghi headings hiện hình và framing đọc; mapping u102 dùng đúng dòng203 thực (source-units lịch sử tính dư newline thành dòng204, giữ nguyên lịch sử). `production-authorization.json` ghi quyền full-film mới; không sửa canonical/upstream approval cũ.

Chạy từ workdir repo tuyệt đối, với Python `/Users/trankhanh/Movies/Papercraft/work/venv/bin/python`:

```sh
python films/nguoi-viet-phan-tiep-theo/full-film/production.py prepare --scope full --revision r1
python films/nguoi-viet-phan-tiep-theo/full-film/production.py capture --scope full --revision r1
python films/nguoi-viet-phan-tiep-theo/full-film/production.py finish --scope full --revision r1
python films/nguoi-viet-phan-tiep-theo/full-film/review_media.py --scope full --revision r1
```

Đây là thứ tự công việc, không là lệnh chạy lại mù: luôn kiểm checkpoint/receipt/process trước resume; prepare/finish/review từ chối overwrite. Bản hiện hành và giới hạn xem báo cáo `docs/flagship-014-full/`.

## Bản đầy đủ r1 — hậu kỳ 03/12/2026

Capture đã xong. Không chạy lại prepare/capture/finish cho r1. Finish cũ lỗi tích lũy rounding PTS; `repair_timestamps.py` tạo bản ghép riêng, giữ nguyên mọi captured input và output lỗi. MP4 đã qua technical QA tại `../media/full-r1/delivery-r1/Nguoi-viet-phan-tiep-theo-full-r1.mp4`,1080p30,29.122 frame/970,733333 giây,272 cue; SHA-256 `75eeea8ea36ba14eeda159bb27ef09f914158794d7a041fde23df67fa4b4b997`.

`review_full.py` xử lý full-film frame-order/stills bằng FFmpeg expression cân bằng; reviewer pilot cũ dùng expression tuyến tính không phù hợp hàng nghìn mẫu. QA report được tái sử dụng chỉ khi cùng delivery/input hashes và còn nằm trong evidence scope hiện hành. Không đổi voice, nội dung hoặc ngưỡng kiểm. Kết quả cuối, giới hạn và hai ghi chú hình nhỏ xem [full review](../../../docs/flagship-014-full/full-review-r1.md). G4 vẫn chờ independent review và người dùng xem/nghe đúng bản đầy đủ.
