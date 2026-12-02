# FLAGSHIP-014 — Người viết phần tiếp theo

**Đọc [kịch bản cuối](final-script.md) trước.** Sáu chương, ngôi hai, theo Minh qua năm2026: dùng AI để nhận trách nhiệm lớn hơn, làm sai một lịch hẹn, mất một cơ hội, rồi thay đổi cách làm và học cùng đồng nghiệp.

Bản cuối có **3.400 đơn vị cách trắng** trong phần lời dẫn. Ước tính **13,6–15,5 phút** ở250–220 đơn vị/phút, chưa tính các khoảng nghỉ; phù hợp yêu cầu khoảng15phút, chưa được đọc bấm giờ. Không gọi số này là đo lường. Địa điểm Việt Nam và toàn bộ nhân vật/sự kiện là hư cấu; không dự báo việc làm hoặc mô tả một công ty có thật.

## Hồ sơ cần đọc khi nghiệm thu

- [Brief](brief.md) và [thiết kế câu chuyện](design.md): phạm vi, ambition/experience gap, chuỗi nhân quả và lựa chọn không viết thành hành trình mở công ty.
- [Research & source register](research.md): năm origins thực đọc; source/simulation, locators, phản chứng và retrieval log7/10batch. Không phỏng vấn/nghiên cứu thực địa tại Việt Nam.
- [Bản nháp giữ nguyên](draft-v1.md), [phản biện độc lập](editorial-review.md), [revision log](revision-log.md): một vòng sửa chính cho một Minor về nối ýC4. Không có Major/Critical được critic xác nhận trong phạm vi đọc.
- [Integrity cuối](integrity-review.md) và [verification](verification.json): coordinator self-audit trên đúngfinal; không gọi đây là independent final review. Không còn confirmed Critical/material HOLD trong phạm vi đã kiểm.

Raw critique: [JSON](editorial-review.json); [execution receipt](review-execution-1.json), [packet manifest](review-packet.json), [task acceptance](review-task-acceptance.json). Một phiên critic riêng, đọc đủ toàn draft và brief; hoàn tất133,171giây trong reservation300giây. Cấu hình yêu cầu gpt-6-astra/ultra/priority, serving model không được runtime chứng thực riêng. Token counts trong receipt là telemetry riêng của lượt critic, không phải tổng dự án hoặc hóa đơn; không biết chi phí.

## Trạng thái bàn giao

Foundation `check`: G1–G4 **PASS trong phạm vi**; G5 **PENDING**; stage `human_acceptance`, next action `AWAIT_DESIGNATED_HUMAN`. [State](project-state.json) không có stale tasks hoặc partial artifacts. Không diễn giải internal PASS thành chất lượng xuất bản/human validation.

Final SHA-256: `7687f09c36f98f6007af5a26ba375355c2b77f8f7cd7cc5c7b077d76b6def4e5`.

Giữ nguyên902 file baseline `8ae4819847891e99fae54dfa09872ad4992d6336`. Không thay architecture, agents, skills, standards, scripts cũ hoặc trạng thái human acceptance của chúng. Commit nghiên cứu/bản nháp: `1b1f949`; commit bàn giao kế tiếp chỉ chứa thay đổi trong thư mục này. Không push/publish.

S1 dùng để giới hạn claimsAI theo task/population/time; S2 giữ một tác giả và cơ hội đã mất; S3 fresh-context whole read; S4 source/chronology/continuity/revision checks. Không dùng financial ledger, rubric mới hoặc full-corpus review vì brief không cần. Lỗi cần chú ý trong lần viết này là tham chiếu xa sau khi thêm cảnh họp; revision đã làm rõ, không đổi architecture.

Phần còn cần người dùng nhận xét: C5 có dễ hình dung khi nghe không; Minh có tạo cảm giác một người đang sống và làm nghề không; đoạn kết tập đàn có tự nhiên hay quá rõ dụng ý. Chưa có listener/practitioner evidence. Dừng ở đây để người dùng nghiệm thu đúng bản cuối; chưa mở công việc tiếp theo.
