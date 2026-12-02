# Narration và measured timeline

Đọc toàn bộ sáu chương và framing hư cấu. Bảy heading hiển thị bằng hình, theo các dispositions trong source-map. Nối 272 cue về 95 source unit được đọc; cue giữ nguyên nội dung và thứ tự, chỉ bỏ ký hiệu trình bày Markdown theo source-map. Không thêm thoại cho Hương hoặc người chơi trống.

LucyLab lucyV1, speed=1. Narrator `vobfq29MDccJJPpsVLHZxV`; thoại Minh/An `ijtrbdnpVgXpMzzpCKoHP6`; thoại Thảo `13XKAmoPoM6BFrdowEYaAC`. Đã có đủ audio, không gọi lại provider. Các voice ID là lựa chọn đã giao, không là credential.

Audio cue cache và WAV gốc nằm trong `../media/full-r1/`. `timing.py` đo PCM 48 kHz mono, làm tròn cue tới frame 30 fps và cộng pause theo dữ liệu authoring. Tổng 29.122 frame = 970,733333 giây; voice stem 46.595.200 samples. Tail chỉ cộng một lần. Không stretch voice để khớp hình.

Bốn stem voice/music/ambience/sfx. Piano thưa, giảm nhạc ở phát hiện sai giờ/đối chiếu; ambience giữ đồng hồ tuyệt đối; guitar procedural dùng cùng clock với diễn xuất. Nguồn nhạc/foley là code tổng hợp Papercraft MIT, không tải sample hay gọi dịch vụ.

Mix đặt mục tiêu -18 LUFS và trần -1,5 dBTP bằng gain bảo toàn động học; đo PCM/AAC và endpoint sau mux. Phép tương quan không đánh giá phát âm, khoảng nghỉ hoặc sức biểu đạt. Review nghe ở 1× đang NOT_VERIFIED; không dùng lựa chọn voice trước đây làm bằng chứng đã nghe mix mới.
