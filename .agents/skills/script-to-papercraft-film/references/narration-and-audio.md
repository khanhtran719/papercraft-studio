# Nhịp kể và âm thanh

## Lời kể đi trước timeline cuối

Đọc trọn kịch bản, phân biệt lời kể/đối thoại/chỉ dẫn hình. Thử đoạn có nhiều loại câu trước khi tạo toàn bộ giọng. Ưu tiên lời tự nhiên; không đặt hệ số tăng tốc toàn phim làm mặc định. Ước lượng phút từ giọng sample và số từ chỉ là dự báo, duration cuối lấy từ audio thực tế.

Cue theo cụm nghĩa, không cắt máy móc theo số ký tự hoặc mọi dấu phẩy. Giữ đủ phần nguồn đã chọn đọc, kiểm tra bằng phép nối cues về từng đoạn với quy tắc whitespace rõ ràng. Viết cách đọc số, đơn vị, tên riêng trong pronunciation notes; bản gốc không đổi. Khi cần sửa lời, lưu edit decision và chỉ làm trong phạm vi đã cho phép.

Chọn khoảng nghỉ ở dấu phẩy, hết câu, đổi ý và đổi chương bằng nghe sample. Khoảng nghỉ là một phần timeline, không chỉ dấu câu gửi TTS. Nếu file đã có silence, đo rồi bù phần thiếu để không cộng hai lần. Đặt cue start/end theo audio alignment và quy tắc làm tròn frame, kiểm tra tích lũy sai số; không dồn lỗi timing về cuối phim.

Để nhanh mà vẫn nghe rõ: bớt khoảng chết đầu/cuối chương, chuyển cảnh trong lời đang kể (J/L cut khi phù hợp), giữ khoảng thở cuối câu. Thời lượng 18–23 phút chỉ áp nếu brief phim đó yêu cầu. Nếu không thể vừa giữ lời vừa đạt thời lượng ở tốc độ dễ nghe, báo cụ thể thay vì âm thầm tóm tắt.

## Tạo và tái sử dụng voice

Với kênh Narrative, dùng [skill narrative-voice](../../narrative-voice/SKILL.md) và [giọng đã chọn](../../../../profiles/channels/narrative/voice-selection.md). Token hết hạn do người dùng cung cấp lại; lựa chọn này không áp cho Kids.

Trước call TTS: xác định provider được phép, giọng, ngôn ngữ, format, chi phí nếu có và cache hiện hữu. Request dựng phim không mặc nhiên cho phép mọi dịch vụ bên ngoài. Cache theo hash văn bản đã chuẩn hóa để đọc + voice/model/settings/version; lưu raw voice, cue metadata và stem đã xử lý tách nhau. Sửa vài câu thì làm lại các cue liên quan, tránh tạo lại tất cả. Không đưa khóa API vào source/log.

Nếu chưa có voice hợp lệ hoặc chưa được phép dùng provider, vẫn tiến hành asset/storyboard độc lập; đánh dấu narration/preview có tiếng bị chặn, không thay sample giả rồi gọi là đã chốt nhịp. Không clone giọng một người khi chưa có quyền thích hợp.

## Stems và mix

Tách `voice`, `music`, `ambience` và `mix`; chọn audio sample rate/format trong brief, thường 48 kHz stereo cho delivery. Nhạc và SFX có nguồn/license hoặc được tổng hợp procedural bằng Papercraft. Phim có lời kể ưu tiên độ rõ voice; hướng dẫn upstream “music leads” là cho clip paper-sound, không phải lý do che lời kể.

Chọn loudness/true peak theo kênh phát, ghi mục tiêu và số đo. Duck nhạc dưới lời khi cần, fade/crossfade có chủ ý qua chương, không normalize mọi tiếng động lên cùng mức. Tránh click đầu/cuối stem, mất âm tiết cuối, noise đột ngột và nhiều lớp ambience chồng lên nhau. Không ghép nhạc fade-in/fade-out mới ở mỗi shot nếu cần cảm giác không gian liên tục.

Đọc `vendor/papercraft/skills/papercraft/references/sound.md` khi dùng score/SFX của kit. Với score deterministic, seed theo event ID và giữ timeline âm thanh cùng nguồn với animation.

## Bằng chứng âm thanh

- Kiểm tra cue coverage, thứ tự, overlap, khoảng nghỉ và thời lượng stems so với frame endpoint.
- Đo clipping/loudness, silence ở chỗ nối, số mẫu PCM và audio decoded cuối phim.
- So sánh decoded AAC với PCM tham chiếu có alignment/encoder delay hợp lý; correlation đo đúng nội dung/kênh, không chứng minh nhịp nói hay phát âm hay.
- Nghe pilot, các chỗ đổi chương, câu dài/tên riêng và mọi chỗ chỉnh lời. Ghi phạm vi đã nghe; chỉ ghi full listening review khi thực sự đã nghe toàn phim. Bổ sung phản hồi người dùng khi có, không bịa nghiệm thu nghe.
