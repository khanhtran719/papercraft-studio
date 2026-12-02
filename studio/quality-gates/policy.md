# Gate policy và enforcement

G1 checks: source_fidelity, coverage, visual_treatment, visual_bible, storyboard, continuity, constraints, design_review; targets gồm source/cinematic/visual_bible/narration/editing/technical. Full-film cần full-film detail; representative chỉ đủ sample.

G2 checks: actual_video, actual_audio, meaningful_action, representative_transition, continuity, voice_review, cinematic_review, input_manifest; targets phải có pilot/audio/input_manifest. Có file media không chứng minh review; evidence author chịu scope/method.

G3: frame_coverage, pts, audio_sync, full_decode, source_fidelity, subtitle_coverage, determinism, delivery_integrity; delivery/timeline current. Chưa có provider/render thì NOT_RUN, không dùng plan thay media.

G4: human_acceptance + independent_review records current delivery; actor user designated + external provenance; reviewer execution receipt khác owner/context. Tên actor là contract, không authentication. Không có independent runtime thì chỉ handover COMPLETE_WITH_LIMITATIONS cho foundation, không G4 PASS phim.

Validators chỉ kiểm fields/hash/refs/contradictions/claims. `quality.evaluate_review` không tự tạo score; bắt score actual từ plan, thiếu evidence, stale targets và blocking findings bị score che. Authenticity/sức thuyết phục do reviewer/người dùng đánh giá.

## Prerequisite scope và source classification

F13/F14 enforcement theo production-state/cinematic contracts: G1 phủ scope đang sản xuất; G2 representative chỉ làm tiền đề full-film khi G3 có policy gắn current G2 evidence. G3/G4 cùng scope và delivery; classification review là current G1 target, không phải lời ghi chú không kiểm. Chưa có review omissions thì fail closed, kể cả cached G1 HOLD trước đây vẫn tồn tại. Thêm metadata đúng nguồn không tự đổi gate HOLD thành PASS.
