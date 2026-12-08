# Thực hành sáng tạo theo công đoạn

## Art & visual bible

Chọn silhouette, palette, thickness/roughness giấy, scale, spatial anchors, light direction và độ tương phản đủ đọc subject. Bản vẽ nhân vật có front/profile/hand contact limits; aging/costume là variants cùng ID. Thiết kế nghề qua đạo cụ và thao tác, không logo stereotype. Ví dụ shop: kệ thấp thấy eyeline, lối đi đủ để hai người trao hàng; truck: cabin/door anchors nhất quán. Asset requirements khai reusable/new/unknown, license/provenance và test cần chạy trước promotion.

### Bối cảnh theo góc máy

Thiết kế không gian đủ chiều sâu và có sinh hoạt phù hợp câu chuyện trong toàn bộ vùng camera sẽ nhìn thấy. Một góc chính đẹp chưa đủ nếu góc xéo lộ bên phòng chưa dựng, mép tường kết thúc trên nền rỗng, hoặc khoảng sàn quá lớn không mang thông tin. Khi lập environment/camera plan, ghi phần tiền cảnh, trung cảnh, hậu cảnh và các vùng sẽ được lộ ra khi pan, dolly hoặc đổi góc.

- Hoàn chỉnh cấu trúc không gian trước: tường bên, góc phòng, cửa, hành lang hoặc phần tiếp nối hợp lý. Sau đó bố trí cụm bàn/kệ, đồ nghề, cây, lớp công trình xa qua cửa sổ hay nhân vật nền (NPC) theo địa điểm và thời điểm. Đây là các lựa chọn theo cảnh, không yêu cầu mọi cảnh có đủ chúng.
- Ví dụ văn phòng nhìn xéo sang trái: có thể thấy khu bàn khác, đồng nghiệp đang làm việc, cửa sang phòng kế bên hoặc phố/công trình ngoài cửa sổ; tránh để phần đó chỉ còn một mặt sàn trống vì set chưa được dựng tới.
- Mật độ phải giúp đọc không gian và nghề nghiệp. NPC có hành động nhỏ, giữ vị trí/trạng thái xuyên cut; đồ vật và chuyển động nền không che mặt, tay, đạo cụ quan trọng hoặc tranh sự chú ý với beat chính. Không thêm sự kiện hay vai trò làm đổi nội dung nguồn chỉ để lấp nền. Khoảng trống phục vụ cô lập nhân vật, lối đi, eyeline hoặc tiêu đề vẫn được giữ, có lý do trong shot plan.
- Trước render dài, kiểm ảnh ở đầu/giữa/cuối đường camera và vị trí nhìn xéo hoặc lộ mép set nhiều nhất; xem cả chuyển động liên tục để phát hiện vùng rỗng chỉ ló ra giữa các samples. Dùng đúng khung hình đầu ra. Ghi shot/frame có vấn đề, bổ sung môi trường hoặc chỉnh framing nếu vẫn giữ mục đích shot, rồi kiểm lại phần bị ảnh hưởng. Sau encode, đối chiếu lại các góc đó trong video đã xuất.

Tiêu chí: không có vùng trống lớn ngoài chủ đích hoặc mép set lộ do thiếu bối cảnh trong các góc đã kiểm; chủ thể và hành động chính vẫn nổi bật. Không dùng số lượng asset/NPC hay một tỷ lệ lấp đầy cố định làm bằng chứng đạt. Preview chưa bao phủ góc nào phải ghi rõ giới hạn đó.

## Performance

Với mỗi beat chọn intent và visible decision. Chia preparation → action → contact → reaction → settle; key poses diễn giải được khi tắt camera move. Sự do dự: tay gần vật rồi dừng, gaze chuyển trước thân; không dùng rung toàn người. Action-run clock xuyên cut, transfer event duy nhất. Khuôn mặt nhân vật ở cảnh cận cần đủ chiều sâu biểu cảm (mũi 3D, đốm sáng mắt, ánh nhìn 2 trục theo vật thể, chớp mắt tự nhiên, mí nheo suy tư, lông mày bất đối xứng và 5 khẩu hình giấy thay thế gồm `neutral`/`smile`/`talk` hé ngang gọn/`concern`/`pursed`); đạo cụ kể chuyện có chữ thật và bám sát bàn tay khi sử dụng. Kế hoạch không chứng minh reach/penetration đã đúng; phải kiểm pose/clip ở production.

## Narration và sound

Đọc ngôi hai như dẫn người nghe vào quyết định, tránh đọc số dồn dập. Cues theo cụm nghĩa; giữ bản gốc và pronunciation layer riêng. Khoảng thở sau hệ quả tài chính khác nhịp đối thoại ngắn; sample thật quyết định. Giữ room tone qua shot, âm thao tác chỉ nhấn lúc cần; nhạc không ra lệnh cảm xúc hoặc che chữ. License/nguồn âm là artifact. Xem reference narration/audio của entrypoint để đo và mix.

## Editing

Mỗi cut giải quyết information hoặc emotional change. J/L cuts dùng để kéo continuity qua không gian, không che jump nguồn. Long-form cần mật độ thông tin thay đổi theo câu chuyện: thao tác nghề, reaction và khoảng tĩnh xen kiến thức; không đổi góc theo bộ đếm và tránh nhiều shot liên tiếp từ cùng một phía gây cảm giác dính thành một shot dài. Mở đầu và chuyển chương ưu tiên typography mờ từ từ trực tiếp trên nền 3D đang chuyển động chậm (dolly cận chi tiết nghề / crane reveal / nền 3D dịu tối, vẽ bằng WebGL `CanvasTexture` gắn camera để tương thích WebCodecs), tránh slide 2D phẳng tĩnh hoặc chớp lộ cảnh 3D giữa các thẻ. Review các sequence liên tục ở real speed và chỗ đã sửa, không chỉ contact sheet.

## Render

Reuse vendor capture/template và per-film source phù hợp. Frame timeline chỉ sau measured audio; manifests khóa inputs/versions/seeds. Benchmark thực trước ước lượng; không dùng duration phim trước làm chuẩn. Phase 01 không cài renderer hoặc phát triển engine.
