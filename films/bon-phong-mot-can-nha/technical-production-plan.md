# Kế hoạch kỹ thuật và trạng thái runtime

Shared runtime Phase02 có registry/paper/layered rig/action math/camera/compiler/audio/capture/finish/media checks. Migration command chỉ biết hai phim cũ; dùng film-local adapter mới gọi APIs đó. Không copy engine, không sửa vendor, không chạy server historical. Node24, FFmpeg/ffprobe có sẵn; Python default3.9 không tomllib, TOML đã parse bằng Python3.13. Bảy local roles/config syntax PASS, native agent execution NOT_AVAILABLE trong tool surface này.

Narrative profile1.1.0 + cinematic-story1.0.0 + film profile1.0.0 được resolve/freeze trước assets. CANDIDATE không tự là human acceptance. Voice đã chọn có provenance riêng. Existing library là catalog, chưa asset promotion; dùng primitives phù hợp.

Capture input closure: source/units/authorization/profile, adapter+assets+motion+HTML, vendor harness/lib/offline Three, shared runtime, WAVs/measured timeline/subtitle. Browser evaluator deterministic frame absolute, camera không đổi world. Shots captured individually với exclusive writer, receipts và verified prefix. Không retry REQUESTING/UNKNOWN hoặc partial capture chưa reconcile. Media trong film/media/pilot-r1 Git-ignored, quyền ghi đã probe.

Validation phải có frame/PTS/endpoints/full decode/decoded PCM/SRT/hash và contact oracle thực. Benchmark chỉ từ lần chạy này. Không lấy test phim khác làm G2/G3 mới. Bản software adapter có scenario/oracle và receipt theo engineering quality trước claim behavior verified.

Current limits: chưa frame timeline/measured voice, chưa visual samples, chưa independent film reviewer/native dispatch. Những mục này phải cập nhật bằng evidence, không gán PASS từ kế hoạch.
