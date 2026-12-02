# Phase 01.8 — Production pilot & independent verification

Chốt hồ sơ **02/12/2026, giờ Việt Nam**. Baseline `96fd716549a73a6997bf3a227e3d9be0c879cd59`. Delivery hiện hành **phase-01.8-r5**, sequence `r-open` của FLAGSHIP-010.

## 1. Executive summary

Đã bàn giao [pilot.mp4](../../films/validation-retail/pilot/media/pilot.mp4): **47,4 giây, 1.422 frames, 1920×1080, 30 FPS**, đủ năm shots, narration/nhạc/ambience/SFX/phụ đề. Giữ đồ họa r4 người dùng tạm chốt; thay giọng Linh bằng nguồn giọng và cách xử lý âm thanh của **Chỗ trống trên chuyền** theo yêu cầu mới. Source/assets/docs/media nằm trong repo; media lớn không commit.

**Sản xuất và bàn giao kỹ thuật đã hoàn tất; nghiệm thu đầy đủ Phase 01.8 còn chờ nghe/xem trọn bản r5 và human acceptance.** Disposition `DELIVERED_PENDING_FULL_AV_REVIEW_AND_HUMAN_ACCEPTANCE`. Mechanical checks PASS; independent review **PASS_WITH_NOTES** trong source/code/receipts và mẫu hình. G2 HOLD, G3 NOT_PROMOTED (raw technical checks PASS), G4 PENDING. Không tự mở Phase 02.

## 2. Engineering findings và regression results

[Findings](findings.md): F01–F03 CONFIRMED bằng negative reproductions, đã sửa binding scope/revision/delivery, thứ tự cues, source enum/provenance/fail-closed và phân biệt pilot/full-film. Independent review lịch sử phát hiện thêm F03-R1/F01-R1; [recheck](revision-followup/independent-engineering-recheck.md) xác nhận sửa. F04 là production design gap đã cụ thể hóa cho pilot. F05 là telemetry gap; process wall time đã đo, overhead điều phối riêng chưa đo.

R5: **57 studio Python, 13 Node và 4 voice-cache tests PASS**; package check 167 pinned files/44 links. [Receipts](revision-r5/evidence.json) và input hashes được executable-validate. Reviewer chạy riêng 13 Node tests và kiểm lại encoded delivery. R5-01 MINOR: browser contact receipt chưa tự bind input manifest; đối chiếu độc lập 259 samples với evaluator hiện tại khớp, không thấy stale data. Ghi hạn chế trong [reconciliation](creative-review.md), không tự đóng lỗi tái sử dụng receipt cho tương lai.

## 3. Actual agent execution results

Production **coordinator-direct**, không native named custom-role dispatch. Có **một fresh Codex CLI reviewer thực cho r5**, ngoài ba contexts lịch sử: [execution evidence](agent-execution-evidence.json), [receipt r5](revision-r5/execution-receipt.json). Context `01a234a0-8ed3-7220-b26a-5508af2043e6`, exit 0, 248,06 giây end-to-end. Một initialization failure 0,22s được lưu riêng. Không giả bảy agents đã chạy hay model identity không được expose.

## 4. Pilot production report

Giữ nguyên u004–u007 và 17 câu. Source approval tại intake **PENDING**; quyền người dùng cấp là experimental pilot, không canonical whole-film production. [Authorization](../../films/validation-retail/pilot/authorization.json).

Papercraft 0.7.0, PaperKit, Three r187 và harness/capture ghim giữ nguyên. Registry chung An/khách/Huyền/nhân viên, shop/quầy/kệ/cửa/outside/túi/nước giặt/điện thoại. Không sao chép bối cảnh xưởng may hoặc xây engine mới. R4 sửa hướng người/mặt sau/camera; r5 giữ hash assets/scene và retime bằng một action clock xuyên cuts. Lấy túi f514 → cut f544 → trao f644 → settle f675. [Storyboard](../../films/validation-retail/pilot/storyboard.md), [camera](../../films/validation-retail/pilot/camera-timeline.json), [pose sequence](../../films/validation-retail/pilot/pose-sequence.json).

Giọng dùng Google Vietnamese trial TTS như source phim tham chiếu: tempo .96 rồi 1.75/1.67/1.60 theo loại câu, pause .40/.64/.55s. Đây là profile người dùng chọn, không speed-up để ép duration. Tạo 17 câu, đo PCM rồi khóa [timeline](../../films/validation-retail/pilot/timeline.json). Giữ nhạc piano/ambience/foley phù hợp cửa hàng; không chép âm máy may. [Provenance](../../films/validation-retail/pilot/voice-provenance.json), [first-run receipt](revision-r5/voice-generation-first-run.json), [subtitle](../../films/validation-retail/pilot/subtitle.srt).

## 5. Technical QA

[Report](technical-verification.md), [raw QA](../../films/validation-retail/pilot/technical-qa.json), [delivery checks](../../films/validation-retail/pilot/delivery-check.json): năm segments/current manifests, full decode, 1.422 PTS, đủ 17 subtitles và đúng thứ tự nguồn. PCM/AAC cùng 2.275.200 samples; correlation 0,9999873483; −18,01 LUFS / −5,49 dBTP. Deterministic reverse seek PASS, zero browser errors. 253 owning-hand samples trong 259 samples, sai số khoảng cách layer .06 tối đa 2,44×10⁻¹⁵ world units. Không phải full collision proof; R5-01 được công khai.

## 6. Creative QA

[Raw independent review](revision-r5/independent-review.md) giữ nguyên; [reconciliation](creative-review.md) tách scope đã xem và chưa xem. Reviewer xem contact/pose/cut sheets, phóng lớn sáu keyframes, đối chiếu tám encoded frames byte-exact. Hình cho thấy mặt sau khách đúng, ô kệ trống và nét băn khoăn cuối của An.

Raw reviewer chấm 4/5 trên **65% trọng số ở scope source/stills**; 35% chưa chấm. Gate reconciliation bảo thủ chỉ dùng **Art Direction 4/5, 10% weight actual stills**, không coi source/still subscores là đầy đủ các category chuyển động. **Không chấm actual character performance, narration, pacing, emotional impact hoặc overall film score.** C05 full-speed audiovisual verification vẫn mở; human feedback r4 không phải acceptance r5.

## 7. Production metrics

[Efficiency](production-efficiency.md), [raw metrics](production-metrics.json): voice generation **6,974s**; sound **2,432s**; render/browser checks **70,868s**; edit/mix/encode/QA/extract **70,976s**; delivery verifier **8,361s**; independent reviewer **248,06s**. Một revision r5 theo yêu cầu mới; không mở thêm vòng mỹ thuật.

Tái dùng bốn nhân vật trên một rig, một environment và ba hero props của r4; code mới chủ yếu voice cache và retiming tests/adapter. Active preproduction/assets/animation và orchestration-only overhead **NOT_MEASURED**. Không suy thời gian lao động từ mtime/handoff; resource high-water không phải tổng RAM đồng thời.

## 8. Outstanding limitations

**Chưa có cảm nhận nghe/xem liên tục toàn pilot ở tốc độ 1× hoặc human acceptance đúng r5.** [Review request](review-request.md) chỉ rõ file/hash và các khoảng thời gian cần kiểm. Đây là phần còn lại của nghiệm thu, không bị ghi thành PASS bởi metadata hoặc AI consensus.

R5-01 MINOR chưa sửa generic receipt binding; current anchors đã được đối chiếu độc lập. Voice trial không có cam kết ổn định giữa các lần gọi; cache/hash giữ output hiện tại. GPU/browser/font chưa portable-frozen. Canonical toàn phim chưa approved. Không gọi lại FPT, trả phí, upload hoặc push.

## 9. Phase 02 readiness recommendation

[Recommendations](phase-02-recommendations.md): chưa đủ bằng chứng khẳng định workflow điện ảnh được kiểm chứng toàn diện. Ứng viên hữu ích: cache voice có identity, cue/frame/action-clock mapping, front/rear rig/contact diagnostics và current-input capture/post receipts. Chưa promote library hoặc mở shared runtime. Cần full audiovisual review trước quyết định phase tiếp.

## 10. Commit hashes và media

Production commit: `3db2dde79ca5f6017a4feddda56fe3b9b90960e3`; [commit log](commit-log.md) và [delivery manifest](delivery-manifest.json). Commit đóng gói tài liệu tra bằng `git log -1 -- docs/phase-01.8/README.md` để tránh tự tham chiếu hash.

Media: `/Users/trankhanh/MyFolder/Tools/papercraft-studio/films/validation-retail/pilot/media/pilot.mp4`, **63.947.355 bytes**, SHA-256 `c39683e870306bbaa6326838c7356b8b6ad3ab0c5d44d06ccd916e780a6d8070`.

[Source/tái dựng](../../films/validation-retail/pilot/README.md), [visual test card](../../films/validation-retail/pilot/previews/visual-test.jpg), [character sheet](../../films/validation-retail/pilot/previews/character-sheet.jpg), [environment preview](../../films/validation-retail/pilot/previews/environment.jpg), [contact sheet](../../films/validation-retail/pilot/contact-sheet.jpg), [handoff poses](../../films/validation-retail/pilot/handoff-poses.jpg), [cut boundaries](../../films/validation-retail/pilot/cut-boundaries.jpg), [keyframes](../../films/validation-retail/pilot/keyframes/).

R2/r3 và raw reviews cũ giữ làm lịch sử; [history index](history-r3/INDEX.md). `delivery-evidence.json`, `production-events.jsonl` và `closeout-*.txt` ở root báo cáo là evidence r3 lịch sử; **current code/render receipts nằm trong `revision-r5/evidence.json`**. Không commit MP4/WAV/MP3/AIFF/H264/cache. Không push/merge hoặc bắt đầu Phase 02.
