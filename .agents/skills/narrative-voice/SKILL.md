---
name: narrative-voice
description: "Tạo hoặc tiếp tục voice tiếng Việt từng câu bằng LucyLab cho kênh Narrative trong Papercraft Studio; dùng khi liệt kê giọng, thử narration/thoại nhân vật hoặc thay token hết hạn."
---

# Voice Narrative

Dùng [CLI hiện có](../../../scripts/lucylab_voice.py), không sao chép provider client hoặc tạo service mới. [Quyết định giọng](../../../profiles/channels/narrative/voice-selection.md) là nguồn lựa chọn của người dùng; [profile Narrative](../../../profiles/channels/narrative/profile.json) cung cấp `narration.voice_id` cho lần resolve mới.

Giọng đã chốt cho **người kể của Narrative**: LucyLab `vobfq29MDccJJPpsVLHZxV`, `lucyV1`, `blockVersion=0`, tốc độ khởi đầu `1`. Không gán tên người/giọng chưa có bằng chứng, không áp ID này cho Kids hoặc studio chung. Khác giọng chỉ khi người dùng đổi lựa chọn hoặc film có override được phép. Chấp nhận sample là chấp nhận lựa chọn giọng, không là nghiệm thu mọi phim hay quyền gọi dịch vụ không giới hạn.

## Chọn giọng theo vai

Phân loại từng cue thành narration hoặc dialogue, ghi speaker trước khi gọi API. Giọng narrator trong profile không tự áp cho thoại nhân vật. [Danh sách giọng thoại](../../../profiles/channels/narrative/dialogue-voices.json) lưu mã `ijtrbdnpVgXpMzzpCKoHP6` do người dùng chọn để thử cho An và giữ cho vai nam về sau; hai mẫu đã được người dùng chấp nhận tạm trong [quyết định mẫu](../../../profiles/channels/narrative/dialogue-sample-decision.json). Người dùng đã hoãn ghép vào pilot; không tự tiếp tục bước ghép. Chấp nhận mẫu không là nghiệm thu bản phim đã mix. Không suy ra tuổi/chất giọng hay tên từ mã. Khi thử một vai, chỉ tạo những cue của vai đó; tái dùng narration đã kiểm hash. Xem [cue map thử An](../../../films/nguoi-viet-phan-tiep-theo/dialogue-trial/cue-map.json) để giữ ID nguồn khi trial đánh số lại từ đầu. Casting của phim mới vẫn phải phù hợp nhân vật, không mặc nhiên áp một giọng cho mọi vai nam.

## Danh sách giọng LucyLab

```sh
python3 scripts/lucylab_voice.py --list-voices --page-size 10 --page 1
python3 scripts/lucylab_voice.py --list-voices --page-size 10 --page 1 --run
```

Lệnh đầu chỉ in request; lệnh có `--run` gọi đúng một page của `getUserVoices` với token nhập ẩn. `--page-size` ánh xạ `input.limit`, `--page` ánh xạ `input.page`; `--limit` vẫn chỉ dành cho số câu TTS. CLI in `result` đúng trường provider trả, không tự đặt display name, lấy toàn bộ trang hoặc tải demo. Một lần list rỗng không chứng minh các voice ID đã chọn không sử dụng được. `LIST_FAILED` không tự retry; không in raw lỗi/token. Lỗi HTTP 401/403 là `AUTH_REQUIRED`.

## Dựng lời đọc

1. Đọc toàn bộ phần nguồn được giao, chọn file lời đọc UTF-8 riêng. Giữ chữ/thứ tự, phân biệt narration, thoại và chỉ dẫn hình; chọn voice đúng vai theo mục trên. Kiểm trial/cache đã có trước khi gửi API.
2. Chạy dry-run, xem từng câu và source offsets. CLI mặc định ba câu; `--limit` là số câu thực sự thuộc task, không tự mở rộng thành toàn phim. Splitter giữ dấu phẩy, số thập phân và vài viết tắt; xem lại tên riêng/viết tắt/thoại thay vì coi heuristic là biên tập ngôn ngữ hoàn chỉnh.
3. Trong phạm vi sản xuất đã được giao, dùng `--run` để gọi tuần tự và lưu media tại thư mục riêng trong phim. Giữ User-Agent của CLI. Không đặt token trong argv, source, báo cáo, manifest hay Git.
4. Đối chiếu text/key, source hash, WAV hash và số samples trước reuse. Giữ raw từng câu riêng, chưa trim/time-stretch ngầm. Nghe các chỗ nối và phát âm trước khi chọn khoảng thở rồi mới khóa timeline frame theo audio thực đo.
5. Bàn giao WAV, measured metadata và mẫu nghe. Chỉ ghi đã nghe khi thật sự nghe; metadata/full decode không chứng minh phát âm, cảm xúc hoặc nhịp kể.

Từ project root:

```sh
python3 scripts/lucylab_voice.py --input films/nguoi-viet-phan-tiep-theo/pilot/source-excerpt.txt --limit 3
python3 scripts/lucylab_voice.py --input films/nguoi-viet-phan-tiep-theo/pilot/source-excerpt.txt --limit 3 --run --output films/nguoi-viet-phan-tiep-theo/media/lucylab-trial-20261202
```

Ví dụ trên là trial **đã có**, không tạo phim mới. Cùng input/settings/output sẽ kiểm và dùng lại các câu hoàn thành. Đổi `--limit`, source, voice hoặc speed đổi identity; CLI không nhập cache từ trial khác. Khi mở rộng pilot, giữ trial cũ và lập cue map mới; tái dùng các WAV khớp key sau kiểm chứng qua film adapter thay vì gửi lại chúng. Không sửa tay manifest cũ để vượt identity guard. Đọc [hướng dẫn CLI](../../../docs/voice-trial/README.md) cho output/state/giới hạn, và [nhịp kể & âm thanh](../script-to-papercraft-film/references/narration-and-audio.md) khi ghép measured cues/mix/subtitles.

## Token và lần gọi bị gián đoạn

- Người dùng sẽ cung cấp token mới khi hết hạn. Nhận qua `LUCYLAB_TOKEN` runtime hoặc prompt nhập ẩn của CLI. Nếu đã có token hợp lệ trong task thì dùng, không hỏi lại quyền chọn giọng. Không tự tìm/refresh token từ browser hoặc tài khoản khác.
- Nếu thiếu token, hỏi đúng giá trị còn thiếu hoặc hướng dẫn nhập tại terminal. Nếu `AUTH_REQUIRED` (401/403), giữ audio đã có, báo HTTP status và cần kiểm token/quyền; 403 cũng có thể do lớp HTTP, không tự khẳng định hết hạn. Nhận token mới rồi chạy lại đúng input/output; không lưu token vào skill.
- `UNKNOWN`/`REQUESTING`: dừng POST; đối chiếu kết quả trên provider trước quyết định retry. Token mới không giải quyết trạng thái request chưa rõ. Nếu đã có URL và tải lỗi, resume chỉ tải lại audio. WAV sai format/hỏng được giữ để xử lý, không tự synthesize lại.
- Không dùng `creditsUsed=0` của sample làm cam kết miễn phí hoặc quyền gọi thêm ngoài scope. Việc chọn giọng không thay các giới hạn về dịch vụ/chi phí/quyền truy cập hiện có.

## Đưa vào phim

Profile mới phải được resolve/freeze cho revision mới. Bản r4 và voice cũ giữ nguyên làm baseline. Timeline, khoảng nghỉ, subtitle, mix và action clock phải được tính lại từ narration mới; không đổi nhãn evidence cũ thành đã kiểm giọng mới. Cắt camera vẫn giữ trạng thái nhân vật/đạo cụ liên tục. Dùng pilot để chốt nhịp trước toàn phim; chỉ producer/director cập nhật trạng thái trong phạm vi task.
