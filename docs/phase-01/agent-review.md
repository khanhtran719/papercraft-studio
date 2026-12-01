# Review tổ chức và agents — 01.1

Self-review: 9 logical roles mapped tới 7 configs; storyboard/editor và art/performance hợp nhất có chủ đích. Reviewer độc lập khỏi producer về contract. Director quản state, không mặc định làm mọi chuyên môn; fallback coordinator-direct được ghi thật.

TOML parse và Codex 0.167.0 strict startup parse được thực hiện; xem agent-config-check.json. Không có subagent runtime tool trong phiên; invocation NOT_RUN, independence NOT_VERIFIED. Config thừa hưởng model hiện hành; bỏ model pin chưa được invocation kiểm chứng của director cũ. Không thay model của phiên này.

Contract nêu mission, non-responsibilities, context, output ownership, authority, dependencies, criteria, stops, failures/handoff và skills. Đây là hướng dẫn/contract, không ACL. Phase 02 phải kiểm invocation và review trên raw artifacts trước khi gọi studio multi-agent verified.
