# Independent bounded reconciliation review

**Kết luận: có thể dùng READY cho bản handoff lịch sử đã được đánh giá và superseded; chưa phải một candidate đã validate đầy đủ.** Không cần đổi helper, schema, bytes, owner hoặc affected scope. READY ở đây xác nhận bản ghi lịch sử dùng để đối soát; không xác nhận giao producer hay task acceptance. Task legacy phải CANCELLED. Không bắt đầu layout trong giao dịch này.

## Baseline và phạm vi

- Repo `/Users/trankhanh/MyFolder/Tools/papercraft-studio`; HEAD `761a8e2638ca1804f9146b15fffc518269eeb9cf`, có local helper/contract changes. Review nhắm semantics của reconciliation trên working tree đó, không phải review lại helper diff.
- Canonical state revision 5, stage A, SHA-256 `3bfbe0d517e8f46bbd780e376aa117050b1e39f6168fe1ced017aed19ba2ae5a` được kiểm tra khớp.
- Áp dụng remit Code Reviewer được cung cấp; không gọi named custom role/model hoặc subagent. Chỉ ghi dưới P. Không network/render/TTS, không đọc ảnh hoặc log/history, không sửa repo.

## Findings và căn cứ

**Ràng buộc MAJOR hiện hữu, không phải finding mới về helper:** `p02123-draft-publication` vẫn OPEN, blocking=true, affected=`[p02123-owner-assignment]`. Không thể RESOLVED khi affected artifact còn DRAFT: `runtime/validation/studio.py:92` và `:348` bắt mọi resolution target current (READY/FROZEN), kết quả PASS và phủ toàn affected scope. Target riêng diagnosis/helper report không đủ. Không đổi affected, severity/blocking để né điều kiện.

**Không được coi giao việc đã hoàn tất:** `films/bon-phong-mot-can-nha/production/phase-02.12.3/r4/owner-assignment.json:2` là DRAFT_NOT_ASSIGNED; dòng 6–7 producer actor/context null. Task `p02123-director-assign-r4` đòi identity thực và ownership đăng ký trước write; không có cơ sở COMPLETE. Chuyển BLOCKED→CANCELLED được phép (`studio.py:419`). Đây là cancellation/supersession, không task acceptance.

**READY có cơ sở hợp đồng nếu giới hạn đúng nghĩa:** production-state contract cho phép status promotion của bytes cũ; validator kiểm deps current (`studio.py:268`) và không có xử lý riêng `task_handoff` trong module validation. Artifact là một bản đề xuất có thật, tự khai chưa assigned; có thể được đánh giá đạt yêu cầu lưu giữ một proposal đã superseded. READY không tự chuyển task COMPLETE, không cấp ownership mới và không mở G1. Không được mô tả proposal này là actionable assignment. Việc PASS của resolution cần dựa trên đánh giá helper fix thực và việc loại bỏ legacy workflow khỏi đường thực thi, không chỉ dựa vào đổi enum để qua validator.

Không phát hiện defect mới trong giao dịch được khuyến nghị ở phạm vi này. Không kết luận về correctness toàn bộ helper.

## Giao dịch nhỏ nhất đề nghị cho director

Một candidate revision **6** từ exact rev5/hash trên:

1. Giữ nguyên artifact `p02123-owner-assignment` toàn bộ id/path/kind/owner/version/hash/dependencies; chỉ DRAFT→READY. Bytes vẫn SHA-256 `3983ebf810c1fca4d53d9eb9b4fea375cf07a4df6596aea0849de999f8cb1d3f`, status trong JSON vẫn DRAFT_NOT_ASSIGNED và producer vẫn null. Không tạo reservation/publication receipt cho bytes legacy đã tồn tại.
2. Đổi riêng status task `p02123-director-assign-r4`: BLOCKED→CANCELLED. Giữ outputs, inputs, write_scope, criteria và packet revision 5 như lịch sử. Không thêm acceptance evidence hay claim COMPLETE. Ghi supersession và lý do trong revision_reason/checkpoint mới.
3. Director tạo **assessment mới thực sự**, ví dụ evidence id `p02123-lifecycle-resolution-r6`, file relative mới trong film root `production/phase-02.12.3/r6/lifecycle-resolution.json`; hash exact file. Đây là việc chuẩn bị candidate về sau, chưa được review này ghi vào repo. Kind assessment, actor/context thực, result PASS, targets đúng `{p02123-owner-assignment: {version: 1, sha256: 3983ebf...}}` (dùng hash đầy đủ ở trên).
4. Nội dung assessment và checks phải nói rõ: helper lifecycle fix đã được director chấp nhận trên revision/hash cụ thể và tham chiếu raw report `docs/phase-02.12.3/output-reservations/report.md`; proposal cũ được kiểm tra chỉ như lịch sử superseded; đường giao DRAFT trước đây bị hủy, lần assignment tới phải dùng task/reservation mới trước producer write. Limitations: **chưa assigned producer; chưa layout; không task acceptance; không source/design/G1 approval**. Không biến kết quả helper 236 tests/package/receipt do user cung cấp thành test do reviewer này chạy. Không dùng independent_review nếu không có execution provenance đúng contract.
5. Finding chỉ OPEN→RESOLVED và thêm resolution_evidence_ids mới. Giữ nguyên id, summary, locator, affected, severity MAJOR, blocking=true. Giữ mọi evidence cũ nguyên vẹn.
6. Append checkpoint r6 với source hash hiện hành và next_action: đăng ký task/reservation mới cho một producer thực trước write. Giữ stage A, mode/scope, source_approval PENDING, G1 HOLD và G2–G4 NOT_RUN; không thêm gate evidence, không dispatch/production layout. Không cần opt-in output_reservations chỉ để reconcile status legacy.

Đây là scoped resolution của lỗi workflow/helper, không phải giải quyết thành công nhiệm vụ giao producer. Không tái dùng proposal này như packet/actionable input của producer mới.

## Evidence kiểm tra và candidate checks bắt buộc

Đã chạy fixture `repro_resolution.py` dưới P, import read-only với `python3 -B`:

- Baseline hash và owner payload/hash/null producer: PASS.
- current(DRAFT)=false; current(cùng snapshot READY)=true: PASS.
- Ba dependency snapshots của owner-assignment đều current: PASS.
- `validate_transitions` cho r6/READY/CANCELLED và `validate_reservation_commit` cho status-only change: PASS.
- Kiểm tra riêng `validate_packet` cho CANCELLED packet r5 trong state r6: PASS.

Fixture **không tạo evidence hợp lệ hay candidate đầy đủ**; id resolution trong fixture cố ý là placeholder. Không dùng nó để commit hoặc claim full validation. Không chạy full suite/helper review lại; không đọc raw helper report, chỉ giữ kết quả supplied là provenance chưa được reviewer tái xác minh.

Trước director commit, cần:

1. Pin lại HEAD **và hash helper/contract working tree**, canonical rev5/hash, bytes affected và dependencies; thay đổi ngoài scope thì reconcile lại. Chuẩn bị assessment thật, đầy đủ actor/context/checks/limitations và exact file hash.
2. Full `validate(old, root)` và `validate(candidate, root, previous=old)` cùng `validate_reservation_commit`; kiểm tra diff whitelist nêu trên, append-only checkpoints, immutable evidence/bytes. Negative control: cùng evidence nhưng giữ affected DRAFT phải bị từ chối; target chỉ diagnosis phải thiếu affected coverage. Không miễn `current()`.
3. Chỉ director dùng `commit_state`/CLI commit với expected_revision=5, exact SHA trên, role director, actor canonical `01a23ee4-a039-7390-bc6d-3b9951e53238`, observation QUIESCENT mới, đúng state/scope, sau kiểm tra process/outcome thực. Không giả observation từ review này. Commit phải giữ exact old snapshot và CAS/lock/atomic replace theo `runtime/validation/state_io.py:389`.
4. Sau commit kiểm tra state/hash r6 và projection/check: task CANCELLED, finding RESOLVED đúng target, gates/source/stage không đổi, không có dispatch hoặc production approval. Tiếp tục registration riêng mới sau reconciliation; cancellation không chứng minh producer đã được giao.

**Chưa chạy:** full canonical/candidate validation, CAS/commit/history persistence, process observation, post-commit user outcome. Không có repo mutation hay release/production approval. Không có optional refinement cần thực hiện cho giao dịch này. Dừng đọc mở rộng tại checkpoint ~20k input; không mở thêm tài liệu lịch sử.
