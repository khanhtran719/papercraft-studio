# Backlog đề xuất — chưa triển khai Phase 02

Ưu tiên xác minh đầu ra trên một pilot trước khi mở rộng thư viện hoặc runtime. Không có item nào dưới đây tự cấp quyền gọi dịch vụ, sửa canonical source, chạy cloud hoặc render hàng loạt.

| Ưu tiên / owner | Việc tiếp theo | Đầu ra / điều kiện đạt |
|---|---|---|
| P0 — director + reviewer | Kiểm actual role invocation và review độc lập khi runtime hỗ trợ | Execution identity/context/inputs/outputs thật; reviewer được HOLD; không đổi model toàn cục |
| P0 — director + user | Chọn case, scope pilot và trạng thái source phù hợp | Brief/source revision/duration constraints rõ; pending source chỉ validation đúng quyền |
| P0 — storyboard/art | Chi tiết layout, axis, eyeline và contact cho pilot | Blocking/pose sheets đọc được; nối entry/exit/action run; giải quyết generic camera directions |
| P0 — sound/editor | Thử lời thật có câu dài, số, đối thoại và nghỉ | Nghe sample, sửa cadence, đo cue durations; không ép 18–23 phút hoặc tăng tốc ngầm |
| P0 — art/performance/pipeline | Một bộ assets dùng chung đủ cho pilot, tái dùng Papercraft đã ghim | Test card, silhouette/contact/prop anchors, deterministic seek xuyên cut; không engine mới |
| P0 — director/reviewer | Pilot có hình, tiếng, hành động và chuyển cảnh | Review real speed + current manifest; G2 chỉ PASS đúng scope đã xem/nghe |
| P1 — pipeline | Benchmark capture/cost/recovery với pilot | Dữ liệu máy thật, input/output receipts, rõ trạng thái retry; chưa mở scheduler |
| P1 — storyboard/editor | Chi tiết phần còn lại nếu chọn whole-film production | Whole-film coverage, số liệu dễ đọc, nhịp chương; G1 full-film hiện vẫn HOLD |
| P1 — art/library owner | Promote assets thực sự đã dùng và kiểm | Provenance/license/scale/rig/poses/limits; không sao chép identities xưởng may |
| P2 — coordinator | Đo orchestration overhead và so sánh workflow | Time/cost logs trên cùng phạm vi; reviewer độc lập nếu muốn kết luận nhân quả |

Không ưu tiên dashboard, database, distributed scheduler hoặc framework animation. Chỉ cân nhắc khi production thật đưa ra failure mode mà local contracts không xử lý đủ. Không có task Phase 02 đang chạy.
