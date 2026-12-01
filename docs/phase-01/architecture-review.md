# Review kiến trúc nền tảng

Self-review dựa trên baseline fb8b22d, các contracts, configs và hai dossiers đã thực hành. Phạm vi là studio nền tảng; chưa kiểm chứng một dịch vụ render hoặc thực thi nhiều agent đồng thời.

| Boundary | Thành phần thực tế | Điều được bảo đảm / giới hạn |
|---|---|---|
| Quyền và chuyên môn | AGENTS.md, studio/organization, role-matrix, agent-contracts, collaboration-rules | Chín logical roles, bảy configs, hai hợp nhất có lý do; hướng dẫn ownership không là ACL |
| Quy trình và artifacts | FLOW.md, studio/contracts, workflows, gates, rubrics, templates | Stage/mode/source/revision/scope/evidence rõ; verdict sáng tạo vẫn cần người/agent review |
| Validation | runtime/validation, scripts/studio.py | Read-only check/resume/impact; init không overwrite; stdlib, không network/dispatch |
| Thực thi hình/tiếng | runtime/assets, animation, camera, timeline, audio, capture | Chỉ boundary docs; chưa shared rendering runtime hoặc engine mới |
| Tái sử dụng | library/*, vendor/papercraft, examples/* | Library là promotion contract; vendor/source lịch sử ghim, chưa kho assets mới đã render/duyệt |
| Story intake | integrations/narrative-lab, films/validation-* | Read-only snapshot/hash/approval; không port runtime upstream hay đổi canonical |

Director là writer của production-state. Producer sở hữu output được giao; reviewer ghi findings, không tự sửa artifact đang review. Storyboard/editor gộp vì cùng quyết định shot/rhythm trong phase nhỏ; art/performance gộp vì silhouette/pose/contact phụ thuộc nhau. Reviewer không gộp vào producer. Khi coordinator làm trực tiếp, gọi đúng là self-review; đọc role không tạo ra một actor độc lập.

Lựa chọn hiện tại là file-based contracts và validator cục bộ. Giữ nguyên V1 có ít overhead hơn nhưng thiếu gate binding/source traceability đa domain. Port cả Narrative Lab hoặc thêm scheduler tạo persistence/concurrency burden chưa có nhu cầu chứng minh. Hệ hiện tại dễ review và không có thêm dịch vụ; đổi lựa chọn nếu production thật xuất hiện nhiều writers hoặc recovery không thể giải quyết bằng checkpoints. Khi đó cần task riêng, không tự triển khai ở Phase 01.

Tương thích được giữ bằng initializer/template V1 và source lịch sử không đổi; studio.py init bổ sung state V2 thay vì biến timeline authoring rỗng thành renderer input. Không xem V1 và V2 schemas là interchangeable. Có hai entrypoints là một chi phí dùng thử nhỏ; README chỉ rõ thứ tự new_film → studio init.

Tests thực thi các lỗi stale/hash/path/symlink/DAG/ref/state/ownership/gate, cue loss và continuity reset. Những invariant này là preflight trên artifact đã khai, không kiểm xung đột vật lý mọi file, xác thực danh tính, đầy đủ ý nghĩa source hoặc trạng thái renderer. Phiên bản/hash đúng không chứng minh nội dung đúng. Source units có thể map đủ mà diễn giải vẫn sai; vì vậy vẫn cần creative review.

Kết luận: kiến trúc phù hợp phạm vi Phase 01, không có responsibility overlap chưa khai báo hoặc dependency mới không cần thiết. Residual risk lớn nhất là khoảng cách giữa tiền kỳ và production thực cùng thiếu independent execution evidence. Xem [findings](findings-register.json) và [backlog](phase-02-backlog.md).
