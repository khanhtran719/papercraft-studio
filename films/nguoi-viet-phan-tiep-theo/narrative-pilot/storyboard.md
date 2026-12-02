# Storyboard — n014-mentor / Narrative r1

Source C4 u063–u068 / L125–135, giữ nguyên. Minh áo xanh/kính, An áo vàng. Một office và laptop. Thời lượng theo measured PCM, không ép số giây.

| Shot / frames [start,end) | Mục đích / cues | Blocking và lý do cut |
|---|---|---|
| n014-mentor-s01 / [0,226) / Thiết lập | An đưa vấn đề trở lại; Minh còn tự tin / c0001–c0002 | Đặt cả hai cùng bàn, laptop thuộc An, office tháng 6. Cut theo thông tin kết quả test. |
| n014-mentor-s02 / [226,368) / Insert từ trên vai | Test qua nhưng An chưa hiểu / c0003 | Máy cao giữa hai vai, thấy nội dung màn hình tránh tóc che. Chưa dùng nhãn đã sửa xong. |
| n014-mentor-s03 / [368,425) / Insert tay | Minh đưa tay tới bàn phím / c0004 | Máy cao nhìn rõ tay, laptop và khoảng dừng; cắt ngay khi An phản ứng. |
| n014-mentor-s04 / [425,472) / Insert khác góc | An giữ và kéo máy về / c0005 | Cùng world/action clock với s03; laptop dịch 0.24 units, An không giao máy. |
| n014-mentor-s05 / [472,611) / Cận An | An xin được hướng dẫn / c0006–c0007 | Người học giữ quyền hành động; Minh nghe và dừng tay. Giữ khoảng thở thoại. |
| n014-mentor-s06 / [611,819) / Góc cao chung bàn | Minh rút tay, hai người lần theo dữ liệu / c0008–c0010 | Tay Minh nâng nhẹ và rút sang phía mình, settle trên mặt bàn; máy nhìn được trace/docs và tay, giữ action clock. |
| n014-mentor-s07 / [819,1003) / Cận Minh | Ngượng vì lời giải từng tự tin / c0011–c0012 | Máy khóa, face/eye/head tilt đọc được; không cười hoặc celebration. |
| n014-mentor-s08 / [1003,1366) / Trở về màn hình và tay | An chỉ được nơi kiểm nhưng việc vẫn mở / c0013–c0014 | Sau cận phản ứng Minh, cut về bằng chứng công việc vẫn mở; thấy màn hình và tay An giải thích, camera lùi nhẹ. |

Trục tương tác là Minh (x≈−1) → An (x=.65), laptop ở phía +z. Cảnh qua vai s02 thiết lập mặt sau; s03/04 nhìn cao xuống bàn là cutaway trung tính về trục. S05 trở về mặt trước An, s06 thấy cả hai rồi s07 face Minh. Không đảo trái/phải để giả động tác; camera chuyển nhưng actors/props không reset.

Camera entry/exit tọa độ và world entry/exit poses được xuất vào camera-timeline.json và pose-sequence.json. Left hand An luôn giữ anchor laptop; right hand Minh chỉ tiến gần rồi rút, không chuyển quyền sở hữu. R2 dùng góc cao ở s02/s06/s08 để thấy UI labels minh họa quá trình; ticket cuối vẫn mở. Các góc cao là cutaway trung tính trước khi về mặt trước ở s07; không đổi vị trí người để giả screen direction.

Fiction note giữ ở source/mô tả bàn giao. Đoạn này là trích sequence, không toàn bộ 6 chương.

Revision LucyLab: 14 WAV nguyên tốc độ, lead 24f, tail 36f; tổng 1366f = 45.533s. Khoảng nghỉ từng câu ghi trong timeline.json. Cắt trước câu kế 4 frames để hình dẫn lời; s03→s04 cắt giữa cùng run với động tác giữ máy phản ứng sau đó.

S08: An lần lượt chỉ màn hình, đặt tay tới vùng kiểm tra, mở tay giải thích nguyên nhân rồi hạ về trạng thái làm việc. Minh nghe và gật một lần; ticket vẫn mở. Các key lấy theo cue c0014, không reset theo camera. Các nhãn UI là hình minh họa, không nhận là phần mềm thật.

Camera-timeline và pose state của revision được xuất tại media/narrative-r1/preflight/; ảnh encoded tại media/narrative-r1/review/. Chưa có review toàn bộ ở tốc độ thực hoặc nghiệm thu revision này.
