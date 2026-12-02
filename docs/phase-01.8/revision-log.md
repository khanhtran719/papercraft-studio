# Revision và recovery log

Hai vòng creative sửa có phạm vi, ghi theo nhóm thay đổi đã thực hiện trong phiên dựng; không có stopwatch cho từng vòng. Không bịa execution receipts của một agent khác.

| Lần | Vấn đề | Thay đổi | Evidence / kết quả |
|---|---|---|---|
| Creative R1 | Texture gắt và tay nghỉ gãy góc | Giảm normal/tone của card; điều chỉnh bend tay hai đoạn | Final visual-test/character-sheet; texture vẫn còn khá mạnh, xem C03. Không giữ immutable ảnh trước/sau đầy đủ nên không định lượng cải thiện. |
| Creative R2 | An bị cột cửa che; elbow khi phone gần đầu thiếu hợp lý | Dời endpoint An tới [-4.2,0,4.5]; sửa bend plane tay khi nâng; Huyền chỉ bằng tay trái | Encoded f1937 xem lại: phone và khuỷu tay đọc được, An trước cửa; chưa review chuyển động real-time. |
| Capture T1 | Pixel reverse-seek fail trước khi encode segments | Gọi `ctx.setFocus(...c.target)` cùng camera step để focus không dùng target frame trước | Job 22012 kết thúc fail trước segments; job 25471 chạy lại và hoàn tất năm segments. `browser-checks.json` ghi pixel repeat PASS. Hash ảnh fail ban đầu không được lưu; không bịa. |
| Metadata D1 | registry bag anchor z=0.8 là giá trị cũ, evaluator/render dùng 0.35 | Sửa registry thành [1,2.62,0.35], khai paper-layer offset +0.06 | `verify_delivery.py` đối chiếu với rendered anchor f0 và các contact samples; không đổi picture/input capture. |
| QA helper T2 | Python hệ thống không có `hashlib.file_digest` | Hash theo block bằng stdlib tương thích phiên bản hiện có | Helper chạy thành công; đây là lỗi portability của script kiểm tra, không lỗi video. |

## Follow-up R3 theo yêu cầu tiếp tục

User yêu cầu hoàn thành các phần còn lại; [authorization](revision-followup/authorization.json) ghi phạm vi bổ sung sau hai vòng gốc. Đây là một revision tập trung, không mở rộng engine hoặc Phase 02.

- C01: tách phố tối xanh và cửa hàng sáng ấm; bổ sung practical lamps, giảm độ gắt chất liệu.
- C02: thay silhouette miệng, nghiêng đầu, đưa tay về ngực và đổi gaze khi băn khoăn. Source/audio/action transfer giữ nguyên.
- C03: dời nhân viên khỏi silhouette An, giảm texture/grid. Không tuyên bố mọi background tangent đã hết.
- Preview sáu mốc + boards trước capture; render lại toàn bộ năm shots do input thay đổi. R2 MP4/master bảo toàn tại media/revisions/r2/.
- Bổ sung pre-mix input freeze và stale-hash negative check; toàn bộ QA chạy lại cho r3, không dùng PASS r2.
- F03-R1/F01-R1 tái hiện trước sửa; independent engineering recheck đóng cả hai. Raw reviews được giữ nguyên.

Kết quả creative cuối và phần chưa kiểm chứng xem creative-review.md. Chưa có full-speed audiovisual review/human acceptance; không tự coi follow-up request là acceptance. Không mở revision mỹ thuật thứ tư hoặc Phase 02.

## R4 và R5 theo phản hồi mới

R4 (7bd1808): sửa root yaw, mặt sau và cạnh giấy, reach sau transfer, camera phản ứng; preview silent 15s. Người dùng tạm chốt hình. R5: người dùng bỏ hướng FPT và chọn âm thanh theo Chỗ trống trên chuyền; tạo 17 câu Google Vietnamese trial, measured 47,4s, retime chung actors/camera/SFX và render đủ 5 shots. Source canonical giữ nguyên; không lấy feedback hình làm human acceptance toàn phim.

Cache identity được sửa; prepare không tự dùng lại Linh cũ. R5 có 13 Node / 4 voice-cache / 57 studio checks, current manifests/QA, reviewer context và findings riêng. Log drafting/invocation failures trong revision-r5/implementation-notes.md; không coi lỗi soạn test là bug reproduction. Full audiovisual review còn giới hạn runtime được công khai.


## R5 closeout

Independent reviewer exit 0, PASS_WITH_NOTES trong code/receipts/still scope; R5-01 MINOR disclosed, không rerender hoặc sửa source sau review. Updated current handoff/manifests/reports supersede r3/r4/FPT blocker. Full-AV C05 và human acceptance vẫn pending. Production commit 3db2dde; docs commit xem commit-log.md.
