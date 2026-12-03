# Thử voice LucyLab theo từng câu

Đã đóng gói thành [skill narrative-voice](../../.agents/skills/narrative-voice/SKILL.md). Người dùng đã chốt giọng này cho Narrative: [quyết định và phạm vi](../../profiles/channels/narrative/voice-selection.md).

CLI nhỏ: [scripts/lucylab_voice.py](../../scripts/lucylab_voice.py). Dùng Python 3.9+, stdlib và helper WAV/cache identity hiện có; không thêm dependency hoặc sửa runtime render. Hỗ trợ macOS/Linux (terminal và file lock POSIX).

## Liệt kê giọng

```sh
python3 scripts/lucylab_voice.py --list-voices --page-size 10 --page 1
python3 scripts/lucylab_voice.py --list-voices --page-size 10 --page 1 --run
```

Dry-run không cần token; `--run` gọi đúng một POST `getUserVoices` với `input.limit=10`, `input.page=1` và bearer nhập ẩn. `--page-size` và `--page` phải là số nguyên dương. Không tự chạy trang sau hoặc gọi TTS. Output giữ nguyên `result` JSON của provider; không đoán schema từng giọng. Lỗi listing là `LIST_FAILED`, HTTP 401/403 là `AUTH_REQUIRED`; response giới hạn 1 MiB, chặn redirect và không tự retry. Không lưu token hoặc raw error.

Kết quả live 02/12/2026: API trả trang 1 có `total=0`, `items=[]`, `hasNext=false`. Đây là dữ liệu của lần gọi, không kết luận danh mục toàn hệ thống. [Báo cáo thay đổi và thử thoại An](voice-list-and-dialogue/README.md).

## Giọng theo vai

Giọng profile Narrative dành cho narrator. [Registry thoại nam](../../profiles/channels/narrative/dialogue-voices.json) lưu giọng `ijtrbdnpVgXpMzzpCKoHP6`, được người dùng chấp nhận tạm hai mẫu; ghép vào pilot đã hoãn. Xem [quyết định mẫu](../../profiles/channels/narrative/dialogue-sample-decision.json). Dùng `--voice-id` khi tạo riêng cue thoại, giữ cue map về kịch bản. Không đổi narrator profile để thay giọng một nhân vật.

## Cách chạy TTS

Từ project root, xem trước các câu sẽ gửi, **không gọi API**:

```sh
python3 scripts/lucylab_voice.py \
  --input films/nguoi-viet-phan-tiep-theo/pilot/source-excerpt.txt \
  --limit 3
```

Thực sự lấy voice, có thể tiêu credits tùy provider:

```sh
python3 scripts/lucylab_voice.py \
  --input films/nguoi-viet-phan-tiep-theo/pilot/source-excerpt.txt \
  --limit 3 --run \
  --output films/nguoi-viet-phan-tiep-theo/media/lucylab-trial-20261202
```

Nhập token ở prompt ẩn, chỉ nhập giá trị, không thêm `Bearer`. Có thể cấp `LUCYLAB_TOKEN` qua môi trường runtime đang quản lý; không đưa token vào câu lệnh, source, file `.env` của repo hoặc log. Công cụ không lưu token; không chuyển Authorization sang CDN hoặc theo HTTP redirect. Prompt xử lý JWT dài hơn giới hạn dòng terminal macOS và có kiểm thử không echo/truncate.

Mặc định: tối đa **3 câu**, voice ID `vobfq29MDccJJPpsVLHZxV`, `model=lucyV1`, `blockVersion=0`, `speed=1`, endpoint `https://api.lucylab.io/json-rpc` theo ảnh người dùng. Không suy ra tên giọng từ ID. Đổi `--voice-id`, `--speed`, `--limit` khi cần; mỗi cấu hình mới dùng thư mục trial riêng. `--text 'Một câu. Câu tiếp theo.'` dành cho mẫu ngắn.

`--language en` khai báo nội dung/cache English cho casting được user giao. Mặc định `vi` giữ nguyên identity của cache lịch sử. Cờ này không thêm trường chưa biết vào API và không chứng minh voice đã hỗ trợ/phát âm English tốt; cần mẫu nghe thật trước khóa timeline. Không áp voice Narrative làm default Kids.

## Output và resume

- `c0001.wav`, `c0002.wav`…: mỗi câu một WAV nguyên bản từ provider. Không cắt silence, đổi tốc độ hoặc trộn nhạc.
- `trial.json`: hash source/settings, text và offset từng câu, request state, lịch sử attempt, URL audio đã trả về, credit fields nếu provider có, SHA-256/PCM samples/sample rate/channels/duration đo từ WAV. File này nằm trong media bị Git ignore; URL có thể là quyền truy cập audio nên không commit nguyên manifest trial.
- Chạy lại **cùng input/settings/output**: kiểm WAV/hash của câu hoàn thành; chỉ gọi TTS cho câu chưa gửi hoặc request đã bị từ chối 401/403. Nếu đã có URL nhưng download thất bại, chỉ tải lại audio.
- Timeout, HTTP khác, response sai mẫu hoặc tiến trình bị ngắt sau khi bắt đầu POST: giữ `UNKNOWN`/`REQUESTING` và dừng. Không có tự retry/force; kiểm tra kết quả trên provider trước khi quyết định tạo lại. Công cụ không có API tra cứu job/idempotency do mẫu không cung cấp.
- Hai tiến trình dùng cùng thư mục: chỉ một tiến trình được ghi. Không có chống trùng TTS giữa hai thư mục khác nhau. Không sửa manifest hay audio bằng tay khi trial đang chạy.
- PCM 16-bit WAV là format hiện được kiểm; format khác được giữ ở `*.download.wav` và báo lỗi để xử lý riêng, không tự gọi lại dịch vụ. File bị hỏng/đã đổi không được xem là cache hợp lệ. Response JSON tối đa 1 MiB, audio tối đa 32 MiB/câu, timeout mạng 45 giây; không giới hạn độ dài câu theo số ký tự.

Splitter giữ nguyên chữ, dấu và thứ tự, lưu offset ký tự Unicode (không phải byte). Cắt ở dấu kết câu và đoạn trống; giữ số thập phân, vài viết tắt phổ biến, không cắt ở mọi dấu phẩy. Đây là heuristic: xem dry-run cho viết tắt lạ, URL, dấu chấm lửng hoặc lời thoại; công cụ không phân biệt tiêu đề/chỉ dẫn hình với narration. Dùng file lời đọc riêng, chưa lấy cả hồ sơ Markdown để đọc. Khoảng nghỉ tự nhiên giữa câu cần nghe sample rồi mới quyết định ghép; duration ở đây chưa là timeline phim khóa frame.

Media lưu cục bộ trong thư mục phim đã chỉ định, ngoài Git. Git ignore không kiểm soát cloud sync. Công cụ không thay voice/timeline các pilot và không tự chuyển trạng thái nghiệm thu.

## Kiểm chứng của lần triển khai

Xem [verification](verification.md), [scenario matrix](plan.md), [evidence](evidence.json). Tests dùng giọng WAV tổng hợp fixture chỉ để kiểm code; mẫu thật được ghi riêng. Review là coordinator self-review, chưa đánh giá nghe/phát âm hoặc chấp nhận chất giọng thay người dùng.
