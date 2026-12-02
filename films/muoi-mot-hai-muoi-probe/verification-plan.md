# Verification plan — r1

Risk MEDIUM: scene mới có thể reset pose tại cut hoặc sai contact dù renderer chạy. Phạm vi film-local; không thay runtime/vendor. Không có network/TTS/voice integration.

| ID | Invariant/failure | Oracle độc lập | Check |
|---|---|---|---|
| S1 | Source u004 giữ byte/text; một narrator cue, không thoại giả | dòng 7 nguồn full, hash initializer | check-probe.py |
| S2 | Một action clock; contact trước release; settle đúng mốc | storyboard f48/90/130/140/190, keyboard world anchors | check-motion.mjs + browser actual anchors |
| S3 | Cut f104/105 không reset actor/prop; seek đảo thứ tự giống | world state trước/sau; max 0.04 world units/frame; pixel repeat | motion + capture |
| S4 | 240 frames, 1080p30, không audio; concat không bỏ/nhân frame | arithmetic 8*30; decoded frame hashes từng segment nối theo thứ tự | production.py finish + verify |
| S5 | Refuse overwrite/stale source | shared capture binding/receipts; initializer existing-folder negative path | check-probe.py + shared tests |

Unit tests mới dùng independent authored landmarks; chưa có baseline scene nên không gọi missing import là bug reproduced. Cần unit và browser boundary checks; static review không thay playback. Executable evidence dùng verify-evidence.py, full project suite và package checker sau khi source ổn định.
