# Phase 02.0 — baseline audit (read-only)

Baseline `e33e4c9debf86d5f9364786a4b588db61d67293f`, branch main, working tree sạch. Ngày 02/12/2026 ICT. Execution mode: coordinator-direct. Chưa invoke specialist/reviewer mới; không có native named-role tool trong danh sách runtime. Không nhận các review Phase 01.8/R2 làm review Phase 02.

## Trạng thái thực thi

Yêu cầu tạo branch và ghi docs/phase-02 trong repo đã trả `Rejected("rejected by user")`. Không lặp lại lệnh ghi và không đổi repository sang chỗ khác. Các báo cáo/logs này là phần chuẩn bị trong `/private/tmp/papercraft-phase02-audit`, chưa áp vào repo, chưa commit. Phần triển khai 02.1–02.11 chưa thực thi.

## Baseline đã chạy

| Check | Kết quả |
|---|---|
| Studio unittest | PASS, 57 tests |
| Historical Node reference | PASS, 17 tests; không chạy historical server/render |
| Retail motion/orientation/retiming | PASS, 13 tests |
| FLAGSHIP-014 motion | PASS, 5 tests |
| Voice-cache retail + office | PASS, 4 + 4 tests; không network/TTS |
| Office receipt mutations | PASS, 4 tests |
| Package/provenance | PASS, 167 pinned files, 44 local links |

Tổng 104 tests hiện có pass. Commands, wall times, exit codes và output hashes ở [baseline-test-results.json](baseline-test-results.json). Đây là kiểm chứng baseline, chưa là kiểm chứng implementation mới.

## Media hiện hữu

[Baseline media](baseline-media.json) là hash và ffprobe mới + WAV headers thực đọc: retail 1.422 frames / 47,4s / 17 cues / 2.275.200 samples; office 1.057 frames / 35,2333s / 14 cues / 1.691.200 samples. Hai MP4 khớp technical QA lịch sử. Contact receipts hiện có: retail 259, office 280 samples. Chưa recapture; decoded.wav là output lịch sử đọc lại, không được gọi là fresh audio decode.

## Engineering follow-up

[Negative probes](negative-probes.txt) và [corrected contract probes](contract-probes-v2.txt) xác nhận F12, F13 và F14 ở scope cụ thể trong [findings register](findings-register.json). Các test mới cố ý RED vì baseline chưa từ chối input sai; không đổi RED thành PASS. Source/production-revision binding cũ và G3→G4 scope mismatch controls vẫn từ chối đúng. Không suy rằng mọi finding cũ đều còn lỗi.

Retail full verify chạy trên metadata fixture tạm, đọc actual immutable MP4/segments/voice qua liên kết local; output report chỉ ghi fixture. Không đổi report/media gốc. Lần probe F13 đầu dùng stage C không hợp lệ cho pilot-only; kết quả rejection đó không phải evidence closure. Sửa fixture về stage B rồi chạy lại: scope khác được chấp nhận, xác nhận lỗi.

## Phạm vi audit source

Đã đọc assets, scene, motion, render, finish, verify_delivery, voice preparation, sound, receipt helper và tests của hai pilot. Hai asset builders dùng cùng rig giấy/thứ tự hình học nhưng hardcode identity, quần áo và palette. Hai finish scripts cùng trách nhiệm và thuật toán, khác shot count/scope/title/subtitle count/pose sheet. Rendering harness/capture vẫn upstream. Không chạy module render/finish/sound chỉ để inspect vì có side effects khi import.

Giữ distinction: film-specific choreography không là generic motion; clinical/learning/market/commercial approval chưa được đánh giá. Full audiovisual và human acceptance hiện vẫn chưa verified.
