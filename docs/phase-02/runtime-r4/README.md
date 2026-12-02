# Runtime-r4 — kiểm chứng sản xuất sau F13/F14

**Hai Narrative pilots: technical verification PASS trên input hiện hành. Toàn Phase 02 vẫn PARTIAL.** Code snapshot `510092df448cea6fb49737bae142e225aa1932ab`; không sửa runtime, source, choreography hay voice trong lượt này. Không Phase 03; Kids production vẫn hoãn.

| Pilot | Frames | Duration @30 FPS | Prepare + capture + post |
|---|---:|---:|---:|
| Cửa hàng — FLAGSHIP-010 | 1422 | 47.400 s | 98.23 s |
| Văn phòng — FLAGSHIP-014 | 1057 | 35.233 s | 67.11 s |

Cả hai MP4 1920×1080, H.264/AAC/subtitle. Capture mới đủ 13 segments, không reuse segment cache. Toàn bộ **2.479 decoded frames** khớp từng pixel với historical pilots; MP4 còn trùng byte với runtime-r3. Source/timeline/voice/mix/master PCM giữ nguyên. Current capture/post manifests chứa studio.py sau F13/F14, gắn revision runtime-r4; không sửa manifest r3 để làm mới bằng chứng.

Full decode, PTS, audio content hai kênh, sample endpoints, subtitles, browser seek/contact checks và segment receipts đều đạt. Xem [kết quả media](migration-verification.json), [delivery manifest](delivery-manifest.json), [execution receipts/logs](execution.json), [số đo](production-metrics.json). Kiểm tra hai phim mất 61.07 s bằng lệnh verify hiện có. RSS được đo qua /usr/bin/time, GPU không đo.

[Creative self-review](creative-self-review.md) ghi đúng 59 ảnh samples và hai ảnh full-size đã xem. Không nghe/xem toàn bộ ở tốc độ thực và không có reviewer độc lập. [Handoff cho reviewer](review-handoff.md) có media, phạm vi và yêu cầu trả kết quả theo đúng hash. Không tự ghi acceptance.

[Test F13/F14](../contract-hardening/README.md) vẫn đúng current inputs: [freshness check](contract-evidence-freshness.json). Không chạy lại 114 tests trong lượt render này và không lấy chúng làm bằng chứng nghe/xem.

Media lớn và toàn keyframes ở films/<slug>/runtime-pilot/media/runtime-r4/, Git-ignored. Không upload; báo cáo/log/manifest nhỏ được commit. Commit bàn giao tra bằng `git log -1 --format=%H -- docs/phase-02/runtime-r4/README.md`; không nhúng hash tự tham chiếu.
