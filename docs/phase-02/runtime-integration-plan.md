# Shared runtime — kiểm chứng tích hợp

Risk HIGH: migration có thể làm sai frame/action, đổi lời/âm thanh hoặc ghi đè historical media. Triển khai trực tiếp main; không sửa validator F13/F14 đã bị từ chối.

| ID | Invariant / failure | Oracle / boundary | Check |
|---|---|---|---|
| R1 | Absolute action clock, identity, prop/camera xuyên cuts | Every-frame historical evaluator; exact browser rasters | Node migration + browser comparison |
| R2 | Đúng âm thanh, không chỉ đúng duration | PCM waveform so với decoded AAC; sai tần số/silent phải bị từ chối | FFmpeg integration |
| R3 | Segment/current inputs/ordered frames phải cùng revision | Mutation receipts, content hashes, exact ranges | Receipt tests + fresh renders |
| R4 | Không overwrite / job trùng; không tự dùng partial | Exclusive output/lock; resume chỉ verified prefix, orphan bị chặn | Recovery/concurrency tests |
| R5 | Narration giữ nguyên cues, measured samples và pauses | Historical cue/timeline/subtitle/PCM exact | Pilot adapter regression |
| R6 | Decode, PTS và subtitle sau mux | Real FFprobe/FFmpeg, expected frames/words | Media integration + delivery QA |

Coordinator-direct/self-review. Không có native agent dispatch trong tools được expose. Chưa independent review hoặc full-speed audiovisual/human acceptance. New media trong films/*/runtime-pilot/media/, Git ignored.
