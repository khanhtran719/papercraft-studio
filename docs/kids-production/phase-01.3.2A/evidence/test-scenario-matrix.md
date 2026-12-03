# Kế hoạch kiểm chứng trước implementation

Risk MEDIUM: mở rộng đầu vào profile dùng chung và thêm read-only intake. Không đổi renderer, safety policy hoặc production authority.

|ID|Invariant / failure mode|Technique / oracle độc lập|Check dự kiến|
|---|---|---|---|
|P01|Tuổi thực giữ đúng 5–7, không clamp; bands hiện có và subinterval hợp lệ|Unit + real CLI; brief người dùng, các fixtures legacy chụp trước sửa|profile-cross-band|
|P02|Giới hạn Kids 2–10, reversed/missing/type sai phải reject; guidance primary chứa tuổi nhỏ nhất|Boundary/negative unit; unsupported age và conflicting guidance examples|profile-cross-band|
|P03|Explicit overrides/locks/scene protection vẫn hoạt động; safety không đổi|Contract; existing profile contracts và negative fixtures|profile-cross-band, all-python|
|P04|Kết quả deterministic, input immutable; snapshot cũ load được; Narrative values/origins/locks/layers giữ nguyên|Contract + captured prechange oracle, frozen real snapshots|profile-cross-band, all-python|
|I01|Exact source/package/adaptation/schema/hash; manifest thiếu/thay đổi không được nhận|Temporary Git fixture + real pinned three-package intake; known frozen hashes|kids-intake, real-intake|
|I02|Beat IDs/revision/source refs/invariants/profile/approval giữ nguyên; PASS integrity không cấp quyền|Mutation/negative contract; frozen handoff v0.1 và task readiness-only|kids-intake, real-intake|
|I03|Reject path escape/symlink, duplicate JSON keys, invalid schema keywords/structure|Negative contract; existing safe file helpers và closed manifest contract|kids-intake|
|R01|Registry, rig, ownership, camera, timeline, audio, render checks không regression trong fixtures|Existing Python/Node suites, fixture expected states/decoded media oracles|all-python, node-runtime, package|

Baseline trước code: Python 146 PASS; Node 7 PASS; package PASS. Các log riêng tại evidence/. Chưa matching AV01 motion, render hoặc child validation. Concurrency/recovery không thêm behavior: intake chỉ đọc; dùng existing regression cho capture boundaries. Review độc lập tách khỏi test oracle.
