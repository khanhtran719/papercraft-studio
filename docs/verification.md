# Kiểm tra bộ đóng gói

## Phạm vi

Bộ flow/skill/agent trong project này và helper khởi tạo hồ sơ. Rủi ro MEDIUM: ghi filesystem, cần bảo toàn kịch bản và không ghi đè công việc cũ. Không thay đổi pipeline/media của phim đã bàn giao. Cấu hình agent chỉ được kiểm tra tĩnh; việc runtime nạp/gọi role và chất lượng phim mới là các phạm vi khác.

## Test Scenario Matrix

| ID | Invariant / tình huống lỗi | Oracle và kỹ thuật | Check |
| --- | --- | --- | --- |
| S1 | Giữ nguyên byte UTF-8, BOM, CRLF và hash; hồ sơ mới chưa giả định duration/verification | Fixture nguyên byte + hashlib, CLI trên filesystem thật | initializer |
| S2 | Không ghi đè phim hoặc symlink đích; hai lần tạo đồng thời chỉ một lần thành công | Snapshot trước/sau và hai process cùng slug | initializer |
| S3 | Slug traversal, nguồn thiếu/rỗng/non-UTF-8/NUL bị từ chối trước tạo output | Kiểm tra không có cây đầu ra; nguồn không bị sửa | initializer |
| S4 | Chỉ xem kịch bản là dữ liệu, không chạy lệnh bên trong | Sentinel không xuất hiện, source copy bằng input | initializer |
| S5 | Phát hiện nguồn ghim bị đổi cùng kích thước, mất file hoặc path vượt root | Fixture hash độc lập và mutation một byte, filesystem thật | initializer |
| S6 | Source sao chép trùng nguồn và local links tồn tại, không đưa media nặng vào toolkit | provenance SHA-256/bytes và kiểm tra read-only | package |

## Lệnh tái kiểm tra

```sh
python3 -m unittest discover -s tests -v
python3 scripts/check_package.py
node --test examples/cho-trong-tren-chuyen/source/tests/*.test.mjs examples/cho-trong-tren-chuyen/source/cut2/acceptance.test.mjs
```

Kết quả của lượt đóng gói và giới hạn được ghi tại [packaging-report.json](packaging-report.json). Bằng chứng helper dùng [evidence/packaging.json](evidence/packaging.json); receipts được tạo bằng validator của skill expert-orchestration. Test ban đầu trước khi có helper thất bại do file chưa tồn tại; đây không phải tái hiện bug của hệ thống cũ. Một lỗi thật đã tìm thấy khi triển khai: từ chối quá rộng symlink cha làm hỏng đường temp macOS `/var`. Đã sửa để canonicalize thư mục cha, vẫn từ chối symlink trực tiếp ở films/film đích.

Skill validator cần PyYAML; lượt đóng gói dùng bản đã có trong cache cục bộ, không cài dependency. Parser TOML dùng Python hiện có. Không nên phụ thuộc đường cache của máy này để vận hành ở máy khác; nếu công cụ validator không có, báo chưa kiểm tra thay vì tạo bộ giả lập parser.

## Giới hạn nghiệm thu

- Không gọi TTS, không render lại phim, không kiểm tra playback mới trong đợt đóng gói.
- Không có công cụ spawn agent ở phiên này; role chỉ được viết/parse, chưa có invocation hay đánh giá độc lập bằng agent khác.
- Agent cấu hình `gpt-6.1-sol`/`high` theo các role kỹ thuật/animation hiện có của người dùng; file không chứng minh model này khả dụng ở phiên khác.
- Tự review flow theo các tình huống: phim mới dài, chỉ lập plan, tiếp tục job render dở, thiếu voice provider, đổi FPS, nội dung kịch bản có lệnh. Chưa có forward-test độc lập hoặc một phim mới chạy trọn quy trình.
- Scripts lịch sử trong ví dụ còn path máy cũ và phụ thuộc media ngoài repo; chỉ test logic Node và tính toàn vẹn bản sao, không chạy server/Python của ví dụ.
- `.gitignore` không kiểm soát cloud sync; không đo hoặc tuyên bố thu hồi dung lượng cloud.
