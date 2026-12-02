# Phạm vi kiểm chứng toàn phim r1

Risk MEDIUM: chuyển toàn văn sang cues/camera/timeline mới có thể bỏ lời, đảo lời, dùng sai vai hoặc reset hành động tại cut. Không thay runtime/provider client đã có; không ghi vào source/pilot cũ.

| ID | Invariant / lỗi | Kỹ thuật và oracle độc lập | Check |
|---|---|---|---|
| source | Source nguyên byte; mọi narration được đọc, đúng thứ tự | Đối chiếu byte hash upstream và nối exact source slices; mutant đảo/xóa cue phải fail | authoring |
| casting | Narrator không đọc thoại trực tiếp; Thảo có voice riêng | Các lời trích dẫn trong nguồn và userVoiceId được người dùng cung cấp; sai vai phải fail | authoring |
| timing | Chỉ measured PCM khóa final; không hụt mẫu/cuối câu | Số mẫu WAV thực, phép ceil rational 48k/30; thiếu/hỏng audio phải fail | timeline |
| motion | Absolute action clock, một owner, tay chạm đạo cụ, camera cut không reset | Story landmarks + actual browser anchors + seek đảo thứ tự | motion, browser |
| render | 1080p30, liên tục mọi frame, audio đúng/thứ tự | ffprobe PTS, full decode và shared delivery checks; file input hash | media |

Content/pose tests không chứng minh phim hay, phát âm tốt hoặc người xem đã duyệt. Chưa có runtime nghe/xem toàn phim tốc độ thực được chứng minh; ghi NOT_VERIFIED tới khi có bằng chứng. Tách self-review khỏi independent review.

Tiếp nối 02/12: browser RED xác nhận nắp laptop clone không được tìm thấy (assets.js:61); dùng identity ổn định, recheck bằng actual Chrome. Motion landmarks từ u023/u051 (Hương), u062/u071 (về bàn/An), u069/u073/u086 (điện thoại) và u028→u029 (cuộc gọi liên tục). Negative NaN, source mutations và missing audio giữ trong checks. G2 chỉ scope preview thực tế; không suy whole-film approval.
