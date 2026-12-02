# Semantic duplication và responsibility boundaries

| Thành phần | Phân loại | Nhận xét và quyết định |
|---|---|---|
| Papercraft makeCard, paperTextures/material, synthFlap/piano, harness/capture | Upstream | Giữ vendor 0.7.0 và provenance; wrapper gọi API, không copy engine |
| card/panel/foldedSides/box/ellipse trong hai assets.js | Generic reusable + material parameters | Cùng construction; giữ thứ tự seed allocation để so pixel; palette/paint thuộc film/profile |
| character() / arm()/pose() | Generic rig + film design lẫn nhau | Cùng hai đoạn tay, front/rear, gaze/mouth/stride; bỏ so sánh tên an/customer, dùng garment/head/arm descriptors |
| Retail shop/shelves/bag/detergent; office/desk/laptop/screen | Film-local | Không promote vào shared library; nhãn, layout và screen text có nghĩa truyện |
| materials/light/lens/timing lựa chọn | Channel + film creative | Nhiều giá trị hiện là office hoặc evening-specific, không dùng làm studio defaults |
| smooth/lerp/mix/world/ramp, authoredFrame/deliveryFrame | Generic | Đồng nhất numeric semantics; giữ clocks và endpoint convention rõ |
| evaluate() trajectory, expression beat, ownership event | Film-local | Giữ authored curves và event times; primitives giúp thực thi, không tự quyết story |
| camera evaluation/controller/capture step bridge | Generic + workaround | Tách technical interpolation; giữ camera positions/motivation trong shot plan. Bridge increment-before-capture cần regression start/end |
| cache_key/valid_cache/write/clause_breaths, PCM assembly, SRT | Generic + channel processing | Resolver xuất resolved utterance settings; tempo/pause identity explicit, không mặc định Vietnamese trial profile cho Kids |
| voice cue-to-shot mapping, u066 tempo selection | Film-local | Không đưa IDs vào runtime; đưa delivery/voice/processing vào cue adapter |
| render.py, manifests/segment receipts, resource metrics | Generic, duplicated | Paths/settings/sampling/contact evaluator là input; không có mkdir/server lúc import |
| finish.py | Generic duplicated technical responsibility | Frame-exact concat, duck/mix, encode, decode, PTS, sheets; title/language/mix targets/sheet label là config |
| verify_delivery.py | Generic + film source/contact oracle | Shared hashes/counts/PTS/cache/subtitles; source units và contact offsets lấy spec. F12 là divergence đã tái hiện |
| office pouch(), mat cache, imported paperMaterial | Historical-only/dead candidate | pouch không được gọi trong office; mat không được dùng. Chỉ bỏ trên migrated path sau render regression |
| Historical garment source/capture adapter | Historical-only | Học patterns, không chạy/sửa historical server hoặc copy video/audio |

Không dùng tỷ lệ dòng trùng làm KPI. Baseline film-local line counts lưu trong inventory để so sau migration; source còn độc lập vì film choices có ý nghĩa. Chưa có số đo giảm duplication hoặc chi phí sau migration.
