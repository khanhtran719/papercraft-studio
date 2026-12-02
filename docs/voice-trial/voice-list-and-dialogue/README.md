# Danh sách giọng và thử thoại An — 02/12/2026

Đã thêm `getUserVoices` vào CLI LucyLab hiện có và tạo hai mẫu thoại An bằng giọng `ijtrbdnpVgXpMzzpCKoHP6`. Narrator giữ `vobfq29MDccJJPpsVLHZxV`; bản `narrative-r1` không được dựng lại hoặc đổi trạng thái nghiệm thu.

## API danh sách giọng

`python3 scripts/lucylab_voice.py --list-voices --page-size 10 --page 1 --run`

Bỏ `--run` để dry-run. Một POST mỗi lệnh, `page-size` → `input.limit`; `--limit` tiếp tục dành cho số câu TTS, mặc định 3. Token nhập ẩn hoặc environment runtime, không lưu trong file/argv. Phân trang dương, response tối đa 1 MiB, chặn redirect và không tự retry. HTTP 401/403 trả `AUTH_REQUIRED`; JSON lỗi/timeout là `LIST_FAILED` và không in raw lỗi. Giữ schema `result` của provider thay vì tự đoán trường tên/ID.

Live call thành công trả `page=1, limit=10, total=0, items=[], hasNext=false`. Không có danh sách giọng để hiển thị trong lần gọi này; không suy ra hai ID đã chọn không hợp lệ. Có một lần list thất bại vì nhập sai token trong phiên chạy; đã sửa input và chủ động gọi lại endpoint chỉ đọc. Chưa từng gửi TTS với token nhập sai. [Live observations](live-result.json) giữ kết quả cần thiết, bỏ cursor, CDN URL và credential.

## Hai câu thoại

Nguồn chính xác `u066`, map `c0006 → c0001`, `c0007 → c0002` trong [cue map](../../../films/nguoi-viet-phan-tiep-theo/dialogue-trial/cue-map.json). Giữ nguyên chữ/dấu câu; `lucyV1`, blockVersion 0, speed 1. Mỗi câu một lần synthesize, không gọi lại 12 cue narrator.

| Mẫu | Cue phim | Nội dung | Samples @ 24 kHz | Duration |
|---|---|---|---:|---:|
| c0001.wav | c0006 | “Anh chỉ em tìm từ đâu được không? | 29.385 | 1,224375 s |
| c0002.wav | c0007 | Mai nó lỗi tiếp thì em vẫn phải hỏi anh.” | 37.979 | 1,582458 s |

PCM mono 16-bit, 24 kHz, tổng 2,806833 s; chưa thêm khoảng nghỉ/time-stretch hoặc resample. Giọng narrator r1 là 48 kHz: nếu đưa thoại này vào revision mới, cần chuẩn hóa sample rate và đo lại timeline/mix, không ghép theo sample count 48 kHz cũ. Media Git-ignored: `films/nguoi-viet-phan-tiep-theo/media/an-dialogue-trial-20261202/`.

Registry [dialogue-voices.json](../../../profiles/channels/narrative/dialogue-voices.json) lưu giọng nam để casting cho phim sau, `USER_SELECTED_FOR_TRIAL` và `NOT_VERIFIED` về nghe. [Skill hiện có](../../../.agents/skills/narrative-voice/SKILL.md) đã hướng dẫn tách narrator/thoại và list giọng. Không gán display name hoặc phê duyệt chất giọng từ metadata.

## Kiểm chứng

[Scenario plan](plan.md), [executable evidence](evidence.json), [offline artifact checker](verify_trial.py). RED ban đầu thất bại vì thiếu mode/method; đó là bằng chứng missing feature, không phải bug đã tái hiện. Sáu tests mới bao gồm request/pagination/envelope, auth/error redaction, response size và CLI; fixtures không đại diện mọi response thật có giọng.

**PASS: 146 Python tests; package kiểm 167 pinned files và 54 links; hai WAV full decode khớp PCM; cue map/cache/hash bản r1 giữ nguyên; executable evidence validator PASS.** Skill frontmatter/UI metadata qua Ruby YAML; 22 links trong các tài liệu cập nhật tồn tại; `git diff --check` sạch. [Kết quả validator](validation.json). `quick_validate.py` của skill creator không chạy được vì thiếu PyYAML; dùng Ruby YAML và kiểm link để kiểm cấu trúc, không cài dependency. Đây là self-review; chưa nghe/phán xét phát âm, cảm xúc hoặc nhịp của hai mẫu. Không có independent review hay human acceptance mới.

Baseline trước thay đổi: `4cd1157` trên `main`; không tạo branch/push. Chỉ source, registry, skill, tests và báo cáo/receipts vào Git; WAV và trial cache nằm trong media Git-ignored.
