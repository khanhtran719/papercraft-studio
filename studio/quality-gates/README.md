# Quality gates — evidence trước verdict

Gates thuộc phim, khác G1–G5 Narrative Lab. G1 design, G2 pilot, G3 technical, G4 human. Scope là full-film hoặc sequence/pilot được liệt kê; PASS giới hạn không tự mở whole-film production. Evidence cần path/hash, target snapshots, actor/context, method, result, limits. Không lấy boolean độc lập hoặc file tồn tại làm bằng chứng thực thi.

Status: NOT_RUN, PENDING, PASS, PASS_WITH_NOTES, HOLD, BLOCKED, NOT_VERIFIED. Dependencies đổi thì derived readiness là HOLD dù cached PASS còn trong lịch sử. Findings CRITICAL/MAJOR blocking chưa resolve/recheck chặn PASS. G4 cần evidence người dùng trên current delivery hash; helper chỉ kiểm cấu trúc/binding, không xác thực người dùng.

Xem policy.md và studio/rubrics/creative-quality.md. Mechanical gate checks đã triển khai; chưa có production evidence mới.
