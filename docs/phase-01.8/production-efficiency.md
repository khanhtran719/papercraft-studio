# Production efficiency — r5

Đây là lượt hoàn thiện theo yêu cầu dùng âm thanh bản xưởng may. [Raw metrics](revision-r5/production-metrics.json) giữ số đo thực và trường chưa đo.

| Job | Giây đo thực |
|---|---:|
| voice_first_generation | 6.974 |
| sound_synthesis | 2.432 |
| render_and_browser_checks | 70.868 |
| edit_mix_encode_qa_extract | 70.976 |
| delivery_verifier | 8.361 |

Render gồm setup, rendered-contact checks, art boards và 5 segments; hậu kỳ gồm mix/encode/decode/trích ảnh. Không gọi các số này là active authoring time. Thời gian thiết kế/assets/animation chủ động và overhead điều phối riêng NOT_MEASURED; không lấy mtime hoặc thời gian chat bù vào.

Tái sử dụng 4 nhân vật trên 1 rig, 1 cửa hàng, 3 hero props của r4; không copy nhân vật/xưởng may. Mượn provider và cách pause/tempo từ source xưởng may; giữ nhạc/ambience của cửa hàng. Code mới có voice_reference.py, tests cache và retiming; thay entrypoint prepare và các adapter cục bộ. Không viết engine mới.

Một lượt revision r5; numeric continuity checks không thấy vi phạm. Tổng lỗi continuity khi xem toàn phim chưa biết. Artifact sản xuất: 17 cue WAV, 4 stems, 5 segments, 1 MP4; 28 keyframes, 3 sheets, 3 art boards. Reports và receipts phục vụ audit, không phải toàn bộ đều cần để render. Reviewer đã kết thúc exit 0: 248,06s wall / 75,42s user CPU / 7,36s sys; max RSS 381.616.128 bytes. Initialization failure riêng 0,22s. Đây không phải overhead điều phối riêng. Raw runtime usage: 865.182 input / 19.752 output tokens; không suy unique context size hoặc chi phí. Xem execution-receipt.json trong revision-r5.
