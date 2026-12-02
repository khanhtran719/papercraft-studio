# Migration hai reference pilots

Revision runtime-r3; source/artwork/camera/clock và baseline media không đổi. Shared runtime chạy thực ở cả hai phim.

- [validation-retail MP4](/Users/trankhanh/MyFolder/Tools/papercraft-studio/films/validation-retail/runtime-pilot/media/runtime-r3/segments/pilot.mp4) — 47.400000s, SHA-256 `eb1ccbc29e13f92095ef4ea158a7c7d3334ac3756f8f550c03ee09103747e70b`.
- [nguoi-viet-phan-tiep-theo MP4](/Users/trankhanh/MyFolder/Tools/papercraft-studio/films/nguoi-viet-phan-tiep-theo/runtime-pilot/media/runtime-r3/segments/pilot.mp4) — 35.233333s, SHA-256 `b17d198aa6f77c5a8e851c32a915af4cf41cef8911834ffd8e8d3ea4fe204971`.

Bằng chứng đọc lại: migration-verification.json. 2.479/2.479 decoded video frames exact; cùng chiều/fps/PTS/subtitle, source/cue order và PCM voice/mix/master exact. FFmpeg full decode đạt; AAC tương quan từng channel >0,9999 với master. Contact tests dùng world anchors thật: retail 218 samples (196 owner contact), office 280 samples; error dưới 1e-6 units.

Compare script cũ có 48 raster comparisons (boards + film samples) exact; hiện đã bổ sung full decoded-frame equality. Frame hash là pixel equivalence, không là MP4 byte equality: metadata/title/revision khác có thể đổi file hash.

`runtime-pilot/production.py` sở hữu source scope/contact oracle; scene/assets/motion giữ blocking và artwork. `scripts/render_runtime_pilot.py` nối shared compiler/audio/capture/post. Chỉ hỗ trợ hai adapter minh chứng, chưa phải một lệnh dựng mọi kịch bản.

Encoded contact sheets/pose sequences đã xem bằng image tool. Full real-speed audiovisual review chưa thực hiện; independent reviewer chưa có. Không ghi nhận human acceptance từ phản hồi bản cũ.
