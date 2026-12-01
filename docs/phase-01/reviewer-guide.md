# Hướng dẫn bàn giao cho reviewer

Bắt đầu ở executive-summary.md, acceptance-report.md, findings-register.json và validation-report.md. Đối chiếu source nguyên byte với source-units/cues, chọn r-count và t-delay để review decisions/continuity, rồi kiểm ending ở cả hai case. So sánh V1/V2 đọc kèm limitations; không coi tự chấm điểm là review độc lập.

ZIP cục bộ: /private/tmp/papercraft-phase01-review.zip; SHA-256 và kết quả kiểm archive đặt cạnh ZIP. Có toàn bộ docs/phase-01, hai validation dossiers, studio contracts/workflows/rubrics/templates, project skills/configs, validation source và tests liên quan. Không có media, credentials, Git internals, vendor hoặc source runtime phim lịch sử. Muốn kiểm provenance 167 pinned files và Node baseline, dùng repository đầy đủ ở revision trong commit-log.md.

Manifest dùng đường dẫn tương đối từ root repository/ZIP và SHA-256 từng file. Manifest không hash chính nó; SHA-256 toàn ZIP ở file bên ngoài ngăn vòng tham chiếu. Khi giải nén, đối chiếu digest trước khi dùng. Copied upstream context và V1 flow snapshot giữ references theo vị trí gốc, không có nghĩa các external/local upstream links đều portable.

Các lệnh sau tái chạy validation trong gói đã giải nén, không cần media/network/dependency mới:

```sh
python3 scripts/studio.py check films/validation-retail
python3 scripts/studio.py check films/validation-transport
python3 scripts/studio.py resume films/validation-retail
python3 -m unittest discover -s tests -p test_studio.py -v
python3 -m unittest discover -s tests -p test_quality.py -v
python3 -m unittest discover -s tests -p test_forward_validation.py -v
```

Engineering receipts giữ absolute input paths tại máy đã chạy, kèm scope hashes; không sửa receipts để giả đã chạy trên máy reviewer. Để chạy executable evidence validator ở máy khác cần lập record mới đúng local paths và chạy tests mới. Config strict parse và skill quick_validate cũng là kết quả trên môi trường đã ghi, không chứng minh công cụ tương ứng được cài trên mọi máy.

Gửi findings với scope/revision, locator, tác động, severity và evidence; giữ quyền HOLD. Không sửa source hoặc report gốc trong lúc review. Reviewer độc lập chưa chạy trong Phase 01; gói này chuẩn bị cho công việc đó, không upload hoặc gửi cho người khác tự động.
