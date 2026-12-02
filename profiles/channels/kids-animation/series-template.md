# Series layer — template, chưa canonical

Chuẩn bị layer kind=series với identity.series_id trùng id. Đặt series.canon_sha256 bằng hash canonical bible; series.character_ids là stable cast; series.design_version và series.voice_ids do upstream/approved voice resource xác định. Provenance source/sha256 bắt buộc có file thật. Không dùng placeholder hash trong production.

Kèm bible/ledger đã được phép: relationships, world facts, recurring locations, signature props, personality, music motifs, allowed costumes, episode entry/exit state và changes. Runtime tự khóa series values ở episode/scene. Revision canon cần version mới và impact; không dùng scene override.

Character continuity record: id, design_version, source/bible hash, front/rear/side reference, height/proportions, signature colors, voice provenance, personality, relationships, approved variants, episode-local state. Library promotion cần provenance/QA/compatibility/reuse evidence riêng.
