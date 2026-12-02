> **Cập nhật sau phản hồi người dùng:** r3 bị từ chối vì giọng đọc và hướng quay nhân vật. Source đang sửa r4; MP4 và các checks r3 bên dưới là lịch sử, không xác minh source mới. Xem [tiến độ r4](revision-r4/report.md) và [phản hồi](revision-r4/user-feedback.json).

# Phase 01.8 — Production pilot & independent verification

Chốt báo cáo **02/12/2026, giờ Việt Nam**; các jobs/reviews đo thực ngày 01/12/2026. Baseline `96fd716549a73a6997bf3a227e3d9be0c879cd59`. Current delivery **phase-01.8-r3**.

## 1. Executive summary

Đã hoàn tất focused revision r3 và xuất [pilot.mp4](../../films/validation-retail/pilot/media/pilot.mp4): năm shots liên tục `r-open`, **78,53 giây, 1920×1080, 30 FPS**, narration/nhạc/ambience/SFX/subtitle. Source, assets, docs và media đều trong repo; media lớn Git-ignored. Bản r2 được giữ riêng.

**Disposition: DELIVERED_PENDING_FULL_AV_REVIEW_AND_HUMAN_ACCEPTANCE.** Mechanical QA PASS; independent engineering PASS; independent still/pose review PASS_WITH_NOTES. Phần triển khai/bàn giao đã xong; **Phase 01.8 chưa được nghiệm thu đầy đủ** vì chưa có xem/nghe toàn phim ở tốc độ thật và human acceptance. G2 HOLD, G3 NOT_PROMOTED (raw checks PASS), G4 PENDING. Không bắt đầu Phase 02.

## 2. Engineering findings và regression results

[Findings F01–F05 và follow-up](findings.md). F01–F03 đã tái hiện và sửa ở lượt trước. Independent review phát hiện thêm **F03-R1** (backdate Stage A để bypass authority) và **F01-R1** (G4 full-film dựa vào G3 pilot). Hai negative reproductions fail trước sửa, **57 Python tests PASS** sau sửa. [Raw review](revision-followup/independent-engineering.md), [raw recheck PASS](revision-followup/independent-engineering-recheck.md).

**5 pilot Node tests PASS**, package 167 pinned files/44 links PASS. 17 historical Node tests là evidence r2 cho code lịch sử không đổi, không ghi thành lần chạy mới. [Engineering receipts](engineering-evidence.json) đã executable-validate. Reviewer riêng chạy 11 test bodies + 428 probes trong RAM; coordinator suite dùng filesystem thật. Validator là contract cục bộ, không xác thực OS identity.

## 3. Actual agent execution results

[Actual execution](agent-execution.md), [receipts/input-output hashes](agent-execution-evidence.json). Production coordinator-direct; **không native named custom-role dispatch**. Có ba generic fresh Codex CLI read-only reviewer contexts thực: initial engineering, engineering recheck, encoded stills. Một initialization failure được lưu riêng. Không giả bảy agents đã chạy hoặc model identity không được runtime expose.

## 4. Pilot production report

FLAGSHIP-010 u004–u007 giữ nguyên, source approval **PENDING** tại intake; authority chỉ cho experimental pilot theo user mission, không canonical whole-film approval. [Authorization](../../films/validation-retail/pilot/authorization.json). An/khách/Huyền/nhân viên, shop/quầy/kệ/cửa/outside/túi/nước giặt/phone được author riêng trên Papercraft 0.7.0, PaperKit, Three r187 và harness/capture ghim; không copy xưởng may, AI video hoặc engine mới.

R3 sửa warm shop/cool evening, questioning mouth/head/free-hand reaction, vị trí nhân viên nền và độ gắt paper texture. Một registry/action clock xuyên năm shots. Lấy túi f849 → cut f901 → chuyển owner f1071 → settle f1122. [Storyboard](../../films/validation-retail/pilot/storyboard.md), [camera](../../films/validation-retail/pilot/camera-timeline.json), [poses](../../films/validation-retail/pilot/pose-sequence.json).

17 câu giọng macOS Linh local rate 185; [timeline](../../films/validation-retail/pilot/timeline.json) khóa theo measured sample counts, không ép 63s/time-stretch. Music/ambience/foley synth đã có được tái dùng, không paid service. [Subtitle](../../films/validation-retail/pilot/subtitle.srt), [sound cues](../../films/validation-retail/pilot/sound-cues.json).

## 5. Technical QA

[Report](technical-verification.md), [raw QA](../../films/validation-retail/pilot/technical-qa.json), [delivery verification](../../films/validation-retail/pilot/delivery-check.json). Full decode, mọi PTS, đủ 2.356 frames, receipts/hashes, 17 subtitle cues/source fidelity, deterministic reverse-seek và 11 rendered contact samples PASS. PCM/AAC correlation 0,9999594; master/decoded cùng 3.769.600 samples; −18,01 LUFS / −5,10 dBTP. R3 post-input manifest **frozen trước mix**, stale-stem mutation bị reject. [Delivery evidence](delivery-evidence.json) executable-validated.

## 6. Creative QA

[Creative reconciliation](creative-review.md), [independent raw review](revision-followup/independent-art-review.md), [verdict](review-verdict.json). C01 mood và C02 permanent-smile endpoint đã xử lý trong still scope; C03 overlap An được sửa, residual background arm tangency giữ disclosed. Reviewer có hai notes MINOR: gaze pride và tay Huyền/nhân viên chồng.

Chỉ canonical Art Direction **4/5 trên stills, 10/100 weight được đánh giá**, không overall film score. Raw review có thêm static composition/pose subscores nhưng không coi actual animation/emotional impact đã đạt. Narration, pacing và full continuity chưa nghe/xem. C04/C05 còn mở; C05 là verification blocker.

## 7. Production metrics

[Efficiency](production-efficiency.md), [raw metrics](production-metrics.json). R3 preview 19,587s; capture **100.043s**; edit/mix/encode/QA/extract **107.728s**. CLI recheck 307,36s; still review 249,20s. Active preproduction/assets/animation và orchestration-only overhead NOT_MEASURED; không suy active time từ handoff/mtime.

Hai revisions gốc + một focused follow-up theo yêu cầu mới nhất. Reuse bốn upstream code families; không có historical garment scene assets được reuse. Code/artifact/resource inventories có định nghĩa trong raw report, không giả productivity metric.

## 8. Outstanding limitations

**Thiếu full-speed audiovisual review và human acceptance**; xem [review request đúng delivery](review-request.md). Runtime cảm nhận được ảnh tĩnh, không liên tục video/audio. Independent CLI reviewer cũng công khai cùng giới hạn. Hai notes MINOR giữ disclosed, không mở vòng mỹ thuật vô hạn. [Revision log](revision-log.md).

System font/GPU/browser không portable-frozen; voice cache theo filename phải invalid khi đổi input. Contact samples không phải full collision proof. [R2 history](history-r2/INDEX.md) chỉ historical snapshot, không thay r3 evidence.

## 9. Phase 02 readiness recommendation

[Recommendations](phase-02-recommendations.md): **chưa đủ bằng chứng để tuyên bố cinematic workflow được chứng minh đầy đủ hoặc mở sản xuất hàng loạt**. Có ứng viên nhỏ: cue/source/frame contracts, absolute world evaluator, contact diagnostics, capture/post receipts và audio cache identity. Chưa promote assets/library, chưa xây runtime mới. Hoàn thành audiovisual review đúng hash trước quyết định tiếp.

## 10. Commit hashes và media

[Commit log](commit-log.md), [delivery manifest](delivery-manifest.json), [hướng dẫn tái dựng](../../films/validation-retail/pilot/README.md). Engineering fix: `9715b13e764a0744c82f19bf7ebad3496b27d391`.

Media: `/Users/trankhanh/MyFolder/Tools/papercraft-studio/films/validation-retail/pilot/media/pilot.mp4` — **125,400,713 bytes**. SHA-256 `a6faaebb663ff305efb9840c6e8f78b7bb9f615c51a186c2403e855571e66f47`.

[Visual test](../../films/validation-retail/pilot/previews/visual-test.jpg), [character sheet](../../films/validation-retail/pilot/previews/character-sheet.jpg), [environment](../../films/validation-retail/pilot/previews/environment.jpg), [contact sheet](../../films/validation-retail/pilot/contact-sheet.jpg), [handoff poses](../../films/validation-retail/pilot/handoff-poses.jpg), [cut boundaries](../../films/validation-retail/pilot/cut-boundaries.jpg), [keyframes](../../films/validation-retail/pilot/keyframes/). Không commit MP4/WAV/AIFF/H264/cache, không upload lên storage, không push/merge.
