# Runtime sản xuất dùng chung — Phase 02

Film → runtime → pinned Papercraft/PaperKit/Three.js. Runtime cung cấp helpers; artwork, camera decisions, blocking, nguồn và scope vẫn thuộc phim. Không có engine/renderer mới. Python 3.9+, JavaScript ES modules; capture dùng Chrome, Playwright và FFmpeg đã cài.

| Module | API / trách nhiệm |
|---|---|
| profiles/resolver.py | Resolve hierarchy, locks, explicit overrides, freeze effective snapshot, impact theo dependency khai báo |
| assets/registry.mjs | Immutable definitions; stable instances; provenance, dependencies, variants, anchors |
| assets/paper.mjs | Card, folded sides, open-bottom box, labels; settings/seed do phim truyền |
| characters/layered-rig.mjs | Hai tay/hai mắt/hai chân; lengths/expression/default poses explicit; anchor thật trong world |
| animation/math.mjs, actions.mjs | Absolute interpolation, reach, ordered ownership; không reset theo shot |
| camera/shot.mjs | Progress, position/target interpolation, apply camera, numeric speed diagnostic |
| timeline/compiler.py | Measured PCM → rational frames, split cues cùng source, source order/text/coverage và half-open shot ranges |
| audio/production.py | Resolved voice cache, PCM assembly, SRT, four stems ducking; không provider/network |
| capture/session.py, receipts.py | Exclusive writer, immutable binding, verified-prefix resume, stale input/sample/segment rejection |
| capture/driver.py | Adapter capture.py upstream, browser contact callback, per-shot receipt |
| capture/finish.py | Frame-exact concat, mix/gain, mux partial, verify rồi publish không overwrite |
| validation/media.py | Full decode, PTS, subtitles, endpoints và decoded AAC so với PCM từng channel |

## Đường đã triển khai

Hai adapter ở `films/validation-retail/runtime-pilot/` và `films/nguoi-viet-phan-tiep-theo/runtime-pilot/`. Chúng giữ nguyên historical timeline/source/artwork, dùng palette từ effective profile và shared primitives/rig/math/camera. `scripts/render_runtime_pilot.py` chỉ hỗ trợ hai migration này; không phải lệnh dựng mọi kịch bản.

Từ repo root, chọn revision chưa có; thay `python` bằng interpreter có Playwright/Pillow/numpy đã được phép:

```sh
python scripts/render_runtime_pilot.py --slug nguoi-viet-phan-tiep-theo --revision revision-moi
python scripts/render_runtime_pilot.py --slug validation-retail --revision revision-moi
python scripts/verify_runtime_pilots.py --revision revision-moi
```

`--stage prepare|capture|finish` tách công đoạn. `--stage capture --resume` chỉ dùng sau kiểm tra process/outcome. Resume xác minh current manifest, in-memory timeline/diagnostics, browser output, complete prefix và file hashes. Có `.capture.lock`, partial hoặc orphan chưa có receipt thì dừng để reconcile hoặc chọn revision mới; không xóa tự động. Post-production chưa có automatic recovery. Một capture/process vì server upstream có lifetime theo process.

## Giới hạn thực tế

- Profile mới áp dụng năm màu vào hai renderer tham chiếu; lighting, proportions, camera/performance vẫn do film author. Không tuyên bố mọi profile field tự điều khiển runtime.
- Rig hiện tại là layered humanoid đã chứng minh; two-proportion unit fixture chưa là Kids art/motion validation.
- Timeline yêu cầu caller cung cấp read disposition và source units đã kiểm; không thay thế source approval/gate policy. Studio validator đã bổ sung F13/F14 scope/classification contracts; xem docs/phase-02/contract-hardening/README.md.
- Capture inputs đang conservative, chưa có dependency closure tối thiểu để cache mọi thay đổi không liên quan. Không suy reuse từ mtime.
- Font `sans-serif` của hệ điều hành chưa portable; same-machine regression không chứng minh raster giống trên OS khác.
- Technical checks không thay real-speed watching/listening, independent review hoặc human acceptance. Kids production đang hoãn.

## Nonverbal finish và nối đoạn — bổ sung Phase 02

`finish(..., subtitle=None, ..., language='eng')` xuất phim có sound nhưng không phụ đề khi timeline không có cues. Timeline có cues bắt buộc có SRT; không truyền SRT rỗng hoặc chèn thoại giả cho phim nonverbal. Media validator từ chối subtitle stream ngoài ý muốn khi không có cues và vẫn kiểm đúng text/order/timing khi có cues. Metadata ngôn ngữ audio/subtitle được truyền tường minh; mặc định Narrative vẫn `vie`.

Concat dùng hiệu hai endpoint frame tuyệt đối đã làm tròn microseconds để tránh tích lũy sai số ở phim nhiều shot. Phép tính được chuyển từ adapter sửa timestamp FLAGSHIP-014, giữ nguyên adapter và receipts lịch sử. Post outputs tồn tại bị từ chối trước khi bắt đầu; chưa có automatic post recovery. Xem bằng chứng mới tại `docs/phase-02/completion/`; không lấy các thay đổi này làm mới historical capture manifests.

Xem [báo cáo hiện hành](../docs/phase-02/README.md).

Sau F13/F14, manifest runtime-r3 lịch sử bị stale vì freeze có studio.py. Giữ nguyên media/receipts; không sửa hash cũ để PASS. Muốn verification hiện tại cần revision render mới hoặc dependency proof được review riêng.

## Review stills với byte cap — 02.12.2

`scripts/review_pack.py` tạo/check sheet mặc định 1280×720 và targeted crops từ stills có sẵn bằng FFmpeg local. Exact hashes, cumulative base64 byte measurement và index pin; không ghi film state hoặc cấp acceptance. Contract/cách dùng ở [capture-and-qa](../.agents/skills/script-to-papercraft-film/references/capture-and-qa.md).
