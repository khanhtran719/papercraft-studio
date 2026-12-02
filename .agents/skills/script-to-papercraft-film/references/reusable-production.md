# Tái sử dụng asset, camera và diễn xuất

Đọc khi bắt đầu phim/sequence mới, đổi nhân vật/bối cảnh hoặc tái sử dụng cách dựng đã kiểm. Quyết định của người dùng: chọn **dùng lại / biến thể / tạo mới** theo kịch bản; giữ chất lượng của mẫu phù hợp. Kỹ thuật có thể dùng chung, artwork và lựa chọn đạo diễn thuộc câu chuyện.

## Chọn tài sản theo nội dung

| Lựa chọn | Khi phù hợp | Cần ghi và kiểm |
| --- | --- | --- |
| Dùng lại | Cùng identity, địa điểm hoặc loại đạo cụ; thiết kế và rig còn đáp ứng góc quay/hành động mới | Asset ID/version, provenance/hash, dependency, instance state riêng; thử bố cục/contact trong shot mới |
| Tạo biến thể | Cùng người đổi trang phục/tuổi; cùng nơi đổi thời điểm, ánh sáng, cách bố trí; đạo cụ đổi trạng thái | Parent asset/version và variant ID riêng; phần thay đổi, lý do truyện, preview phạm vi thay đổi; giữ baseline |
| Tạo mới | Người mới cần identity riêng, địa điểm mới có bố cục khác, hoặc hình dáng/phong cách/hành động vượt khả năng asset cũ | Thiết kế từ brief; có thể dùng chung rig/primitives/material tools phù hợp nhưng cần artwork/identity riêng |

Ghi lựa chọn, lý do và phần cần kiểm vào asset plan hoặc registries hiện có; không bắt tạo thêm tài liệu trùng lặp. Nhân vật mới có thể cùng cấu trúc rig, nhưng phải đọc ra là người mới. Cùng bối cảnh đổi ngày có thể dùng variant lighting/layout; một tiệm bánh không mặc nhiên dùng nguyên văn phòng đã có. Nếu câu chuyện cần rig khác, chọn hoặc điều chỉnh rig trong phạm vi phim trước khi cân nhắc helper dùng chung.

Asset mới/biến thể cần preview trước animation nặng: character sheet gồm các hướng thực sự sẽ quay (có mặt sau nếu quay lưng), environment preview có camera chủ chốt, test card vật liệu/ánh sáng hoặc pose contact. Kiểm hình thực, sửa lỗi rồi tiếp tục trong phạm vi được giao; bước kiểm nội bộ không tự tạo yêu cầu duyệt của người dùng. Asset dùng lại cũng cần kiểm sau khi đổi blocking: hình đúng ở phim trước chưa chứng minh layout mới đúng.

Dùng [registry/rig/runtime](../../../../runtime/README.md) và pinned Papercraft; đặt adapter/artwork riêng trong `films/<slug>/`. Import factory phù hợp và freeze dependency hash khi reuse film-owned assets. Ghi rõ factory còn phụ thuộc phim cũ; kiểm side effects trước import. Giữ film baseline, không sửa source lịch sử để phục vụ phim mới. Promotion theo [library contract](../../../../library/README.md), sau bằng chứng sử dụng phù hợp; feedback về một clip không tự promote cả thư viện.

## Mẫu diễn xuất và dựng nối để áp dụng lại

1. **Thiết kế beat trước camera.** Xác định ý định → chuẩn bị → hành động → contact → phản ứng → settle. Mỗi góc máy cần làm rõ thông tin/hành động/cảm xúc; khóa máy khi hữu ích, không lặp zoom để thay diễn xuất.
2. **Một world state và action clock.** Tạo instances một lần cho sequence. Evaluate pose/owner/prop từ frame tuyệt đối và run start; camera chọn góc nhìn cùng trạng thái đó. Tránh khởi động lại hành động theo shot start. Shared easing/math dùng cho đường chuyển động có chủ đích; chọn nhịp theo diễn xuất và narration của phim mới.
3. **Camera và cut có động cơ.** Khai trục hành động, phía camera, eyeline, entry/exit pose. Khi cắt giữa động tác, frame cuối shot A và frame đầu shot B phải thuộc cùng run tiến triển. Dùng phản ứng hoặc thông tin mới để chọn góc tiếp; không áp cố định hai shot hay một kiểu shot cho mọi beat.
4. **Contact theo world anchors.** Tính đích tay/vật trong world, đổi sang local của rig sau khi cập nhật transform; dùng offset của rig thực đang dùng. Kiểm actual rendered hand anchors và reach limits, ownership event chỉ một owner. Di chuyển laptop/quầy/đạo cụ thì kiểm cả vật lân cận và che khuất, không chỉ khoảng cách tay.
5. **Kiểm trước và sau encode.** Unit/contract checks theo landmark của hành động mới; seek đảo thứ tự, frame trước/tại/sau cut/contact, camera bounds. Test card phải cho thấy tay và phản ứng đủ rõ. Sau encode xem pose sheet/cut boundaries và clip 1× khi có khả năng; ghi đúng phạm vi đã nhìn/nghe và feedback người dùng.
6. **Capture và edit trên lưới frame.** Freeze source/profile/scope/revision, timeline và diagnostics. Dùng shared capture/harness hiện hành, ranges [start,end), giữ receipts từng segment. Concat theo N/F, kiểm frame count/PTS/full decode và frame quanh nối. Với concat stream-copy, đối chiếu decoded frame hashes của segment và output là phép kiểm mạnh cho thứ tự/hụt frame. Khi re-encode/effect làm đổi pixels, dùng kiểm timing/content phù hợp thay vì đòi hash pixels bằng nhau.

Narration thực đo mới khóa timeline có lời. Silent visual probe được có timing thử riêng với nhãn rõ; không dùng nó thay pilot có âm thanh hoặc ép voice vừa clip mẫu. Chi tiết capture/recovery/audio ở [capture và QA](capture-and-qa.md); ambiguous job phải kiểm outcome trước retry. Một đoạn chậm chưa đủ chứng minh cần viết framework mới.

## Mẫu đã được người dùng đánh giá tốt

[11:20 — r3](../../../../films/muoi-mot-hai-muoi-probe/README.md), 8 giây silent, được người dùng chấp nhận hướng hình và nhận xét camera/dựng nối/animation mượt. [Quyết định có quote và delivery hash](../../../../docs/phase-02/workflow-check/reference-decision.json) xác định đúng scope; [technical QA](../../../../docs/phase-02/workflow-check/probe-technical-qa.json) và [report](../../../../docs/phase-02/workflow-check/probe-report.md) là evidence của revision đó. Feedback mới không viết lại receipt lịch sử và không bổ sung audio/independent review chưa có.

| Cần học lại phần nào | Source có sẵn |
| --- | --- |
| Reuse factory, thay screen, dời props trong adapter | [assets.js](../../../../films/muoi-mot-hai-muoi-probe/assets.js) |
| Absolute action clock, pose và camera tách trách nhiệm | [motion.mjs](../../../../films/muoi-mot-hai-muoi-probe/motion.mjs), [scene.js](../../../../films/muoi-mot-hai-muoi-probe/scene.js) |
| Shot motivation, trục và cut giữa hành động | [storyboard](../../../../films/muoi-mot-hai-muoi-probe/storyboard.md), [timeline](../../../../films/muoi-mot-hai-muoi-probe/timeline.json) |
| Landmark/seek và boundary checks | [check-motion.mjs](../../../../films/muoi-mot-hai-muoi-probe/check-motion.mjs), [verification plan](../../../../films/muoi-mot-hai-muoi-probe/verification-plan.md) |
| Adapter silent quanh capture chung, receipts và decode | [production.py](../../../../films/muoi-mot-hai-muoi-probe/production.py) |

Mẫu có release f90–130 và cut f105 trên cùng action clock; đó là ví dụ, không là preset thời gian. `.06` hand offset, camera tọa độ, 240 frame/30 FPS, palette, Minh/office và các ngưỡng test chỉ thuộc thiết kế mẫu. Chọn dữ liệu/expected outcomes mới từ kịch bản và rig của phim mới. Đọc README trước khi chạy adapter: lệnh của mẫu render lại chính mẫu, không tạo phim khác. `new_film.py` tạo dossier; phim khác vẫn cần entrypoint/adapter của mình.

Lỗi reuse đã gặp: dời laptop sang trước Minh làm sổ cũ chồng dưới laptop dù numeric hand contact đạt. R3 sửa vị trí sổ/bút trong adapter, không sửa factory gốc. Vì vậy kiểm ảnh sau thay blocking là bước có giá trị riêng, không thể thay bằng contact tests.
