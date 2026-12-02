# Creative profiles v1

Resolve theo thứ tự bắt buộc: studio → channel → format → series (tùy chọn) → film → scene (tùy chọn). Module Python duy nhất: `runtime/profiles/resolver.py`; browser tiêu thụ effective JSON đã freeze, không tự merge lần nữa.

Mỗi layer có schema_version=1, kind, id, semantic version, channel_id, status (DRAFT/CANDIDATE/APPROVED), provenance {source, sha256}, values, overrides và locks. Schema đóng theo leaf paths tại `profiles/schemas/creative-profile.json`; đây là schema cục bộ, không phải toàn bộ JSON Schema. Field không biết, object rỗng, NaN, type sai và version sai bị reject. List được thay nguyên khối. Override bắt buộc khai đúng leaf thay đổi; khai dư cũng reject. Lock prefix được kế thừa, không được bỏ hoặc thay giá trị đã khóa.

Studio chỉ chứa kỹ thuật; không chứa palette, voice hay body proportions. Mỗi channel phải được chọn tường minh. CLI kiểm file/provenance hash, không fallback nếu thiếu channel/format. Các profile dưới channel phải cùng channel_id. Danh tính channel/format, series canon/recurring cast và fidelity/determinism tự khóa. Scene không đổi identity, audience, safety, language, series hoặc technical values. Episode có thể đổi trạng thái diễn xuất nhưng không sửa series canon.

Audience dùng khoảng tuổi thực nằm trong band: 2–3, 4–6, 7–10; adult từ 18. Các band là segmentation của brief, không là chứng nhận phát triển trẻ em. Không gán duration hoặc tốc độ giọng từ age band.

`resolve(layers)` không sửa input, trả values + origins + inherited locks + layer hashes/provenance + schema hash + content hash. `freeze(snapshot,path)` tạo file mới, từ chối overwrite; `load_snapshot` kiểm integrity và version. Hash chứng minh nhất quán bytes, không chứng minh source/human authority. APPROVED trong profile không cấp quyền sản xuất hay G4; gate vẫn kiểm riêng.

`impact(old,new,dependencies)` nhận leaf/prefix mà consumer thực sự dùng. Không có declaration: mọi thay đổi làm stale. Dependency metadata dùng `@provenance`. REUSE chỉ hợp lệ với dependency declaration đầy đủ và proof gắn from/to hash; evidence mới vẫn phải bind hash mới. Không tái sử dụng receipt cũ với profile khác chỉ vì metadata giống.

CLI: `python3 -B scripts/resolve_profile.py --channel narrative --format cinematic-story --film <film-profile.json> --output <new-effective.json>`. Chạy trước asset production, lưu layer files cùng production revision. Snapshot không khóa timeline ước tính thành measured timeline.
