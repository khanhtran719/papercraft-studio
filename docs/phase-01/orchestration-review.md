# Lightweight orchestration — 01.5

Đã triển khai init/check/resume/impact stdlib, source/artifact hashes, DAG/snapshots, lifecycle transitions (--previous), task ownership/write collisions, acceptance evidence, gate scopes/required checks, independent/human provenance contracts, narrative/cue coverage và continuity events.

T01–T20 + tests paths/cycles/transitions/JSON/CLI/blocked findings. Red API run thiếu module; initial implementation có syntax error đã sửa. Behavioral red run phát hiện validator chưa bắt cue coverage và xóa finding trong revision; bổ sung checks rồi green. Test matrix + receipts chỉ xác nhận cơ học; không claim artwork/agent runtime.

37 Python tests hiện đạt (9 baseline + 28 studio). Package provenance giữ nguyên. Evidence validator đã chạy, claim tested cho helper scope. No scheduler/service, no actual lock/authentication, no auto-dispatch hoặc network. Source approval pending chỉ pre-production. Task status COMPLETE có thể historical stale; resume trả scope cần revalidate, không viết lại lịch sử.
