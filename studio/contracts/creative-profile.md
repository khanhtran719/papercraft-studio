# Creative profiles v1

Resolve theo thứ tự bắt buộc: studio → channel → format → series (tùy chọn) → film → scene (tùy chọn). Module Python duy nhất: `runtime/profiles/resolver.py`; browser tiêu thụ effective JSON đã freeze, không tự merge lần nữa.

Mỗi layer có schema_version=1, kind, id, semantic version, channel_id, status (DRAFT/CANDIDATE/APPROVED), provenance {source, sha256}, values, overrides và locks. Schema đóng theo leaf paths tại `profiles/schemas/creative-profile.json`; đây là schema cục bộ, không phải toàn bộ JSON Schema. Field không biết, object rỗng, NaN, type sai và version sai bị reject. List được thay nguyên khối. Override bắt buộc khai đúng leaf thay đổi; khai dư cũng reject. Lock prefix được kế thừa, không được bỏ hoặc thay giá trị đã khóa.

Studio chỉ chứa kỹ thuật; không chứa palette, voice hay body proportions. Mỗi channel phải được chọn tường minh. CLI kiểm file/provenance hash, không fallback nếu thiếu channel/format. Các profile dưới channel phải cùng channel_id. Danh tính channel/format, series canon/recurring cast và fidelity/determinism tự khóa. Scene không đổi identity, audience, safety, language, series hoặc technical values. Episode có thể đổi trạng thái diễn xuất nhưng không sửa series canon.

Audience dùng `min_age`/`max_age` làm khoảng tuổi đích chính xác. Từ resolver 1.1.0, khoảng Kids được vượt ranh giới guidance bands trong miền 2–10; `age_band` là **primary guidance band chứa tuổi nhỏ nhất** (2–3, 4–6, 7–10), không phải upper bound của audience. Ví dụ brief 5–7 giữ `{age_band:"4-6", min_age:5, max_age:7}`; guidance cần đọc cả 4–6 và 7–10. Band 7–10 hoặc 2–3 với min_age=5 là conflict và bị reject. Film đổi tuổi phải khai explicit overrides như mọi field khác; scene vẫn không được đổi audience. Adult vẫn bắt đầu từ 18.

Các bands là segmentation/guidance biên tập, không là chứng nhận phát triển trẻ em. Không tự tổng hợp safety, pacing, language, style hoặc renderer settings từ band; các production constraints hiện hành vẫn explicit và giữ locks. Khi cần machine-readable multi-band constraints có consumer thực, thiết kế schema riêng; không encode chúng vào chuỗi style. Không tự đổi target để fit band.

`resolve(layers)` không sửa input, trả values + origins + inherited locks + layer hashes/provenance + schema hash + content hash. `freeze(snapshot,path)` tạo file mới, từ chối overwrite; `load_snapshot` kiểm integrity và version. Hash chứng minh nhất quán bytes, không chứng minh source/human authority. APPROVED trong profile không cấp quyền sản xuất hay G4; gate vẫn kiểm riêng.

`impact(old,new,dependencies)` nhận leaf/prefix mà consumer thực sự dùng. Không có declaration: mọi thay đổi làm stale. Dependency metadata dùng `@provenance`. REUSE chỉ hợp lệ với dependency declaration đầy đủ và proof gắn from/to hash; evidence mới vẫn phải bind hash mới. Không tái sử dụng receipt cũ với profile khác chỉ vì metadata giống.

CLI: `python3 -B scripts/resolve_profile.py --channel narrative --format cinematic-story --film <film-profile.json> --output <new-effective.json>`. Chạy trước asset production, lưu layer files cùng production revision. Snapshot không khóa timeline ước tính thành measured timeline.

Resolver 1.1.0 giữ schema bytes và đọc được snapshot 1.0.0 đúng hash. Re-resolve tạo version/content hash mới dù values cũ giữ nguyên; không tự overwrite snapshot/receipts lịch sử hoặc suy evidence mới từ hash cũ. Unknown resolver version và stale schema vẫn bị reject.
