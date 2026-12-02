# Papercraft Studio

Bộ quy trình dựng phim kể chuyện từ kịch bản có sẵn: flow sản xuất, skill cho Codex, cấu hình agent, Papercraft ghim phiên bản và source phim tham chiếu. Giữ nguyên nội dung kịch bản; tài sản dùng chung, nhịp kể và diễn xuất được làm trước khi render dài.

## Bắt đầu trong Codex

Mở project này và gửi kịch bản cùng yêu cầu, ví dụ:

> Dùng $script-to-papercraft-film dựng phim từ kịch bản tại `/đường/dẫn/kich-ban.txt`. Giữ toàn bộ nội dung. Báo plan, dựng nhân vật và bối cảnh dùng chung, rồi làm preview có giọng đọc và hành động trước khi render toàn phim. Mục tiêu 18–23 phút nếu nhịp kể cho phép; không tự cắt lời để đạt thời lượng.

Đọc [flow sản xuất](FLOW.md). Skill nằm tại [.agents/skills/script-to-papercraft-film/SKILL.md](.agents/skills/script-to-papercraft-film/SKILL.md); agent `papercraft_film_director` được khai báo trong [.codex/config.toml](.codex/config.toml). Cấu hình chỉ ở project, không sửa agent toàn cục. Việc runtime có nạp và cho gọi agent phụ còn tùy phiên làm việc; nếu chưa có, agent chính đọc skill và thực hiện cùng quy trình. Không cần tạo chat mới.

## Khởi tạo hồ sơ phim

Chạy từ thư mục project, với Python 3.9 trở lên, không cần cài thư viện:

```sh
python3 scripts/new_film.py --slug phim-moi --script /duong/dan/kich-ban.txt --title "Tên phim"
```

Lệnh tạo `films/phim-moi/`: bản sao nguyên byte của kịch bản UTF-8 và SHA-256, brief, registry nhân vật/bối cảnh, timeline, storyboard, sổ chỉnh sửa và trạng thái kiểm tra chưa chạy. Lệnh không dựng hình, tạo giọng, ghi ra Movies hay gọi mạng. Không ghi đè phim đã có. Chỉ hỗ trợ văn bản UTF-8; tài liệu PDF/DOCX cần được đọc và đối chiếu rồi xuất thành văn bản trước.

Mặc định kỹ thuật khởi đầu là 1920×1080, 30 FPS, MP4; sửa brief nếu kịch bản có yêu cầu khác. Thời lượng chưa được gán: tính từ giọng đọc đã thử và nhịp dựng. `timeline.json` ban đầu là dữ liệu authoring trống, chưa phải đầu vào renderer.

## Những gì có sẵn

| Thành phần | Mục đích |
| --- | --- |
| [FLOW.md](FLOW.md) | Thứ tự triển khai, đầu ra và điều kiện hoàn thành từng phase |
| [Skill](.agents/skills/script-to-papercraft-film/SKILL.md) | Hướng dẫn có thể dùng lại và các reference theo công đoạn |
| [Agent](.codex/agents/papercraft_film_director.toml) | Đạo diễn kiêm điều phối kỹ thuật cho một phim |
| [Papercraft 0.7.0](vendor/papercraft/skills/papercraft/SKILL.md) | Skill gốc, templates, libraries, scripts capture và gallery |
| [Phim tham chiếu](examples/cho-trong-tren-chuyen/README.md) | Source bản dựng 2, số liệu riêng và chỉ dẫn tái sử dụng |
| [Hợp đồng dữ liệu](.agents/skills/script-to-papercraft-film/references/assets-and-timeline.md) | Registry, continuity, cues và timeline theo frame |
| [Kiểm tra bộ đóng gói](docs/verification.md) | Phạm vi đã kiểm tra và giới hạn |
| [Skill voice Narrative](.agents/skills/narrative-voice/SKILL.md) | Giọng LucyLab đã chọn cho Narrative; từng câu, token renewal và measured audio |
| [Thử voice LucyLab](docs/voice-trial/README.md) | Tách lời đọc thành từng câu, lấy WAV và đo thời lượng; mặc định dry-run |

Video/audio và cache của phim xưởng may cũ vẫn ở `~/Movies/Papercraft`; project không sao chép chúng. Pilot mới Phase 01.8 lưu media trong `films/validation-retail/pilot/media/` theo yêu cầu người dùng, Git-ignored. Trước mỗi phim mới, chọn rõ thư mục media cục bộ và kiểm tra quyền ghi; không tự tải lên cloud. `.gitignore` ngăn đưa media vào Git, không điều khiển đồng bộ iCloud hay dịch vụ khác.

## Kiểm tra nhanh

```sh
python3 -m unittest discover -s tests -v
python3 scripts/check_package.py
node --test examples/cho-trong-tren-chuyen/source/tests/*.test.mjs examples/cho-trong-tren-chuyen/source/cut2/acceptance.test.mjs
```

Hai lệnh Python kiểm tra bộ khởi tạo, contracts/state, quality evidence, hai hồ sơ tiền kỳ và tính toàn vẹn gói. Lệnh Node kiểm tra logic của source tham chiếu; không render lại hay nghiệm thu phim mới. Hướng dẫn phụ thuộc capture nằm trong [capture và QA](.agents/skills/script-to-papercraft-film/references/capture-and-qa.md). Không tự cài renderer hoặc TTS khi chỉ khởi tạo hồ sơ.

Xem [nguồn và giấy phép](THIRD_PARTY_NOTICES.md). Quy trình này là bản đóng gói từ một phim đã được người dùng chấp nhận tạm thời, chưa phải dịch vụ render một lệnh cho mọi kịch bản.

## Studio Foundation V2

[Tổ chức](studio/organization.md), [role matrix](studio/role-matrix.md), [skill registry](studio/skill-registry.md) và [modes/resume](studio/workflows/modes-and-resume.md) hỗ trợ adaptation/storyboard/continuity trước production. Có bảy cấu hình cho chín logical roles; invocation chưa được kiểm chứng trong phiên hiện tại. Source Narrative Lab được tiếp nhận read-only.

`studio/` chứa contracts/workflows/gates/rubrics/templates; `runtime/validation` kiểm dữ liệu cục bộ. Runtime dùng chung Phase 02 đã được triển khai; xem [API và giới hạn](runtime/README.md). `library/` là catalog/promotion contract; `vendor/` và `examples/` giữ nguyên. Phase 01 được bàn giao ở mức COMPLETE_WITH_LIMITATIONS; đọc [tổng kết và bằng chứng](docs/phase-01/executive-summary.md) và [nghiệm thu](docs/phase-01/acceptance-report.md). Chưa có independent review hoặc phim mới được render trong phase này.

## Production pilot Phase 01.8

**Cập nhật r5:** [Pilot cửa hàng](films/validation-retail/pilot/README.md) đã xuất đủ năm shots với art r4 và nguồn giọng/cách ngắt nghỉ theo bản **Chỗ trống trên chuyền**, 47,4 giây, 1080p/30 FPS. [Báo cáo Phase 01.8](docs/phase-01.8/README.md) phân biệt technical QA, independent review và phần full-speed audiovisual/human acceptance chưa xác minh. Source/assets/docs/media local trong repo; MP4/WAV/cache không vào Git. Phase 02 đang triển khai runtime trước; Kids production hoãn theo quyết định người dùng.

Validator V2 cục bộ (sau `new_film.py`):

```sh
python3 scripts/studio.py init films/phim-moi --mode pre-production
python3 scripts/studio.py check films/phim-moi
python3 scripts/studio.py resume films/phim-moi
python3 scripts/studio.py impact films/phim-moi --changed source
```

`init` không overwrite state. Các lệnh còn lại chỉ đọc, không dispatch. Khai artifact dependencies và evidence theo [production-state contract](studio/contracts/production-state.md); `check --previous <snapshot.json>` kiểm transitions. Hash/field check không chứng nhận nghệ thuật hoặc danh tính reviewer.

## Shared runtime Phase 02

[Trạng thái và evidence](docs/phase-02/README.md) tách engineering migration khỏi creative acceptance. Hai adapter mới dùng shared assets/rig, motion/camera, timeline, audio và capture/verification; historical source/media giữ nguyên. Chạy `node --test tests/runtime_*.test.mjs` bên cạnh Python suite. Test media cần FFmpeg; test migration audio cần cache local của hai pilot. Không tự tải cache hay cài dependency khi thiếu.
