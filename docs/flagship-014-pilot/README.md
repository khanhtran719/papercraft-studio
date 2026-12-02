# FLAGSHIP-014 — cinematic pilot n014-mentor

## 1. Executive summary

Đã dựng một sequence tiêu biểu từ **Người viết phần tiếp theo**: Minh định sửa lỗi giúp An, An giữ laptop để xin được chỉ cách tìm, hai người cùng lần theo dữ liệu. Việc chưa đóng ở cuối sequence. Source excerpt giữ nguyên 152 đơn vị cách trắng / 14 cues, thời lượng theo PCM đo được **35,2333 giây**, 8 shots, 1080p/30 FPS.

[Xem MP4 cục bộ](../../films/nguoi-viet-phan-tiep-theo/pilot/media/pilot.mp4). Media trong repository theo yêu cầu người dùng, Git-ignored. Không upload, push, cài dependency, sửa source phim cũ hoặc mở runtime mới. Đây là experimental pilot được user cho phép, không full-film canonical approval; upstream G5 vẫn PENDING.

## 2. Engineering và regression

4 voice tests, 5 motion tests, 4 receipt/mutation tests, 57 studio tests và package checks pass. Render/finish/delivery kiểm đúng source hiện hành; shared evidence validator pass. [Chi tiết kỹ thuật](technical-verification.md), [record và receipts](evidence.json).

New pilot có browser receipt bind current input manifest và exact expected sample-frame set, tránh gap từng ghi ở retail r5. Không sửa retail pilot để claim fix hồi tố. 280 rendered contact samples; raster reverse seek deterministic; không gọi đây là full collision/performance verification.

## 3. Actual agent execution

Producer/coordinator trực tiếp thực hiện intake, shot design, assets, narration/sound, animation và pipeline. Đây là logical remits, không phải claim bảy agents đã chạy. Reviewer độc lập được chạy qua fresh ephemeral Codex CLI, sandbox read-only, task `n014-current-delivery-review`, remit `papercraft_reviewer`. Không có native named-role dispatch. [Raw task](review-task.txt), [input hashes](reviewer-inputs.json); [R1 raw report](independent-review-r1.md) và [execution receipt](execution-receipt-r1.json) giữ kết quả thật. Một lần kết nối lỗi R1 đã lưu riêng. [Recheck R2](independent-review.md) đã hoàn tất trong fresh context `01a234e5-3dfd-7b91-a9d7-3c7f0d67045e`; [receipt R2](execution-receipt.json) bind prompt, 99 input files, raw logs và output với đúng media hash. Lần R2 đầu lỗi `license_expired` không có verdict, giữ ở [failed-attempt receipt](recheck-attempt-1.json); retry đã kết thúc exit 0. Không override model hoặc suy model từ tên cấu hình.

## 4. Pilot production

Một office, hai character instances, một laptop owner An xuyên cuts. Reuse kỹ thuật front/rear layered rig, PaperKit material/sound, pinned harness/capture, voice cache và edit/mix patterns. Office/wardrobe/screen states/blocking viết riêng; không sao chép set retail/xưởng may.

Vòng sửa preview đầu: insert s03/s04 tránh đầu che tay/laptop, s07 tập trung Minh; smile mở đầu đổi sau hành động giữ máy. [Revision log](revision-log.md). [Storyboard](../../films/nguoi-viet-phan-tiep-theo/pilot/storyboard.md), [camera](../../films/nguoi-viet-phan-tiep-theo/pilot/camera-timeline.json), [measured narration](../../films/nguoi-viet-phan-tiep-theo/pilot/timeline.json), [subtitles](../../films/nguoi-viet-phan-tiep-theo/pilot/subtitle.srt).

## 5. Technical QA

1.057 frames, H.264/AAC, full decode pass; PTS max error dưới 0,000001 giây. AAC decode/master cùng 1.691.200 samples/channel; correlation 0,9999771. Audio đo **−18,01 LUFS / −4,88 dBTP**. Source/voice/subtitle order và hashes đều kiểm tra. Không đổi tốc độ voice ở bước mix; profile tạo voice dùng reference đã được chọn từ trước.

## 6. Creative QA

[Self-review](self-review.md) ghi rõ chỉ xem encoded still/pose/cut samples: identity, paper art, contact staging và camera composition. Chưa có continuous audiovisual perception; không chấm actual narration/full-speed acting/pacing/emotional impact. Recheck độc lập R2 đóng N014-R01 trong phạm vi ảnh mẫu; N014-R02 chỉ PARTIALLY RESOLVED vì còn cần playback 1×. Không phát hiện regression identity/prop ownership ở các cut samples. [Findings và disposition](findings-resolution.md) giữ N014-NV01 OPEN, **G2 HOLD và G4 PENDING**. Phản hồi người dùng vẫn là bằng chứng riêng, không được thay bằng self-review hoặc metadata.

[Test card](../../films/nguoi-viet-phan-tiep-theo/pilot/previews/visual-test.jpg) · [Characters](../../films/nguoi-viet-phan-tiep-theo/pilot/previews/character-sheet.jpg) · [Environment](../../films/nguoi-viet-phan-tiep-theo/pilot/previews/environment.jpg) · [Contact sheet](../../films/nguoi-viet-phan-tiep-theo/pilot/contact-sheet.jpg) · [Interaction poses](../../films/nguoi-viet-phan-tiep-theo/pilot/interaction-poses.jpg) · [Cut boundaries](../../films/nguoi-viet-phan-tiep-theo/pilot/cut-boundaries.jpg).

## 7. Production metrics

R2: render 54.758 giây; mix/encode/extract/QA 49.883 giây; delivery check 5.391 giây. Voice synthesis 5,746 giây, sound synthesis 1,293 giây. Hai vòng creative revision, hai production render. [Efficiency report](production-efficiency.md), [raw metrics](production-metrics.json). Pre-production/assets/animation authoring và orchestration-only overhead chưa đo riêng, không ước lượng thành telemetry.

## 8. Outstanding limitations

R2 đã sửa camera thấy màn hình và đường tay rút sau review; tay/khuỷu vẫn có thể góc cạnh, cần đánh giá nhịp diễn và rõ nghĩa bằng playback. Một giọng TTS thử nghiệm, chưa có claim license thương mại. System font macOS chưa freeze portable. Stills/numeric contacts không chứng minh phim hấp dẫn hoặc toàn bộ mesh không xuyên nhau. Human acceptance của bản này PENDING; lời khen retail r5 không áp sang FLAGSHIP-014.

## 9. Workflow / Phase 02 readiness

So với retail r5, pilot này thử được tình huống hai người làm việc chung, giữ quyền điều khiển đạo cụ và ngượng ngùng khi hướng dẫn; không chỉ đổi background. Technical reuse có kết quả, chất lượng nghe/xem vẫn cần người dùng đánh giá. **Chưa chốt workflow, chưa tự bắt đầu Phase 02.** [Recommendations](phase-02-recommendations.md).

## 10. Commits và đường dẫn

- `138fc57`: source/intake, shared assets, narration measured, storyboard và preview.
- `97a85b3`: render artifacts, encoded keyframes/sheets, current receipts và technical QA.
- `9191f41`: revision R2 sau independent review, camera thấy UI và đường rút tay rõ hơn.
- Closeout/review commit ghi ở Git history; không nhúng hash của chính commit vào nội dung commit.
- Media: `films/nguoi-viet-phan-tiep-theo/pilot/media/pilot.mp4` (local, Git-ignored), SHA-256 `cb95b23a6e8f77934cffa15350c33b05214f5602b519fd64f6cfeee59ef1c9dc`.
- [Delivery manifest](delivery-manifest.json) bind media/QA/source/commits. [Film source và cách chạy](../../films/nguoi-viet-phan-tiep-theo/README.md).
