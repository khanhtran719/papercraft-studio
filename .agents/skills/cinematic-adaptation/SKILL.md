---
name: cinematic-adaptation
description: "Chuyển kịch bản có sẵn thành beats, treatment và emotional arc có source traceability; dùng cho pre-production hoặc creative revision, không viết lại canonical script."
---

# cinematic-adaptation

Dùng trong Papercraft Studio theo [Flow](../../../FLOW.md). Không áp vào yêu cầu viết mới kịch bản hoặc sinh AI video. Chọn đúng scope được giao; không tự mở full production.

## Input cần có

full source+hash, brief, ledger/profiles, approval và phạm vi revision. Thiếu input ảnh hưởng quyết định thì ghi gap/stop ở scope đó; tiến hành phần độc lập.

## Cách làm và quyết định

1. Đọc hết nguồn trước khi chọn mẫu. Đánh dấu facts bất biến, lời kể/đối thoại/framing và nội dung chưa được upstream duyệt.
2. Chia theo thay đổi mục tiêu, trở ngại, quyết định hoặc hiểu biết; không theo paragraph. Một beat có thể dùng nhiều đoạn; một đoạn có thể có nhiều beats.
3. Với mỗi beat: ai muốn gì, cản trở nào, biết thêm gì, cảm xúc vào/ra, sự kiện và hệ quả; gắn source line ranges/hash. Tách suy luận diễn xuất khỏi fact nguồn.
4. Viết treatment: góc nhìn người xem, motif, mức kể bằng lời/hình, sự tiến triển nghề/người và ending. Chuyển kiến thức thành lựa chọn có giá phải trả.
5. Đối chiếu coverage toàn nguồn và constraints. Ước lượng duration chỉ để dự báo; ghi conflict thay vì cắt lời. Handoff beats/emotion/facts cho storyboard và art.

## Ví dụ áp dụng

Đoạn nói về doanh thu tăng nhưng tiền thiếu: giữ lời để giải thích công nợ; hình theo nhân vật tìm tiền trả hàng trong khi hóa đơn vẫn ở tập phải thu. Không minh họa bằng tiền mặt tăng nếu nguồn chỉ nói doanh thu.

## Outputs

script-analysis.md; narrative-beat-map.json; directorial-treatment.md; visual-storytelling-plan.md; emotional-arc.json. Stable IDs và hash/source refs theo contracts trong studio; phần estimate phải ghi rõ là estimate.

## Anti-patterns

Tự tạo chiến thắng/hoàn vốn; biến mọi đoạn thành shot; gắn cảm xúc không có biểu hiện cụ thể.

## Kiểm chứng và failure handling

Mọi sự kiện/số liệu trace được; coverage không có gap vô cớ; beat có mục tiêu/xung đột/hệ quả; giả định hình được đánh dấu. Nếu source mâu thuẫn ledger: ghi finding, giữ bản gốc, HOLD claim liên quan. Bàn giao findings/limitations cho director, không tự ghi PASS cho bằng chứng chưa có.

## Tải thêm theo nhu cầu

[Kiến thức hình/diễn xuất/dựng](../../../studio/workflows/creative-practice.md) cho art/performance/editing; [nguồn kiến thức](../../../studio/workflows/knowledge-sources.md) cho nguyên lý tham khảo. Mechanics capture/audio vẫn ở [entrypoint](../script-to-papercraft-film/SKILL.md); không tải cả vendor nếu chỉ review prose.
