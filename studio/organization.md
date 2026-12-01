# Tổ chức studio

Executive Producer: người dùng. Film Director điều phối pre-production, production, post-production và quality review. Chín logical roles, bảy cấu hình project-local; không bắt buộc chạy cả bảy cho mỗi phim.

Storyboard + Editor dùng cùng role runtime vì cùng quản coverage/nhịp dựng. Art + Performance dùng chung cho thiết kế tài sản/khả năng diễn xuất giai đoạn nhỏ. Ownership vẫn tách theo artifact; review độc lập không hợp nhất với producer. Director có thể trực tiếp thực hiện khi runtime không hỗ trợ delegation, phải ghi coordinator-direct và self-review.

Cấu hình thừa hưởng model của phiên thay vì áp model ID suy đoán. Đây là thay đổi rõ so với director cũ gpt-6.1-sol/high. Bất kỳ override sau này phải được runtime hỗ trợ và ghi execution evidence. TOML/CLI parse không chứng minh invocation.

Thực thi tối thiểu: director chọn vai theo quyết định cần giải quyết; task contract khóa inputs/outputs; tối đa số worker runtime hỗ trợ; cùng artifact chỉ một writer. Reviewer nhận source và raw outputs, không nhận yêu cầu phải cho PASS.
