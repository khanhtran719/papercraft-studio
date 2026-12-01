# Modes, resume và revision

| Mode | Đầu ra và điểm dừng | Gate chưa chạy |
|---|---|---|
| plan-only | intake/constraints, scope, estimates, dependency/asset plan | G1 có thể NOT_RUN; G2/G3/G4 NOT_RUN |
| pre-production | Stage A, G1 cho scope thực; chi tiết sample không là whole-film readiness | G2/G3/G4 NOT_RUN |
| pilot-only | Stage A cho pilot scope + B/pilot, G2 | G3/G4 NOT_RUN |
| full-production | A→D trong quyền đã giao; G4 chỉ human thật | chưa có approval thì G4 PENDING |
| scoped-revision | impact map và chỉ outputs phụ thuộc đổi | evidence phụ thuộc STALE |
| creative-revision | revise treatment/beat/shot/performance/voice theo yêu cầu; source giữ nguyên trừ được phép | quay gate đầu bị ảnh hưởng |
| technical-repair | sửa capture/encode/PTS/mix; không tự sửa story | G3 và G4 bị ảnh hưởng |

Resume là thao tác trên bất kỳ mode nào, không mode làm mất lịch sử. Trình tự: validate state/file/hash → reconcile RUNNING/unknown outcome → xem stale inputs → giữ partial output → next missing prerequisite → đề xuất công việc. Không tự retry job chưa rõ kết quả, không xóa receipt hoặc biến incomplete task thành COMPLETE.

Mỗi checkpoint: id, stage, state revision, current source hash, completed scope, outstanding task IDs/decisions, next action. Director ghi state, task output chưa chấp nhận giữ DRAFT/PARTIAL. FULL production không được resume vượt một G1/G2/G3 thiếu evidence.

Revision khai impacted artifact IDs và lý do. Thay bytes thì tăng version/snapshot; graph propagate tới dependents. Review bound exact hash luôn stale khi target đổi. Unrelated artifact giữ fresh nếu graph chứng minh độc lập. Source toàn file đổi thì dependent whole-script đều affected; chỉ selective theo chapter khi đã có chapter artifact hash/dependency thật, không đoán semantic scope.

Ví dụ: sửa pronunciation cue B chỉ invalidates voice B, shot timing phụ thuộc B, mix và final/report; assets không phụ thuộc cue giữ lại. Chưa có dependency B riêng thì không tuyên bố selective cache valid.
