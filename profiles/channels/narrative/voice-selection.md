# Giọng mặc định Narrative — lựa chọn ngày 02/12/2026

Người dùng đã nghe ba sample của LucyLab và phản hồi: “Oke rồi á nha. Êm êm rồi đó.” Sau đó yêu cầu “Chốt voice này” và “Mã voice đó là dùng cho narrative nhé”; người dùng sẽ cung cấp token mới khi hết hạn. Đây là quyết định **USER_SELECTED** cho giọng kênh Narrative, không là G4 của một delivery hoặc approval toàn bộ channel profile.

| Thuộc tính | Lựa chọn |
|---|---|
| Channel | `narrative` |
| Provider | LucyLab |
| Voice ID | `vobfq29MDccJJPpsVLHZxV` |
| Model / blockVersion | `lucyV1` / `0` |
| Tốc độ khởi đầu | `1` — giữ nhịp tự nhiên, không tăng tốc toàn phim mặc định |
| Endpoint | `https://api.lucylab.io/json-rpc` |
| Token | Người dùng cung cấp khi cần; chỉ giữ ở runtime, không lưu tại đây |

Evidence lựa chọn: [ba WAV và metadata đo được](../../../docs/voice-trial/live-result.json), [báo cáo lần thử](../../../docs/voice-trial/verification.md), commit triển khai CLI `985cfda`. Sample IDs `c0001`, `c0002`, `c0003` có SHA-256 trong live-result; lưu ở `films/nguoi-viet-phan-tiep-theo/media/lucylab-trial-20261202/`. Không suy ra tên giọng “Lê Minh” từ ID. Giá trị credit lần thử không cam kết chi phí tương lai.

Profile Narrative `1.1.0` kế thừa thiết kế `1.0.0` từ [brief Phase 02](../../../docs/phase-02/brief.md), SHA-256 `76a55babae0d565f94ea389cb99b6c130f45210527f2ebe5f7d85239f2adad59`. Revision này bổ sung `narration.voice_id` và mô tả sound identity. Profile tổng thể vẫn `CANDIDATE`; Kids giữ cấu hình riêng, studio không có creative voice default. Film có ngoại lệ cần explicit override và quyết định người dùng phù hợp.

Quyết định áp dụng cho lần authoring/resolve mới. Các frozen profile, audio, timeline và delivery r4 giữ nguyên; review cũ thuộc đúng revision cũ. Khi đưa LucyLab vào phim phải tạo revision narration/timeline/mix/QA mới. [Skill vận hành](../../../.agents/skills/narrative-voice/SKILL.md) hướng dẫn token renewal, resume và dựng lời theo câu.
