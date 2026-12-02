# Đóng gói skill Narrative voice

Ngày 02/12/2026: đã tạo [narrative-voice](../../../.agents/skills/narrative-voice/SKILL.md), metadata hiển thị và routing trong skill dựng phim, skill registry, sound role và agent-skill matrix. Tái dùng CLI hiện có; không sao chép client, thêm dịch vụ hay gọi TTS/render trong lần đóng gói.

[Lựa chọn của người dùng](../../../profiles/channels/narrative/voice-selection.md) ghi LucyLab `vobfq29MDccJJPpsVLHZxV` cho **Narrative**, model `lucyV1`, tốc độ khởi đầu 1. Channel profile `1.1.0` kế thừa giá trị này, có provenance SHA-256 mới; tổng thể vẫn CANDIDATE. Người dùng cung cấp token mới khi hết hạn; skill chỉ dẫn nhập ẩn/runtime, giữ cache và phân biệt lỗi auth với request UNKNOWN. Không lưu token.

## Kiểm chứng

- Trước sửa: hai scenario thực sự FAIL vì Narrative còn voice null; explicit override control PASS. [RED log](red-tests.txt).
- Sau sửa: **134 Python tests PASS**, trong đó ba tests mới chạy real profile CLI cho Narrative/Kids, kiểm old/new narration impact và explicit voice override. [Evidence receipts](evidence.json).
- Package PASS: 167 pinned files, 54 local links. Static packaging PASS: YAML qua Ruby parser, metadata/invocation, TOML qua Python 3.13, routing links và hash equality của Kids/studio/CLI/hai frozen pilot profiles.
- [Executable evidence validator PASS](validation.json). Không dùng kết quả này để chứng nhận actual agent loading hay film acceptance.
- Bundled `quick_validate.py` đã thử nhưng **BLOCKED: thiếu PyYAML** ở các Python môi trường hiện có; không cài thêm dependency. Alternative YAML/schema/link checks đã chạy thành công, không gọi chúng là bundled validator PASS.

Self-review bởi coordinator, không independent forward-testing/agent invocation. Không sửa live-result lịch sử để biến phản hồi hiện tại thành kết quả nghe của assistant. Không render hay cập nhật measured cues/G2/G4 của phim trong bước này.

## Bước sản xuất tiếp theo

1. Tạo revision pilot FLAGSHIP-014 dùng giọng Narrative mới; giữ r4 làm baseline. Resolve/freeze profile 1.1.0 vào revision mới.
2. Lập cue map cho toàn phần nguồn pilot, tái dùng ba WAV đã kiểm. CLI hiện không tự import cache khi đổi limit/source; film adapter phải kiểm key/text/hash/sample metadata trước đưa WAV vào revision. Chỉ tạo các câu còn thiếu trong phạm vi task.
3. Nghe lời đọc, biên tập khoảng thở giữa câu/thoại, đo audio và khóa frame timeline; giữ đủ source. Chỉnh action/camera theo timeline mới, không reset qua cuts hoặc ép speed để vừa thời lượng cũ.
4. Mix voice/music/ambience/SFX, render pilot, kiểm decode/sync/continuity rồi review ở tốc độ thực. Independent review và human acceptance vẫn cần evidence đúng delivery mới; Kids production tiếp tục hoãn. Chưa bắt đầu toàn phim hay Phase 03.
