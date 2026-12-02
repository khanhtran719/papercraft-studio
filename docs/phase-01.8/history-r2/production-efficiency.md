# Production efficiency — measurements and limits

Chỉ số raw: [production-metrics.json](production-metrics.json). Không có đủ instrumentation để đo active pre-production, asset preparation hoặc animation authoring; cả ba là **NOT_MEASURED**. Khoảng giữa các timestamp, approvals, handoff và user pause không được đổi thành giờ công.

| Job có đo bằng monotonic clock | Wall time |
|---|---:|
| Tạo 17 cue voice Linh local | 16,255 s |
| Synth music/ambience/SFX | 2.667 s |
| Capture năm segments, gồm browser checks/art boards | 105.561 s |
| Concat/mix/mux/decode/audio QA/extract sheets | 113.534 s |
| Kiểm lại delivery/subtitle/contact có receipt | 17.248 s |

Không cộng những số này thành tổng production effort hoặc cam kết tốc độ dựng toàn phim. Render dùng ~334.073 CPU-seconds ở child processes; wall-time khác CPU-time. ru_maxrss self 253,149,184 bytes, children 815,251,456 bytes là high-water marks, **không phải tổng RAM đồng thời**. Không đo GPU memory/energy/cost.

## Artifacts và reuse thực tế

8 file code production cục bộ (liệt kê raw JSON) cùng source/cinematic/timeline/subtitle là inputs điều khiển việc dựng. 17 cue WAV được dùng ghép voice; 4 stems vào mix; 5 segments vào final. Capture manifest khai 17 hashed input dependencies. Đây là số phụ thuộc được khóa, không nói mọi module upstream đều được gọi.

Bộ review cần 3 art boards, 3 sheets và 24 encoded keyframes. Reports/receipts là bằng chứng bàn giao, không được tính thành nội dung điện ảnh. Không dùng số lượng artifacts như proxy chất lượng. Inventory code author mới gồm 11 files/581 physical lines (kể cả test, verifier và demo wrapper); số dòng code không đo productivity và nhiều câu lệnh chung một dòng.

Reuse thực tế: Papercraft harness, PaperKit/material/post primitives, Three.js r187 và upstream capture; music/sound synth từ kit. **0** nhân vật/bối cảnh xưởng may được copy. Một rig dùng cho 4 nhân vật, 1 environment, 3 hero props; quầy/kệ/cửa/outside là bộ phận cùng environment. Chưa promote library hoặc sửa shared production runtime.

## Revisions, defects và orchestration

2 vòng creative revision; 1 capture retry sau raster focus fail đã xác định outcome. [Revision log](revision-log.md). Numeric continuity hiện phát hiện 0 vi phạm trong phạm vi kiểm; đó không phải khẳng định không có lỗi continuity nghệ thuật. 5 creative/evidence findings còn mở, trong đó 3 blocking. Metadata anchor cũ được sửa trước closeout, không đổi hình.

Không có dispatch: agent execution time và orchestration overhead **NOT_AVAILABLE**, không ghi 0 giây. Không có số đo lịch sử để so V1/V2. Đã có dấu hiệu capture không phải công đoạn duy nhất: final output 78,53s capture trong ~106s, nhưng art/acting vẫn cần review và authoring thủ công chưa đo. Không kết luận bottleneck định lượng khi thiếu stopwatch.

Media local gồm final và working caches: 894,384,186 bytes tại lúc snapshot; final 147,662,863 bytes. Không xóa cache đang có, không đưa media lớn vào Git. [Phase 02 recommendations](phase-02-recommendations.md) tách những phần có bằng chứng reuse khỏi đề xuất chưa kiểm chứng.
