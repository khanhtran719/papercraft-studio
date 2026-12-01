# FLAGSHIP-006 — Chuyến về

**Đọc [kịch bản cuối](final-script.md).** Một người điều phối giỏi mua chiếc xe đầu tiên để phục vụ những lô hàng nhỏ, rồi phải học cách định giá một thứ khó nhìn thấy: chiếc xe có mặt đúng chỗ, đúng buổi sáng.

Ủy quyền: người dùng yêu cầu kịch bản khoảng30phút về kinh tế doanh nghiệp vận tải. Tiếng Việt, ngôi hai; công ty vận tải hàng khô B2B tại Hải Dương–Bắc Ninh–Hải Phòng, 2022–2023 là lựa chọn tác giả được công khai trong brief, không dữ kiện người dùng cung cấp. Nhân vật/giao dịch/giá/kết quả là hư cấu.

## Bản bàn giao / 01-12-2026

- **9chương;6.497 đơn vị lời dẫn tách khoảng trắng**, không tính tiêu đề/lời ghi hư cấu. Ước27,07–32,48phút ở200–240units/phút; chưa đo đọc thành tiếng. Đây không phải số từ ngôn ngữ học tiếng Việt.
- **Research:** chín nhóm xuất xứ hữu ích, có nguồn operator đã xuất bản, hãng, cơ quan thống kê và luật chính thức. Dừng ở19/24lượt web gồm lỗi/retry; không phỏng vấn thực địa. [Synthesis](research.md), [source register](source-register.md), [bổ sung phạm vi đọc](source-verification-addendum.md).
- **Journey:** khảo sát người gửi lẫn nhận → thử ghép → mua xe → có thành quả → mắc lịch kho → thuê hãng và chịu trách nhiệm bàn giao → xe nằm xưởng → bán lịch có dự phòng → cân nhắc xe thứ hai. [Thiết kế](journey-design.md). Đây là cấu trúc tác phẩm này, không công thức ngành.
- **Tiền:** [ledger24tháng](ledger.json), lịch chi tháng04/2023 và phép đối chiếu các câu trong script. Tách vốn góp, vay, trả gốc/lãi, cước, thu tiền, phải thu, tiền chủ rút và quỹ sống. Không tính lợi nhuận kế toán/kinh tế hoặc thời điểm hoàn vốn từ dữ liệu thiếu.
- **Review:** hai context AI độc lập đọc toàn draft; nguyên văn [critic](review/critic-raw.md) / [auditor](review/audit-raw.md), [tổng hợp](editorial-review.md). Hai minor editorial và một HOLD hẹp đều có disposition trong [revision log](revision-log.md). Không dùng điểm tổng.
- **Revision:** một vòng chính,5hunks, draft6.603→final6.610units cả headings/framing; model không đổi. Bỏ tỷ lệ chi phí chuyến không đủ oracle; làm rõ bản chất tiền rút; lược hai câu chốt lặp; thêm loại xe vốn đã có trong brief. Giữ [draft](draft-v1.md) và [diff](review/revision.diff).
- **Kiểm cuối:** [final integrity](review/final-integrity.md), [receipt](review/final-verification.json), [baseline/link verification](review/handover-verification.json). Final self-review của tác giả sau independent draft review, không tráo thành independent final critique.

## Trạng thái và giới hạn

Foundation `check` không lỗi; **G1–G4 PASS trong phạm vi; G5 PENDING**, resume=`AWAIT_DESIGNATED_HUMAN`. Không stale task hoặc partial artifact đang chờ. Các flagship/pilot trước không được tự chấp nhận khi mở commission này. Không tạo Phase04, framework/rubric mới, media, dịch vụ hoặc flagship tiếp; không push/publish.

Đây là bản hoàn chỉnh để người dùng đọc, chưa tự tuyên bố đạt xuất bản. Chưa có practitioner review, đo đọc/nghe, audience validation, giá thị trường kiểm thực, kiểm công suất định lượng toàn24tháng hoặc full compliance pháp lý. Monthly cash không chứng minh mọi ngày của23tháng ngoài tháng04/2023 đều đủ tiền. Cảnh nghề/hợp đồng có phạm vi mô phỏng; giữ nguồn ở mức nó thực sự hỗ trợ.

Điểm còn cần người đọc cân nhắc: phần kết vẫn mang khá nhiều số; nửa sau chuyển từ sự cố sang thương lượng nên nhịp chậm hơn; đời sống Quân có mặt nhưng không là một tuyến drama lớn. Có thể phản hồi trực tiếp chương/đoạn khiến bạn mất mạch, chưa tin vào quyết định hoặc muốn hiểu thêm. Không cần điền rubric. Lời hứa sẽ đọc của các lượt trước không được ghi như dữ liệu validation của006.

## Thực thi và khả năng kiểm lại

Dùng S1–S4 đã có, một author toàn bản. Roster không có editor global riêng; critic là generic S3. Auditor dùng professional instructions của `research_assistant`, với request override Astra/ultra/priority theo người dùng, không giả là mặc định Luna/high. Có [execution receipts](review/critic-execution.json) và [audit receipt](review/audit-execution.json); serving identity chưa được attested độc lập.

Hai attempt1 thất bại trước inference do sandbox từ chối khởi tạo CLI. Hai attempt2 chạy sau foundation start và cấp quyền runtime; cả hai hoàn thành trong450giây. Reservation1.800giây gồm cả lần lỗi, **không** phải thời gian đã dùng. Actual process elapsed: critic173,404s, audit293,453s; lần lỗi0,439s và0,156s. Hai lượt thành công chạy chồng thời gian, không cộng chúng thành thời gian wall-clock của cả commission.

Runtime báo critic41.313input/19.641output tokens; audit51.115input/25.916output tokens. Đây là usage của lượt CLI, không toàn thread/coordinator, không số từ raw review. Không có giá tiền billing hoặc telemetry đầy đủ của commission, vì vậy không báo tổng chi phí. Không dùng task COMPLETE để suy script được chấp thuận.

Kiểm lại bằng `python3 studio/foundation.py check projects/FLAGSHIP-006` và `resume`; phép tính native được mô tả trong final-integrity và receipt. Không cần chạy test phần mềm cho prose. Nguồn có locator, simulation có equations; tái kiểm không bảo đảm tái sinh cùng câu chữ/model output. Handoff hashes khóa đúng bản; không có bằng chứng human acceptance cho hash này.

## Git

Baseline `4f96427`. Historical artifacts giữ nguyên; AGENTS chỉ thêm scoped commission006.

1. `4a8a044` — research: establish transport flagship evidence and journey.
2. `82c3712` — project: preserve complete transport flagship draft.
3. `e7d8728` — project: revise transport flagship after independent review.
4. Commit chứa README này — docs: hand over transport flagship for human review (xem Git log để lấy hash).

Chỉ commit cục bộ; không rewrite history hoặc xuất bản nguồn. Dừng ở đây để người dùng trực tiếp đọc bản cuối.
