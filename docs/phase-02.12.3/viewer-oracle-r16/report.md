# Phase 02.12.3 — xác minh shadow/focus của viewer N015

**Kỹ thuật PASS; phase vẫn PARTIAL / HOLD.** Bài kiểm tra còn dang dở đã chạy xong trong Codex CLI mới. Viewer không thay đổi, chưa publish vào phim. Canonical state vẫn rev16/A; source PENDING, G1 HOLD, G2–G4 NOT_RUN.

## Kết quả và giới hạn

- Fresh QA context 01a24092-d6f1-7b91-bd29-cbed5cac39ca, model được gọi gpt-6.1-sol/medium, thực thi oracle của context trước với hash nguyên vẹn. Ba checks inputs/oracle/integrity PASS; engineering receipt validator PASS. Đây là thực thi độc lập về context, dùng bài kiểm tra có sẵn và self-review của executor; chưa có reviewer hình ảnh độc lập.
- Chrome/WebGL tại frame1000 và1770: camera, shadow target/light world transforms, focus, DOF và postprocess uniforms khớp reference harness thật. Reference không gọi lại applyCamera của candidate; kiểm thêm phép tính texel snapping/khoảng focus.
- Hai mutant tắt shadow fitting và đặt focus về gốc đều bị từ chối tại cả hai frame. Sau chế độ cast, production khôi phục trạng thái xác định.
- Đã xác minh đóng browser/server thử nghiệm và hết PID sở hữu. Kiểm tra 2.443 file baseline không đổi trước khi lưu báo cáo. Hai tệp viewer vẫn đúng hashes đã ghim, tổng10.244 byte.
- Không có screenshot, pixel comparison, đánh giá thẩm mỹ, clearance/contact hay user design approval. Sáu chế độ viewer kế thừa bằng chứng cũ đúng hash; không coi là lần chạy mới. Full suite không chạy lại vì không đổi helper/runtime/canonical source. Package PASS (167 pinned files/79 links), state validator PASS (39 artifacts, so với rev15), archive JSON/36 snapshot hashes PASS; xem verification.json.

## Đối soát lần bị ngắt

Lần trước đã đi xa hơn lỗi thiếu cwd: inputs PASS, oracle có intent rồi bị ngắt, giữ outcome UNKNOWN và lock cũ. Chrome headless orphan được nhận diện bằng PID/cwd/profile riêng và dừng; không đụng Chrome người dùng. Lần mới dùng namespace/output riêng, không overwrite receipt.

Lỗi gateway tại09:46:57Z đã xác minh là **connection interrupted after request acceptance**, provider code invalid_prompt; chưa biết HTTP status. Không gộp nó với background413 hoặc lần429 trước. Bản báo cáo lịch sử được giữ nguyên.

## Context và bước tiếp

QA hoàn tất với last-input proxy **52,228**, max **52,228**; vượt mục tiêu35k/checkpoint45k nhưng dưới ngưỡng supervisor60k. Encoded images0 byte. Active occupancy/transport/rework time/frames wasted NOT_MEASURED. Director đã quan sát93.858 input proxy, nên không claim toàn session tuân thủ cap.

Blocker vận hành **p02123-required-context-budget vẫn OPEN trong state**. [Packet kế tiếp](next-packet.json) yêu cầu director kiểm bằng chứng, thử resolution trên fixture, rồi CAS nếu hợp lệ. Sau đó mới reservation và producer write_reserved; tiếp đến stills, review hình ảnh và user approval theo hash. Không mở .4–.6 hay Phase03.

[Evidence](evidence.json), [metrics](metrics.json), [QA report](qa/report.md) và [archive manifest](archive-manifest.json) lưu đầy đủ paths/hashes. Các receipt trong execution-snapshots là bản sao bất biến giữ cwd gốc, không phải execution mới tại thư mục archive. final-report.md, media và state không thuộc thay đổi này.
