# Hoàn tất Phase 02 — 03/12/2026

Yêu cầu hiện hành của người dùng: “Xử lý các phần còn lại cho xong phase2 luôn đi”. Phạm vi là phần còn lại của Phase 02; chưa mở Phase 03, không push, không sửa Kids Animation Lab hoặc source/adaptation đã ghim. Làm trên main. Không gọi TTS, mua assets, cài dependency hoặc đổi cấu hình toàn cục.

Baseline mới quan sát: `8385df40e45476739214125a6ab08955484faee2`, sau khi nhánh Kids readiness được fast-forward vào main bởi tiến trình khác. Lượt này không thực hiện checkout/merge đó. Tái sử dụng readiness/profile 5–7 và artwork/storyboard A/C1 hiện có. Các báo cáo Phase 02 runtime-r3/r4 và readiness trước đây là lịch sử; không đổi hash hoặc gán kết quả cũ thành lần chạy mới.

## Thứ tự và giới hạn

1. Hoàn thiện shared finish cho sequence có sound nhưng không thoại/phụ đề; chuyển phép concat endpoint đã tái hiện ở full-film vào shared helper với tests thật. Không sửa adapter/capture/media lịch sử.
2. Kiểm regression hiện hành, profile/intake, package và evidence contract. Các input scopes bị đổi sẽ được ghi stale/history; không ghi lại receipt cũ.
3. Kids forward validation dùng đúng adaptation AV01 1.0.0 đã ghim ở readiness, A1–A10, nonverbal, audience 5–7; giữ art A/C1 là working candidate, không nâng thành human-approved series/canon. Chỉ một sequence phục vụ Phase 02, không tự chạy cả portfolio AV02/AV03.
4. Kiểm test cards, contact/state và microtrials trước full sequence; dùng runtime/Papercraft hiện có, film-local artwork/blocking. Ghi failures, timings và actual media evidence; không ép bỏ actions để đạt duration estimate.
5. Fresh-context independent review qua Codex CLI ephemeral nếu khả dụng; giới hạn thật của static/temporal/audio perception phải giữ rõ. Human acceptance không tự cấp. Final disposition theo tiêu chí Phase 02 và bằng chứng quan sát được.

Nguồn và adaptation giữ nguyên; không tái tạo script. Yêu cầu hiện tại mở lại phần validation Kids trước đây deferred, nhưng không phải source canon approval, art acceptance, child-response evidence hoặc commercial release. Media mới đặt riêng dưới `films/exp-av01/media/`, kiểm dung lượng trước capture; không nhân bản video Narrative lớn.

## Rủi ro và ma trận kiểm kỹ thuật

MEDIUM: thay boundary mux/concat dùng chung có thể làm mất phụ đề Narrative, thêm subtitle giả cho nonverbal, lệch PTS hoặc ghi đè output. Oracle dùng FFmpeg/ffprobe thực, expected frame/sample arithmetic, cue text và exact pre-existing bytes.

| ID | Invariant / failure | Kỹ thuật và oracle | Check |
|---|---|---|---|
| nonverbal | Không cần subtitle giả để xuất sound-only film | Real finish/mux với zero cues, audio tone/stems; đúng video/audio, không subtitle stream | finish-integration |
| narrative | Có cues phải có subtitle đúng; omission không được pass | Real finish có SRT, exact decoded text/timing; reject thiếu SRT trước ghi outputs | finish-integration |
| absence | Timeline zero cues không nhận subtitle ngoài ý muốn | Negative decoded stream check | finish-integration |
| concat | Nhiều frame-duration phân số không tích lũy rounding | 121 B-frame segments ×31 frames; mọi PTS bằng frame/30 | concat |
| invalid | Gaps/unsafe IDs/invalid FPS/existing outputs không được chấp nhận | Invalid cases và preserve bytes | concat, finish-integration |
| compatibility | Existing runtime, source/profile contracts không regress | Repository Python/Node suites, package and intake checks; scope thực được ghi | regression, node, package, intake |

Nguồn lực hiện có: interpreter và FFmpeg/Chrome cục bộ. Không dùng trạng thái COMPLETE để che chưa xem/nghe hoặc chưa có independent execution. Nếu không thể hoàn tất prerequisite thật, hoàn thiện phần độc lập và bàn giao blocker cụ thể.
