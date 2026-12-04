# P2 — candidate-v2 bàn giao để review delta

Actor/context thực: `01a23f73-16d3-7d03-93af-f66fb7eef8ce`. Generic pipeline remit; không spawn/fork, không claim named runtime/model hay independent review. Đây là self-review.

Candidate: `/private/var/folders/v7/ls8ghvtn3vj10mny24fbr6800000gn/T/papercraft-02123-state-xunt62yb/publication-fix-p2-v2-01a23f73/candidate-v2`. Production HEAD `761a8e2638ca1804f9146b15fffc518269eeb9cf`; state rev5/A SHA-256 `3bfbe0d517e8f46bbd780e376aa117050b1e39f6168fe1ced017aed19ba2ae5a`. HEAD/status và 108 protected fingerprints không đổi; production `final-report.md` không mở. Original candidate/review/receipts giữ nguyên. Candidate là bản source-only: 2024 file, bỏ 194 media; không copy/symlink media.

## Quyết định và delta

Quyết định đủ loại nguyên nhân P2: không cho reservation đổi mapping của ID cũ, do đó task COMPLETE tiếp tục resolve đúng artifact cũ. Code chỉ đổi admission trong `state_io.py:192–194`: ID không được có trong old registry hoặc candidate registry; version phải bằng 1. Existing absent-path, CAS/source/profile/scope/process/actor/hash/gate guards giữ nguyên. Không sửa terminal resolver, task history, acceptance hoặc migration. Legacy branch nguyên byte so candidate gốc.

Delta so candidate gốc: 3 file; so production baseline: đúng 4 file phạm vi cũ. `studio.py` giữ nguyên candidate gốc. Test fixture dùng ID mới và append artifact; helper chỉ cập nhật packet task chưa terminal. Thêm 5 tests: same/new owner reuse sau COMPLETE, same/new owner publish ID mới, registered ID ban đầu/noninitial version. Contract ghi rõ API mới chỉ ID mới/path mới/version 1; revision nội dung dùng task/ID/path mới, giữ history và không thay legacy API.

Exact SHA-256:

- `runtime/validation/studio.py`: `6fd4a37fe9254f7282411c56de7502f12dd005374ffc536676c60294f5e18fec`
- `runtime/validation/state_io.py`: `58dbca937c202ca9d50dfc19eb32760a96b8f0d392ec29b5bee2422cb71851bb`
- `tests/test_output_reservations.py`: `42357381762bbddf405da9fa1e85f04652345d873cd66f6656a1292d611a8289`
- `studio/contracts/production-state.md`: `a7bc2ee716d41050fce8d92bacdf6fcd1215e9c5b4a3f0b006fcc51aa9197fcb`

## Evidence thực chạy

- RED: `red-final.log` + `red-receipt.json`, exit 1, 20 tests / 6 failing subcases. Version 2 registered ID vẫn được reserve với same/new owner (`ContractError not raised`); version 1 trả lỗi version cũ thay vì ID boundary. Hai positive fresh-ID tests đã pass. Mỗi owner initial fixture độc lập. `red-source/` giữ exact trước sửa; test SHA giống GREEN.
- Lần RED sơ bộ có shell-wrapper lỗi biến `status` sau khi unittest đã hoàn tất; đã đọc log reconcile, không retry UNKNOWN. Lần RED đo exit ở trên chạy sau correction fixture độc lập, trước behavior change.
- GREEN: 20 reservation tests PASS exit 0 (15 existing adapted + 5 focused); 18 packet/CAS tests PASS exit 0. Hai vòng publish→RUNNING→COMPLETE với acceptance riêng→fresh task/ID/path→write→publish pass cho same/new owner. So sánh nguyên old task, receipt, artifacts, evidence và bytes/history; không reset acceptance. Denials nguồn/profile/scope/hash/actor/process và concurrency/interruption vẫn pass.
- Package thực chạy `python3 -B scripts/check_package.py`: FAIL exit 1, thiếu pinned JPEG `vendor/papercraft/skills/papercraft/assets/gallery/autumn-farmland-close.jpg` vì không copy media. Không sửa provenance hoặc lấp file để pass.
- `evidence.json`: risk HIGH, invariants/scenario matrix, exact command/cwd/scope fingerprints; immutable run receipts dưới `check-evidence/`. Receipt validator thực chạy PASS, `receipt-validation-final.json`; claim chỉ `implemented` vì package required FAIL. PASS này chỉ kiểm evidence record nhất quán, không khẳng định toàn bộ checks PASS.

## Giới hạn và handoff

Full suite NOT RUN theo task; primary chạy trong production sau independent delta review. Localhost/historical WAV là blockers được cung cấp từ lần trước, không dùng làm bằng chứng lần này. Không production edit/commit/layout/render/media/TTS/install/global config. Không G2/G3/G4 hoặc release approval. Cooperative API fixture không chứng minh authentication hay chống filesystem writer không hợp tác. Không migration reservation cũ.

Telemetry đã vượt 80k last-input proxy trước sửa logic; đã dừng large reads, chỉ hoàn tất bounded edits/checks/report. Active occupancy/transport NOT_MEASURED, images 0; số cuối tại `telemetry-final.json`.

Next owner: independent delta reviewer với fresh bounded context, actor thực khác; kiểm `delta.patch`, 4 file hashes, RED/GREEN receipts và giới hạn package. Sau review, primary quyết định apply patch 4 file và chạy authorized full suite/package trên cây đầy đủ có pinned assets. Không apply/copy media từ candidate source-only. Chưa yêu cầu người dùng cấp thêm quyền.
