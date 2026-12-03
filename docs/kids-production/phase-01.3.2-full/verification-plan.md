# Full portfolio — kiểm tra theo rủi ro

Scope mới được user giao: full AV01, AV02, AV03; không mở lại ledger Part1/Part2. Coordinator sở hữu pipeline/state; ba execution riêng chỉ author source được giao, không là independent reviewer.

Rủi ro MEDIUM: file-local motion/contact và adapter capture có thể xuất phim sai, overwrite delivery hoặc tiêu tốn tài nguyên. Không thay runtime/vendor/global config, không publication. Human effort UNKNOWN.

|ID|Bất biến / failure|Oracle độc lập|Kiểm tra|
|---|---|---|---|
|P1|Mỗi operation có identity; failure vẫn tính; không retry outcome UNKNOWN|exclusive file creation + start/end ledger; fixture unfinished operation|pipeline unit/integration|
|P2|Không vượt allocation, không nhiều capture writer|authorization ceiling + flock; concurrent subprocess fixture|pipeline checks|
|P3|Input đã freeze không drift|SHA256 source/art/profile/runtime/timeline trước/sau; modified fixture|runtime manifest checks + production receipts|
|P4|Không normalize foley thưa thành tiếng đập lớn|gain=0; measured PCM peak; source events|audio tests + actual listening còn riêng|
|P5|Đúng duration/frame/PTS/audio endpoint và dialogue|frozen source, rational frame arithmetic, measured PCM, FFmpeg decode|shared media validator trên từng output mới|
|V1|Giữ identity, contact trước đổi owner, không xuyên giày/jump tay|perimeter mesh/polygon và actual rig anchors; old defect reproduction|film numeric tests + browser mesh preflight|
|V2|Causal order và all A1–A10/E1–E7/W1–W8 hiện rõ|frozen adaptation; actual frames; temporal AV observation|scope ghi rõ, không suy numeric thành AV|

G1/G2/G3/G4 báo riêng. G2 thiếu FULL_AV observation hoặc còn material blocker vẫn HOLD; không fabricate PASS để chạy full production. Source preparation tiếp tục trong quyền đã giao. Reader protocol cần hai người thật; AI không thay được.
