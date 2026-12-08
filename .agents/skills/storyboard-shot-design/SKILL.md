---
name: storyboard-shot-design
description: "Thiết kế sequence liên tục, shot motivation, coverage, camera và pacing cho phim có narration; dùng pre-production/editing revision, không khóa frame từ thời lượng ước tính."
---

# storyboard-shot-design

Dùng trong Papercraft Studio theo [Flow](../../../FLOW.md). Không áp vào yêu cầu viết mới kịch bản hoặc sinh AI video. Chọn đúng scope được giao; không tự mở full production.

## Input cần có

beats, treatment, visual bible, narration cues/estimates, continuity. Thiếu input ảnh hưởng quyết định thì ghi gap/stop ở scope đó; tiến hành phần độc lập.

## Cách làm và quyết định

1. Xác định sequence goal, scene place/time và trục hành động. Map beats tới scenes rồi shots; mỗi shot live phải khóa **1-1 với câu thoại/cues cụ thể** đang đọc (không chia cảnh thô theo % thời lượng hay xoay vòng camera theo modulo) và trả lời rõ vì sao người xem cần góc nhìn này ở đúng thời điểm này.
2. Thiết lập địa lý khi cần; chuyển size để lộ thông tin, quan hệ hoặc phản ứng. Lens/perspective bám khoảng cách người xem, không cycling index. Giữa hai shot liên tiếp cần đổi rõ hướng góc (>45°) và cỡ cảnh/tiền cảnh–hậu cảnh (xen kẽ wide, top-down insert, side-profile, OTS, detail insert, table-level); tránh đặt nhiều shot liên tiếp từ cùng một phía khiến người xem có cảm giác bị dính thành một shot dài.
3. Ghi purpose/subject/action/information/emotion, composition/focal point, move motivation, cue refs, action runs, entry/exit state, transition/asset needs.
4. Tính duration estimate từ nội dung và khoảng thở, ghi basis. Chỉ measured voice mới cho frame range [start,end). Không convert estimate thành final bằng đổi nhãn.
5. Kiểm coverage và nối các shot như một sequence: match-on-action giữ run time, eyeline/screen direction đọc được; crossing axis có shot giải thích hoặc chủ đích ghi rõ.
6. Editing & Typography: cắt khi câu chuyện đổi thông tin/cảm xúc, cho reaction đủ thời gian; mở đầu và chuyển chương ưu tiên hiệu ứng chữ mờ từ từ trực tiếp trên nền 3D đang chuyển động chậm (cú máy dolly chi tiết nghề / reveal bối cảnh / lùi dịu tối) thay vì thẻ slide 2D tĩnh. **Bố cục tiêu đề bắt buộc né vùng trung tâm của hình chính** (chọn vùng không gian trống dịu như mảng trời, thảm cỏ, tường tối; tuyệt đối không đè lên khuôn mặt nhân vật, cửa sổ sáng hay kiến trúc chủ thể).

## Ví dụ áp dụng

Nhân vật kiểm hàng: wide đặt người và kệ; insert tay đối chiếu nhãn; medium reaction khi phát hiện lệch; trở lại hai người cùng quyết định. Không ba slow pushes cùng góc.

Khi kế thừa cách quay/dựng đã được đánh giá tốt, đọc [mẫu camera và cut liên tục](../script-to-papercraft-film/references/reusable-production.md); lấy nguyên tắc shot motivation/action clock, chọn lại góc máy và timing theo beat của phim mới.

## Outputs

scene-breakdown.json; shot-list.json; storyboard.json; camera-plan.json; transition-map.json; editing-plan.md. Stable IDs và hash/source refs theo contracts trong studio; phần estimate phải ghi rõ là estimate.

## Anti-patterns

Paragraph=shot; camera theo modulo; long shot không có việc; ép narration theo shot sẵn.

## Kiểm chứng và failure handling

Mỗi cut có lý do; sequence có entry/exit; subject/props tồn tại; measured/estimated tách biệt. Thiếu coverage: HOLD sequence, không lấp bằng montage chung. Bàn giao findings/limitations cho director, không tự ghi PASS cho bằng chứng chưa có.

## Tải thêm theo nhu cầu

[Kiến thức hình/diễn xuất/dựng](../../../studio/workflows/creative-practice.md) cho art/performance/editing; [nguồn kiến thức](../../../studio/workflows/knowledge-sources.md) cho nguyên lý tham khảo. Mechanics capture/audio vẫn ở [entrypoint](../script-to-papercraft-film/SKILL.md); không tải cả vendor nếu chỉ review prose.
