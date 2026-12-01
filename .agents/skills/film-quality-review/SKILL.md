---
name: film-quality-review
description: "Review sáng tạo/kỹ thuật theo evidence và stage, phát hiện blocking findings và gate claims sai; dùng review hoặc recheck, không đồng nhất self-review với độc lập hay human acceptance."
---

# film-quality-review

Dùng trong Papercraft Studio theo [Flow](../../../FLOW.md). Không áp vào yêu cầu viết mới kịch bản hoặc sinh AI video. Chọn đúng scope được giao; không tự mở full production.

## Input cần có

raw source, artifact revisions/hashes, scope/stage, rubric, execution identity, actual media nếu có. Thiếu input ảnh hưởng quyết định thì ghi gap/stop ở scope đó; tiến hành phần độc lập.

## Cách làm và quyết định

1. Đọc scope, kiểm freshness và producer/reviewer identity. Thiếu execution evidence độc lập thì ghi self-review hoặc NOT_VERIFIED.
2. Đọc source/beat/shot cùng nhau, xem tác phẩm ở stage thực có. Review narrative fidelity, cause-effect, continuity, camera/performance/art/sound/editing và cảm xúc.
3. Findings có severity, exact locator, observed problem, consequence, requested revision, affected artifacts. Ghi cả strengths; không buộc tìm lỗi để đủ quota.
4. Chấm rubric chỉ category/stage có evidence. Plan không chứng minh voice hay actual acting. CRITICAL/MAJOR blocking override điểm.
5. Trả verdict có scope/limits. Producer sửa; giữ raw report, lập resolution và recheck đúng hashes. Revision làm review phụ thuộc stale, không copy PASS.
6. G4 chỉ người dùng chấp nhận đúng revision; AI consensus không đủ. Không nghe/xem full thì nói phạm vi sample.

## Ví dụ áp dụng

Storyboard mô tả rút vốn khi source chỉ tiền sống: MAJOR source fidelity, locator shot và dòng nguồn; yêu cầu sửa label/visual, recheck beat+shot+ledger. Không tăng điểm camera để bù.

## Outputs

creative-review.md; review-findings.json; review-verdict.json với targets/hash và evidence. Stable IDs và hash/source refs theo contracts trong studio; phần estimate phải ghi rõ là estimate.

## Anti-patterns

Reviewer tự sửa source rồi tự pass; score tối đa cho audio chưa có; lấy file tồn tại làm evidence hấp dẫn.

## Kiểm chứng và failure handling

Verdict gắn scope/current inputs, findings blocking có disposition thực, independence có receipt. Evidence thiếu → NOT_VERIFIED/HOLD, không PASS có điều kiện mơ hồ. Bàn giao findings/limitations cho director, không tự ghi PASS cho bằng chứng chưa có.

## Tải thêm theo nhu cầu

[Kiến thức hình/diễn xuất/dựng](../../../studio/workflows/creative-practice.md) cho art/performance/editing; [nguồn kiến thức](../../../studio/workflows/knowledge-sources.md) cho nguyên lý tham khảo. Mechanics capture/audio vẫn ở [entrypoint](../script-to-papercraft-film/SKILL.md); không tải cả vendor nếu chỉ review prose.
