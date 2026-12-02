# Research & source register — FLAGSHIP-014

Access/cutoff 02/12/2026. S1 coordinator trực tiếp; không phỏng vấn, không fieldwork Việt Nam. Chỉ lưu paraphrase và pointer, không lưu toàn văn. Năm origins hữu ích; hai trang Stack Overflow cùng một origin. Vendor research không là xác nhận độc lập cho sản phẩm của họ. Những sự kiện riêng của nhân vật là SIMULATION.

## Nguồn thực đọc

**S01 — METR**, Becker, Rush, Cunningham, Rein, Mahamud, 24/02/2026. [We are Changing our Developer Productivity Experiment Design](https://metr.org/blog/2026-02-24-uplift-update/). Đọc phần nội dung chính, “Wider adoption…”, “Selected developer quotes”, “Other means…”, “Details…”; locator các mục này, web lines37–89. SOURCE: tuyển người, lựa chọn task và đo thời gian khi chạy đồng thời làm kết quả nghiên cứu sau khó diễn giải. Không đem kết quả chậm hơn của công cụ đầu2025 thành quy luật2026. Primary research-team update; phạm vi open-source, không Việt Nam. Dùng để giới hạn claim năng suất, không lấy các phát biểu tự ước lượng làm số đo.

**S02 — Stack Overflow**, [AI2026](https://survey.stackoverflow.co/2026/ai) và [Methodology2026](https://survey.stackoverflow.co/2026/methodology). Ngày xuất bản cụ thể chưa xác định; methodology ghi fielding23/06–05/08/2026. Đọc AI mục conditional trust, “The right tool…”, “The human difference” (lines26–87); methodology “Survey fielding”, “Valid responses” (4–42). SOURCE: người trả lời phân biệt tin khi kiểm được với tin vô điều kiện. Recruitment qua cộng đồng của nền tảng; không mẫu đại diện lao động Việt Nam, không causal evidence. Không sử dụng tỷ lệ vào script. Chỉ hỗ trợ câu hỏi về độ tự tin/kiểm chứng; outcome nhân vật không được gán cho khảo sát.

**S03 — Anthropic**, Judy Hanwen Shen, Alex Tamkin; 29/01/2026. [How AI assistance impacts the formation of coding skills](https://www.anthropic.com/research/AI-assistance-coding-skills). Đọc “Study design”, “Results”, “Qualitative analysis”, “Conclusion”, footnote1 (lines50–105). SOURCE: trial nhỏ với52 developers học thư viện mới và kiểm tra ngay sau đó; các kiểu tương tác gắn kết quả khác nhau nhưng phân nhóm định tính không chứng minh quan hệ nhân quả. Hãng có lợi ích thương mại; môi trường học ngắn khác một năm đi làm, sidebar assistant khác agent tự chủ. Dùng để đặt vấn đề học hiểu; không khẳng định AI gây mất kỹ năng lâu dài hay mọi junior kém đi.

**S04 — Simon Willison**, [Red/green TDD](https://simonwillison.net/guides/agentic-engineering-patterns/red-green-tdd/). Đọc toàn bài chính lines5–21; ngày chính xác không hiện trên trang đã đọc, không đoán. SOURCE: tác giả thực hành đề xuất chứng kiến test thất bại trước khi sửa để tránh test vốn đã pass. Primary practitioner guidance, không controlled experiment; không bảo đảm bộ test đủ. Dùng ở quyết định tái hiện ca lỗi và giữ nó làm hồi quy. Thiếu test cho quy tắc người viết chưa nghĩ tới vẫn là giới hạn; không trích prompt hoặc ví dụ của nguồn.

**S05 — GitHub**, [Application card: GitHub Copilot Agents](https://docs.github.com/en/copilot/responsible-use/agents). Tài liệu sống; ngày công bố không hiện, access02/12/2026. Đọc overview, review process và các đoạn limits/best practices (54–61,115–126,135–141,255–270). SOURCE: agent có thể viết/chạy/sửa; review có false positives, bỏ sót và cần con người kiểm. Primary product documentation, phạm vi sản phẩm hãng; không suy mọi công cụ giống hệt. Hỗ trợ tính khả thi của trợ lý trong truyện, không bảo chứng phiên bản/capability/tốc độ cụ thể. Truyện không gọi tên hãng.

## Câu hỏi, synthesis và implications

|ID / câu hỏi|Kết luận có giới hạn / phản chứng|Dùng vào chuyện / khoảng trống|
|---|---|---|
|Q1 central: AI giúp thay đổi phần việc nào?|INTERPRETATION từ S01/S05: giảm một số thao tác có thể làm thời gian đọc/kiểm trở nên đáng chú ý hơn; không có hệ số tăng tốc chung. Phản chứng: AI cũng hỗ trợ review, không chỉ gây thêm lỗi.|Cho cả thành quả sử dụng được và việc phải bỏ; thời gian cụ thể SIMULATION. Không đo năng suất nhóm Việt Nam.|
|Q2 central: vì sao test/review có thể bỏ sót?|S04/S05 hỗ trợ giới hạn kiểm và kiểm hồi quy. INTERPRETATION: nếu expected result lấy từ cùng hiểu nhầm, pass không xác nhận yêu cầu thực.|Thay lịch định kỳ làm mất buổi đã đổi riêng. Quy tắc/lỗi đều SIMULATION; không nói nguồn đã quan sát sự cố này.|
|Q3 central: học hiểu khác hoàn thành ra sao?|S03 đặt vấn đề ngắn hạn, S02 cho self-report đối chiếu. Không khẳng định mất kỹ năng chắc chắn.|Minh và An phải giải thích, tái hiện, sửa một luồng; sau đó An có đóng góp riêng. Không lấy tiến bộ hư cấu chứng minh can thiệp có hiệu quả.|
|Q4 central: ai quyết định và chịu hệ quả?|SIMULATION tổ chức: Minh được đề xuất/viết; lead Hương phân công/phê duyệt; Thảo biết vận hành; không ai một mình toàn quyền.|Áp lực ra phiên bản và chi phí sửa/đợi tác động career; không bịa chính sách/sa thải của công ty thật.|
|Q5 contextual: chuyện này có đại diện Việt Nam không?|UNVERIFIED: không có fieldwork local trong packet; nguồn quốc tế chỉ đỡ cơ chế.|Địa điểm Việt Nam làm nền hư cấu, không dùng lương/thuế/forecast. Cần người làm nghề đọc bản cuối để kiểm sắc thái.|

## Các giả định phải giữ

A01: Nhóm Việt Nam hư cấu bán thuê bao quản lý lịch cho trung tâm nhạc; programmer làm thuê. A02: dữ liệu lưu từng buổi và có lịch mẫu; thay phòng phải giữ ngoại lệ ngày/giờ đã hẹn riêng. A03: luồng mới dựng lại buổi từ mẫu, test cũng lấy mẫu; bản thử gửi sai thông tin buổi đã chuyển. A04: con người duyệt nhưng vẫn bỏ sót vì mẫu thử không có ngoại lệ. A05: dùng AI theo quyền công ty, dữ liệu giả/đã bỏ thông tin định danh trong môi trường thử; không có tuyên bố compliance pháp lý. A06: hồi phục gồm giới hạn triển khai và mất thời gian/mất vai trò đầu; không xóa hậu quả sau một bản sửa.

Không dữ liệu tài chính cần ledger, không claim nghĩa vụ pháp luật. VERIFIED ở dự án chỉ dùng cho hash, số đếm và continuity có oracle rõ; nguồn nói không được tự đổi nhãn thành VERIFIED.

## Retrieval log và điểm dừng

Bound10 batch. B1 trước handoff: ba searches METR2026/StackOverflow2025/GitHub2026. B2: mở METR, SO2026, GitHub blog; blog500, không admit. B3: đọc lại METR/SO, URL GitHub `copilot-code-review`404. B4: searches Simon/Anthropic/GitHub; snippets chỉ leads. B5: mở S03,S04,S05 và SO methodology; GitHub redirect tới agents. B6: đọc phần sau S03 và S05. B7: find Limitations S05, xác nhận đoạn135–141 và255–270. Hai lỗi không bị tính là nguồn. Không retry URL blog lỗi.

Dừng **7/10**: đủ5 origins cho cơ chế hẹp; không tìm thêm thống kê chỉ để đưa vào lời dẫn. Bài arXiv2611.10058 và các leads khác chưa đọc: không admit. Không sao chép raw transcript nào; không cần đọc lại gold vì commission không yêu cầu so toàn reference.
