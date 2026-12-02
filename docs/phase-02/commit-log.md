# Commit log — Phase 02 runtime milestone

Tất cả commit trên `main`; không tạo nhánh mới, không push. Baseline trước Phase 02: `e33e4c9debf86d5f9364786a4b588db61d67293f`.

| Commit | Nội dung |
|---|---|
| `217b06925c3dcc522b1df8fa006a4feeaf324b3f` | audit(runtime): establish multi-channel production baseline |
| `0ccbeadc03695b1c2f15621fef869911ae430e76` | feat(profiles): establish versioned multi-channel creative configuration |
| `a4eb970ae76d96be18d0685778edbea240f3bc7e` | feat(channels): establish narrative and kids animation creative identities |
| `9c5a19cf05b7130c17c9fe9653b49e06fdd13f8d` | feat(runtime): extract reusable assets and configurable paper character rigs |
| `fcb3f18af29fc641b183cd97180096a788a28618` | feat(runtime): extract absolute motion camera and measured timeline helpers |
| `746b08e69baaebefebfe09eb4d64ee6436eac75d` | feat(audio): extract reusable voice cache PCM subtitle and mixing helpers |
| `d3928324390f56d4de1c750cf6118178bf27b3a1` | feat(runtime): consolidate deterministic capture and delivery verification |
| `72c52a49ad7047ae634157a17ac8d6c0e3ba8231` | refactor(pilots): migrate retail and office to the shared production runtime |
| `7e80751fa4f2e221b26d2fff06cbadecef484590` | feat(studio): integrate shared runtime into the existing production workflow |

Commit bàn giao chứa file này được truy ra bằng `git log -1 --format=%H -- docs/phase-02/commit-log.md`; không nhúng hash của chính commit đang được tạo. Các hash ở trên là commit thật.

Tests/real renders đã chạy trên working snapshot trước khi chia commit; không tuyên bố CI riêng cho từng intermediate commit. Validator kiểm current scope bytes sau khi commit; production source không đổi kể từ verification.

`evidence-manifest.json` hash source/report cùng media local đã chọn. Manifest không hash chính nó; `handoff-checks.json` ghi kiểm manifest, nên cũng được loại khỏi manifest để tránh vòng tham chiếu. MP4/WAV/H264/cache không được commit.
