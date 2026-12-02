# Shared runtime migration — runtime-r3

Additive adapter của nguoi-viet-phan-tiep-theo; giữ nguyên historical source/media. Đã chạy shared primitives/registry/rig, motion/camera, compiler/PCM/mix và capture/verification ở 1920×1080, 30 FPS.

Toàn bộ 1057 decoded frames khớp pixel bản cũ trên máy này. Source, measured cues, subtitle, voice/mix/master PCM giữ nguyên. Profile chỉ điều khiển năm màu chính; scene art/lighting/blocking vẫn film-local. Không suy cross-machine equality hoặc human acceptance.

Media local: `media/runtime-r3/segments/pilot.mp4`; QA/manifest/receipts cùng folder. Timeline/subtitle ở `media/runtime-r3/`; encoded keyframes/contact sheet/cut boundaries/pose sequence ở `media/runtime-r3/review-v2/`. Tài sản/history không đổi.

Cách chạy: [runtime](../../../runtime/README.md). Evidence: [migration](../../../docs/phase-02/migration-report.md). G4 chưa tự ghi nhận; Kids production hoãn.
