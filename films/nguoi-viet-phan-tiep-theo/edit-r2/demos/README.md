# Hai demo mở đầu và chuyển chương — hoàn thành preview

Ngày 03/12/2026, scope pilot-only comparison. Coordinator trực tiếp thực hiện và tự review; chưa có independent film review hoặc nghiệm thu toàn phim. Không thay bản full r1, canonical source hay tuyên bố full r2 hoàn tất. Phase 02 vẫn chưa có final disposition; rùa–thỏ ngoài phạm vi.

**Phản hồi mới:** người dùng chọn treatment B: “Tôi thích cách B hơn đấy.” [Quyết định và phạm vi](user-decision.json) gắn với đúng demo đã giao. Người dùng yêu cầu đưa bài học về nền trống ở góc xéo vào skill/quy trình, chưa sửa hay render thêm phim hiện tại. Đây là lựa chọn treatment, chưa là nghiệm thu Phase 02 hoặc toàn phim r2.

- [Demo A](../../media/edit-r2/demo-r1/delivery/Demo-A.mp4): chữ serif in hoa vừa phải ở góc trái, nối chương trực tiếp.
- [Demo B](../../media/edit-r2/demo-r1/delivery/Demo-B.mp4): chữ serif lớn hơn, fade vào chậm hơn; chuyển chương qua dip tối 0,3 giây ra + 0,4 giây vào.

Mỗi bản 1920×1080, 30fps, 1.235 frames = 41,1667 giây. Phần mở đầu 0–13,7667s, nhãn phân tách demo 13,7667–14,7667s, mẫu chuyển chương 14,7667s–hết. Chương 2 bắt đầu22,9333s; chữ hiện sau đó0,3s. Nhãn phân tách chỉ phục vụ so sánh hai trích đoạn, không đưa vào phim.

Mở đầu: cùng shot Minh làm việc, camera push-in liên tục9,4333s; sáu giây đầu chỉ có nền âm thanh rất nhẹ, lời đầu bắt đầu6,1s. Tên phim mờ hết ở4,8s. Tên chương1 hiện6,3–9,4s; chương2 hiện23,2333–26,7333s. Mọi lời được chọn giữ nguyên giọng/tốc độ/text; không gọi TTS.

## Bằng chứng

- 8 shots/1.205 frames capture mới bằng shared runtime; manifest 95 inputs. Không tái sử dụng segment lịch sử hoặc gán receipt mới cho hình cũ.
- Actual anchors: 29 samples đạt, sai số tay tối đa 4,58e-16; laptop position, browser errors và seek pixel repeat đạt.
- Bốn timeline tests + exhaustive motion/frame mapping đạt. Motion ngoài opening giống evaluator gốc, timeline half-open/out-of-range và continuity quanhf179→180 được kiểm.
- Hai MP4 full decode, 1.235 PTS, audio endpoint/AAC content, 10 subtitle cues đạt. Mười đoạn narration được đối chiếu sample-exact với PCM master gốc, gồm câu đầu ở f183. Nhãn giữa demo có đúng 48.000 samples im lặng. Post tồn tại bị từ chối và không đổi bytes.
- [Evidence executable](../../media/edit-r2/demo-r1/evidence.json) đã qua verify-evidence.py. Không đổi shared helpers nên không chạy lại toàn bộ regression/package suite.
- Đã xem preflight frames0,90,180/282 và các góc chuyển chương; xem encoded A titles ở f60, 210, 730 và B sheet 16 samples với boundaries/title fade. [Encoded samples](../../media/edit-r2/demo-r1/delivery/review/). Không thấy chữ che mặt/cắt chữ hoặc opaque chapter banner trong các samples. Nền cảnh/thẻ thông tin trong câu chuyện giữ thiết kế cũ.

Hai lỗi post command đã được giải quyết trước delivery: FFmpeg hiện tại bỏ filter_complex_script, và duration phải viết0.7 thay vì.7. Không có MP4 từ hai lần lỗi; artifact và source snapshot giữ tại delivery-failed-01/02. Capture không phải chạy lại. Evidence runner lần đầu thiếu cwd, không tạo intent/subprocess; reconciliation ghi riêng rồi chạy ba checks thành công.

Giới hạn: coordinator chưa xem/nghe liên tục ở 1×; đã có lựa chọn B từ người dùng, chưa có đánh giá toàn bộ sáu chương hoặc nghiệm thu toàn phim r2. Các nguồn/timeline full-r2 khác trong thư mục cha vẫn là draft.

## Tái dựng

Media path đã có output và cố ý từ chối overwrite. Adapter source `production.py prepare|preflight|capture|finish`; post riêng `post.py`; interpreter `/Users/trankhanh/Movies/Papercraft/work/venv/bin/python`. Revision mới cần đường media mới và freeze mới, không xóa lock/cache hay đổi hash lịch sử. Không sửa input của capture đã freeze.

Kiểm source bổ sung: `git diff --check` báo một dòng trống dư ở cuối `post.py` (không ảnh hưởng hành vi). Giữ nguyên byte source đã freeze cùng post manifest; không sửa hash bằng chứng sau render.

Cập nhật hướng dẫn ngày 03/12/2026: package check đạt (167 pinned files, 77 local links); các liên kết tài liệu mới, JSON quyết định, frontmatter giữ nguyên và diff whitespace đạt. `quick_validate.py` chưa chạy được vì các Python hiện có đã thử đều thiếu PyYAML; không cài dependency. Đây là kiểm tài liệu, không phải render hay đánh giá lại media.
