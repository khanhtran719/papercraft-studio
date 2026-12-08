---
name: visual-storytelling
description: "Thiết kế ngôn ngữ hình cho phim kể chuyện kinh doanh, nghề nghiệp và đời sống; dùng khi chọn visual treatment cho beats, không dùng để tạo slideshow từ từng câu."
---

# visual-storytelling

Dùng trong Papercraft Studio theo [Flow](../../../FLOW.md). Không áp vào yêu cầu viết mới kịch bản hoặc sinh AI video. Chọn đúng scope được giao; không tự mở full production.

## Input cần có

treatment, beats, character goals, source facts, art constraints. Thiếu input ảnh hưởng quyết định thì ghi gap/stop ở scope đó; tiến hành phần độc lập.

## Cách làm và quyết định

1. Chọn điều hình ảnh phải cho người xem tự nhận ra: một quyết định, quan hệ, điều không nói, hoặc hệ quả.
2. Chọn chủ thể/đạo cụ/môi trường có nghĩa trong truyện. Dùng phản ứng, khoảng cách, một vật bị bỏ lại hay hành động ngừng giữa chừng để thể hiện subtext.
3. Cho thấy nguyên nhân → lựa chọn → hệ quả. Cơ chế kinh tế đi qua thao tác nghề: chờ dỡ, hàng chậm bán, bảng ca; số liệu quan trọng hiện cùng lúc với chủ thể bị ảnh hưởng.
4. Quyết định phần cần narration và phần cần hình; không dùng hình lặp nguyên câu nếu hình có thể cho tầng thông tin khác. Infographic chỉ khi quan hệ khó đọc bằng staging, rồi quay về nhân vật.
5. Kiểm tra stillness/repetition: motif lặp cần thay nghĩa/tiến độ; tĩnh cần giữ tension hoặc khoảng suy nghĩ, không chạy zoom để che thiếu hành động.
6. **Giới thiệu nhân vật ở lần xuất hiện đầu tiên:** Khi mỗi nhân vật chính/quan trọng xuất hiện lần đầu trên màn hình, dùng nhãn tên + vai trò nghiêng nhẹ (~5–7°) kèm đường dẫn mảnh bám tọa độ đầu 3D (chiếu sang màn hình, né biên và không đè mặt) để người xem nhận diện ngay nhân vật với lời kể.
7. **Phân tách hồi ức / quá khứ bằng tông đen trắng:** Khi lời kể quay về lịch sử, nền tảng nghề nghiệp hoặc quá khứ của nhân vật chính, chuyển sang bối cảnh quá khứ riêng với màu đơn sắc thật (`saturation: 0.0`, tăng nhẹ contrast + grain phim và huy hiệu góc gọn né bảng chữ trong cảnh), rồi trả về tông màu hiện tại ngay khi câu chuyện trở lại mốc chính.

## Ví dụ áp dụng

Một thùng xe rỗng đầu phim biểu thị cơ hội chưa bán; cuối phim vẫn rỗng nhưng đã bảo vệ lời hẹn sáng mai. Chỉ dùng đối chiếu này nếu source có cả hai quyết định.

## Outputs

visual-storytelling-plan.md: beat, visible information, narration role, action/consequence, motif, factual guardrails. Stable IDs và hash/source refs theo contracts trong studio; phần estimate phải ghi rõ là estimate.

## Anti-patterns

Đếm số camera moves như chất lượng; mọi số thành chart; cử chỉ lặp không đổi tình huống; làm nghề chỉ bằng idle.

## Kiểm chứng và failure handling

Tắt lời trong tưởng tượng: còn nhìn thấy thay đổi nào? Bật lời: hình có cạnh tranh số liệu/giọng không? Nếu thiếu fact cho metaphor, chọn staging trung tính và ghi assumption. Bàn giao findings/limitations cho director, không tự ghi PASS cho bằng chứng chưa có.

## Tải thêm theo nhu cầu

[Kiến thức hình/diễn xuất/dựng](../../../studio/workflows/creative-practice.md) cho art/performance/editing; [nguồn kiến thức](../../../studio/workflows/knowledge-sources.md) cho nguyên lý tham khảo. Mechanics capture/audio vẫn ở [entrypoint](../script-to-papercraft-film/SKILL.md); không tải cả vendor nếu chỉ review prose.
