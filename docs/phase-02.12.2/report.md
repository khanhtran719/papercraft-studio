# 02.12.2 — engineering PASS, visual/context acceptance chưa đạt

04/12/2026. HEAD đầu vào `bed6148b77a1e64b2785f1e5d39a8f83c3b83de4`. Chỉ triển khai .2, self-review bởi coordinator hiện tại; không independent/human/design acceptance.

Helper `scripts/review_pack.py` dùng FFmpeg/ffprobe 9.0.2 local: sheet mặc định 1280×720 JPEG q4/4:4:4, targeted crop PNG; index ghim state/spec/capture inputs/original/derivative, IDs, film/scope/revision, source/profile/classification/authority/layout/renderer, frame/view/camera/lighting, coordinates và coverage/limits. Không overwrite ảnh gốc hoặc film state. Cập nhật reference capture-and-qa hiện có, không thêm engine/Flow/GUI/dependency.

## N015 pack r1

[Build receipt](build-r1-success.json), [spec](n015-spec-r1.json), [review evidence](review-evidence.json). Index: `films/bon-phong-mot-can-nha/media/review-pack-02.12.2-r1/index.json`; SHA-256 `a5c2202cb90107f32bcfaee8f6e41d3853d9c0c5df350470caeca74f7944c9af`. Media trong thư mục cục bộ theo phim đã chọn; đã kiểm quyền ghi. Không có khẳng định về cloud sync từ gitignore. Index/media local không đưa vào commit; exact refs và byte measurements nằm trong evidence.

| Media | File bytes | Actual base64 bytes |
| --- | ---: | ---: |
| contact-sheet | 132023 | 176032 |
| door-threshold | 190841 | 254456 |
| stairs-contact | 225893 | 301192 |
| Tổng selection | 548757 | 731680 |

Cap 2,000,000 inclusive; margin **1268320**. Actual encoding được đo trong bộ nhớ, không ghi base64 ra state/report/stdout. Transport **NOT_MEASURED**. Tổng gồm mọi occurrence của selection + `previous_media`, không khử trùng; caller phải khai báo các lần xem trước, helper không theo dõi tool calls ngoài nó. PNG sheet thử đầu bị chặn vượt cap, chưa publish; giữ [failure record](build-r1-failed.json). Exact tổng lần lỗi không được lưu, không gán số của bản JPEG cho lần PNG.

**Đã nạp vào model: 0 ảnh / 0 encoded bytes.** Original/sheet/crop quality, đúng vùng crop và bảo toàn chi tiết JPEG: **NOT_VERIFIED**. Câu hỏi so sánh cùng door/threshold và stairs/landing lưu trong review evidence, chưa trả lời bằng hình thực. Door/stairs/kitchen originals lần lượt 3,413,632 / 3,974,360 / 3,503,448 encoded bytes, tự vượt cap; overview 1,795,896 cộng pack cũng vượt. Không xem ảnh là giới hạn thật, không suy visual PASS từ file existence/hash.

## Python tests

**PASS: 216 tests, 16.248s** (12 tests mới). Real FFmpeg fixture kiểm kích thước, pixel crop độc lập và deterministic bytes; cap/padding/inclusive boundary/cumulative occurrences, stale pack/spec/state/capture/original/derivative, unsafe paths/IDs, exact roles/recipes và không sửa state. RED ban đầu là API chưa tồn tại, không phải cap bug reproduction. [Negative controls](negative-controls.json) bỏ cap/hash trong bộ nhớ tạo 4 expected test failures, 0 errors; không sửa source. Giữ receipts cũ của 215 tests và runs lỗi, không thay thành evidence của bản cuối.

## Package check

**PASS: 167 pinned files, 79 local links.** Không import/chạy historical server/capture. [Checks](checks.json).

## Evidence validator

**PASS:** [final validation](validation-final.json), [scenario matrix và receipts](evidence.json). N015 CLI exact-index check cũng PASS. Các checks này chứng minh contract/bytes và fixture pixels, không chứng minh chất lượng R4 hoặc production readiness.

## Context, integrity và bàn giao

Checkpoint 60k đã bị bỏ lỡ: phép đo thành công đầu là **83,328 last-input tokens**, sau discovery quá rộng và hai telemetry probes lỗi cú pháp. Đã áp dụng STOP_LARGE_READS từ đó, chỉ tiếp tục code/checks và output metadata nhỏ; không nhập lịch sử/ảnh hoặc force compact. [Metrics](context-metrics.json) tách last-input proxy khỏi active occupancy/transport NOT_MEASURED. **Không đạt token-policy acceptance**; tests không sửa được vi phạm này.

[Input recheck](input-recheck.json): rev3/B, pilot-only, sequence:n015-threshold, 12 artifacts, tasks/findings rỗng; state SHA `36a9e000e8863236eeadf31228fdffeb5e855c4a6ccaf1aa0f3cb23da1991cf8`. R4 22/22 inputs và 4/4 images fresh; R3 5 stale; R2 2 stale và media thiếu. Source approval PENDING, exact pilot authority/gates nguyên trạng. So baseline: 2,119 tracked/user input files ngoài hai tài liệu được sửa vẫn byte-identical; `final-report.md` giữ untracked và không commit. Không push/merge hoặc .3–.6.

[Next packet](next-packet.json): review hình trong context mới có cap rõ ràng còn chưa thực hiện; .3 canonical layout/design freeze chỉ là bước tương lai, chưa triển khai. Owner/approval/layout/R2 blockers vẫn HOLD.
