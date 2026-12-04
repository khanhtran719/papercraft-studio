# Phase 02.12.3 — viewer staging, rev16

**PARTIAL / HOLD.** Hai tệp viewer đã có trong bản sao cô lập; chưa publish vào phim. Canonical state vẫn rev16/A, hash `fa78f403…b9`; source PENDING, G1 HOLD, G2–G4 NOT_RUN. Blocker `p02123-required-context-budget` vẫn OPEN. Không capture ảnh, TTS, upload, push hay mở .4–.6.

## Kết quả thực tế

- Producer CLI `01a2401c…ed8b` viết `viewer.html` và `views.mjs`, dùng canonical assembly hiện có. Monitor ngắt ở input proxy **77.813**. Lần test được quản lý cuối bị gián đoạn: intent/lock giữ nguyên, outcome UNKNOWN; không đổi thành PASS.
- Director kiểm tra lại đúng bytes trong bản sao khác: sáu chế độ floorplan/greybox/cast/lookdev/production1000/1770 chạy trong Chrome/WebGL; room origins, finite anchors, repeat-after-survey và invalid-mode recovery qua kiểm tra. Syntax và engineering receipt validator PASS. Đây là **self-review kỹ thuật**, viewport 960×540; không phải review hình hay design approval.
- So sánh camera/light hiện dùng cùng canonical adapter và shim no-op `fitShadow/setFocus`; chưa đủ chứng minh độc lập shadow/postprocess parity. Cần đối chiếu binding thật trước publication.
- CLI `01a24023…86e0` lỗi **HTTP 429 Too Many Requests trước khi thực thi**. Log được phân tích streaming, chỉ lưu phân loại; không phải bằng chứng 413.
- Một Chrome headless còn sót từ producer bị ngắt đã được xác minh cwd/headless/profile rồi đóng; descendants đã hết. Giữ evidence lock/intent cũ, không chạm Chrome người dùng.
- Sau hơn một giờ nghỉ và yêu cầu tiếp tục, CLI fresh `01a2406e…01b1` bắt đầu kiểm chứng nhưng lỗi ở **56.167 input proxy**, trước khi hoàn tất oracle. Mã lỗi lần này **UNKNOWN**, không gộp với 429/413. Candidate không đổi; không còn tiến trình liên quan. Không retry thêm.

## Phạm vi và bằng chứng

Mốc code `17bb7e5…30e`; 2.418 tệp baseline khớp trước khi ghi báo cáo. State, canonical modules, source/classification/profile/authority, voice lock và media giữ nguyên. `final-report.md` không thuộc commit.

Hai tệp vẫn **UNREGISTERED_STAGING_ONLY**. [Bản vá](staged-viewer.patch) tái lập đúng bytes; [hash outputs](output-hashes.json) ghi đầy đủ nguồn và owner. Patch là evidence, không là reservation hoặc adoption.

[Evidence](evidence.json) ghim inputs, checks, actor và giới hạn. [Snapshot receipt](archived-receipts/viewer-verification.snapshot.json) giữ chính xác bytes cùng đường dẫn execution gốc; không giả rằng receipt đã chạy tại đường dẫn archive. Không sửa receipt producer cũ. Package PASS (167 pinned files, 79 links); state PASS (39 artifacts, mechanical contract, đối chiếu snapshot rev15); patch apply-check PASS. Full suite không chạy lại vì không đổi helper hoặc production source.

## Context và bước tiếp

[Metrics](metrics.json) tách input proxy/cumulative usage, tool payload UTF-8 bytes, browser response bytes và media. Encoded images **0 byte**, screenshots **0**. Active context, transport, thời gian authoring/rework và frames lãng phí: **NOT_MEASURED**. Director đã qua 80k proxy, dừng đọc lớn và chỉ đối soát gọn; không claim toàn session tuân thủ cap.

[Packet kế tiếp](next-packet.json) chỉ định một verifier fresh dùng lại hai tệp đã ghim và kiểm binding/oracle trong budget. Chỉ sau bằng chứng thực mới xét gỡ blocker, đăng ký reservation và để đúng producer gọi `write_reserved`. Sau đó mới đến stills, independent visual review và user approval theo hash. Không mở phase khác.
