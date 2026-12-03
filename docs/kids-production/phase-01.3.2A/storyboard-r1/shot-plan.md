# AV01 — đề xuất coverage và nối hành động

Một sequence tại cùng garden/path, không time jump. A/C1 r5 là working candidate để hình dung, chưa quyết định official direction/species. `storyboard.json` giữ A1–A10 và source paragraphs; 16 panels là các key poses, **không phải 16 shots**. S01–S08 là nhóm coverage đề xuất, không lock số cut. Các nhóm S01–S04 có thể giữ cùng master wide để bảo toàn comedy; S05/S06/S07 là inserts/reaction framing có lý do riêng; S08 quay lại wide.

## Trục, thông tin và camera

Trục chính chạy dọc đường qua vùng picnic; camera ở phía trước đường (+z) xuyên sequence. Rùa/rau là nguyên nhân chuyển động. Camera khóa trong các đoạn đuổi/vòng để người xem thấy bàn thật sự di chuyển; không orbit camera thay object rotation. Không đảo trục khi ghế quay về. Cắt vào bite/foot contact chỉ khi event đủ rõ và giữ cùng thời điểm hành động; sau insert trở lại trạng thái tiếp nối, không reset.

|Nhóm|Panels / beats|Mục đích và framing|Điều kiện nối|
|---|---|---|---|
|S01|B01–B04 / A1–A3|Master wide cho hoa, giỏ, mép khăn và hai lần dời ghế; gaze Clover cao hơn head cue.|Cốc ở trên khăn; basket theo tay kể cả khi cầm ghế; table theo rau qua cả lượt đi/về.|
|S02|B05 / A4|Quiet stop và reaction pair; hiện dùng master, có thể thêm low audience-only eye insert khi animatic.|Không cut thành eyeline match giữa Clover và rùa: Clover chưa nhìn thấy mắt dưới khăn.|
|S03|B06–B07 / A5–A6|Thấy giỏ sau lưng và face-turn; giữ không gian vòng; sau đặt giỏ dành pause cho khoanh tay/gật.|Basket chỉ chuyển hand → shell sau contact. Table dừng vì food target ở trên mai, không do bị ghì.|
|S04|B08–B09 / A7–A8|Causal view cho mũi vươn không tới và plate rời tay. Giữ đọc vòng cốc → sandwich → hoa.|Rotation thuộc cùng shell/cargo, ghế world-fixed. B09 chỉ là một trạng thái trong vòng, mũi tên không chứng minh thứ tự theo thời gian.|
|S05|B10 / A8|Insert vào lá ở mép giỏ và miệng để không bỏ mất bite interpretation.|Clover vẫn theo đĩa ngoài trọng tâm. Leaf basket → mouth phải có tip/contact thấy được; không dùng crunch thay hình.|
|S06|B11 / A9|Low detail để foot contact là nguyên nhân Clover đổi gaze.|Chạm nhẹ rồi dừng, không painful stomp. Không full reveal trước trigger này.|
|S07|B12–B13 / A9–A10|Hạ framing theo Clover cúi xuống; nối face → picnic → ears cover face. B13 hiện trở về wide cho silhouette.|Bốn chân/đầu cùng một body, cùng leaf từ B10. Có thể giữ thấp lâu hơn khi kiểm crouch/ears production.|
|S08|B14–B16 / A10|Wide cho giỏ xuống cỏ, rồi từng picnic prop, khăn cuối cùng; end state rùa không mang tải.|Không cắt để đồ tự biến mất. Khăn sau cùng để riêng trên cỏ, không dựng lại picnic P15.|

## Các chuyển trạng thái bắt buộc

|Event|Trước → sau|Source / panel đại diện|Coverage còn cần trong animatic/motion|
|---|---|---|---|
|Basket set-down|Clover hand → shell|A6 / B07|Tay chạm/nhả, không giỏ nhân đôi hoặc nhảy vị trí.|
|Loose leaf tip + bite|Basket → tortoise mouth|A8 / B10|Lá nghiêng khỏi mép, bắt mép, lá ở miệng; bó rau còn giỏ. B10 là key pose sau contact, chưa là bằng chứng whole event.|
|Gentle foot contact|No contact → contact → stop|A9 / B11|Giữ support, không xuyên/đè chân; look-down xảy ra sau contact.|
|Basket unload|Shell → Clover hand → grass|A10 / B14|Không nhảy thẳng từ mai xuống cỏ; rùa quay hướng rau sau đặt.|
|Cup unload|Shell → Clover hand → grass|A10 / B15 endpoint|Hai cups vẫn đủ; phải có transfer riêng khi dựng.|
|Plate unload|Shell → Clover hand → grass|A10 / B15 endpoint|Sandwiches theo plate.|
|Jug unload|Shell → Clover hand → grass|A10 / B15 endpoint|Daisies theo jug.|
|Cloth unload last|Shell → Clover hand → grass|A10 / B16 endpoint|Sau tất cả props; không giật/giữ rùa, không nhầm thành picnic đã sắp lại.|

Các owner fields trong JSON là **authored states**, không kết quả contact solver. B03/B04/B06 là key positions với mũi tên, chưa chứng minh đường đi hoặc trạng thái trung gian. Thứ tự A8 và ba transfer B15 phải được mở ra trong animatic; không lấy bảng này làm bằng chứng đã diễn đủ hành động.

## Nhịp đề xuất

Giữ estimates của frozen adaptation: A1 4s, A2 4s, A3 6s, A4 5s, A5 7s, A6 4s, A7 5s, A8 7s, A9 6s, A10 8s, tổng khoảng 56s. Không gán frame ranges; không chia đều thời gian cho 16 ảnh. A3 cần đủ hai lượt, A6 cần pause false success, A9 cần gaze recognition, A10 cần đủ transfer. Nếu không đủ, đề xuất retime sau animatic thay vì bỏ event hoặc tăng tốc tùy tiện.

AV01 nonverbal: không narration, dialogue hoặc context card trong phim. Chữ/mũi tên trên boards là ghi chú production. Audio intent giữ ở package: shuffle, soft cup rattle, leaf rustle/crunch sau visible bite, khoảng yên khi stop/recognition; chưa tạo hoặc kiểm audio.

## Giới hạn để bàn giao

Đây là layout/pose proposal bằng art sculptures kế thừa, chưa production rigs. Gaze/reach/crouch, bốn chân cùng đọc ở reveal, leaf grip, cup/body contact và continuity xuyên chuyển động cần kiểm ở trial sau. Không claim G1 whole-film, G2/G3, child validation hoặc art/production approval. Independent review của readiness trước đây không bao phủ storyboard này. Không thêm P15–P17, không thay canon, không full animation.
