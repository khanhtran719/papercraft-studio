---
name: cinematic-continuity
description: "Theo dõi character, prop, world state và action continuity qua cut, thời gian và revision; dùng cho storyboard/performance/editing, không thay review hình bằng numeric checks."
---

# cinematic-continuity

Dùng trong Papercraft Studio theo [Flow](../../../FLOW.md). Không áp vào yêu cầu viết mới kịch bản hoặc sinh AI video. Chọn đúng scope được giao; không tự mở full production.

## Input cần có

source facts, registry, shots, action runs, timeline mode, continuity ledger. Thiếu input ảnh hưởng quyết định thì ghi gap/stop ở scope đó; tiến hành phần độc lập.

## Cách làm và quyết định

1. Khóa identity; theo dõi tuổi/appearance, trang phục, nghề, quan hệ và cảm xúc theo story time. Mọi thay đổi có source/event hoặc design assumption.
2. Ghi location/time, environment/light, prop owner/state, business/financial facts và unresolved events. State đầu scene lấy từ ledger, không tạo mới tùy camera.
3. Run action theo clock tuyệt đối; cắt giữa grasp/transfer không restart. Prop một owner tại mỗi state; chuyển owner là event với from/to và lý do.
4. Shot exit → shot entry phải giữ fields không có transition event. Time jump/montage được phép nhưng nêu rõ interval và event thay đổi.
5. Với production: sample trước/tại/sau contact/cut; seek đảo thứ tự; xem real clip tay/vật, eyeline và audio bridge. Spec-only chỉ review kế hoạch, không khẳng định motion mượt.
6. **Chi tiết di chuyển & animation tự nhiên:**
   - Tránh chu kỳ bọc cứng (`% T`) làm đầu hoặc tay giật đột ngột khi vượt biên chu kỳ; dùng sóng liên tục (sin/cos mượt) hoặc nội suy theo tiến độ shot.
   - Giữ tư thế khuỷu tay IK mềm tự nhiên khi nghe/nói/suy tư, tránh góc khuỷu chĩa ngang cứng kiểu chữ `< >`.
   - Nhân vật đi bộ phải tịnh tiến tọa độ thực (`posFrom → posTo`) bám đúng cao độ sàn/dốc và nhịp nhún bước nhẹ — không đi bộ tại chỗ, không lơ lửng hay lún chân; giữ tầm nhìn máy quay thông thoáng, không để màn hình/đạo cụ che mặt hoặc quay mặt sau về phía ống kính.

## Ví dụ áp dụng

Tay lấy hóa đơn từ bàn: cùng run qua insert và medium. Sau cut hóa đơn vẫn ở tay cho tới event đặt xuống; không để bản sao ở cả bàn lẫn tay.

Khi triển khai hành động mới hoặc reuse rig, đọc [mẫu production liên tục](../script-to-papercraft-film/references/reusable-production.md): world anchors, match-on-action, seek và visual checks; không lấy tọa độ/ngưỡng của phim mẫu làm mặc định.

## Outputs

continuity-ledger.json; action-beats.json; interaction-plan.json; continuity findings theo locator. Stable IDs và hash/source refs theo contracts trong studio; phần estimate phải ghi rõ là estimate.

## Anti-patterns

Đổi quần áo vì tạo lại asset; xóa nợ chỉ vì đổi chương; vật teleport; props nhiều owners; micro-motion thay phản ứng.

## Kiểm chứng và failure handling

Mọi state change có event; owner reference hợp lệ; trục/eyeline/light/audio được khai. Nếu contradiction: chặn shot scope, sửa producer artifact rồi recheck hash mới. Bàn giao findings/limitations cho director, không tự ghi PASS cho bằng chứng chưa có.

## Tải thêm theo nhu cầu

[Kiến thức hình/diễn xuất/dựng](../../../studio/workflows/creative-practice.md) cho art/performance/editing; [nguồn kiến thức](../../../studio/workflows/knowledge-sources.md) cho nguyên lý tham khảo. Mechanics capture/audio vẫn ở [entrypoint](../script-to-papercraft-film/SKILL.md); không tải cả vendor nếu chỉ review prose.
