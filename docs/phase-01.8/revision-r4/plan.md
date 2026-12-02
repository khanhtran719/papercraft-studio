# R4 — sửa theo phản hồi người xem

Phạm vi: hướng thân, mặt sau/profile và eyeline của cùng registry; preview ngắn không narration. R3 bị từ chối, không có acceptance. Voice mới chưa có nguồn hợp lệ; sample Linh mộc chỉ dùng nhận diện giọng hiện tại. Giữ source và measured timeline r3 làm clock tạm để kiểm hình; chưa khóa timing cho giọng mới.

Risk MEDIUM: thay transform có thể gây tay rời đạo cụ, mirror mặt hoặc reset tại cut. Giữ nguyên single owner, absolute frame và source. Không sửa vendor/historical scene; không thêm engine.

| ID | Invariant / lỗi | Oracle độc lập | Check |
|---|---|---|---|
| FACE | Khách nhìn kệ khi lấy hàng; An nhìn Huyền từ ngoài | Vector từ vị trí nhân vật tới đối tượng trong source | Node heading assertions; rendered stills |
| TURN | Không nhảy hướng ở cut hoặc seek ngược | Giới hạn 0.18 rad/frame, cùng frame phải ra cùng pose | Node toàn timeline; browser repeat pixels |
| CONTACT | Tay giữ đúng quai sau xoay, một owner | World-space mesh hand và bag anchor trùng trong 0.065 unit | Browser sampled contacts; Node reach across every frame |
| BACK | Mặt sau không có mắt/miệng/cúc áo trước; profile không biến mất | Front/profile/rear character sheet từ rig thật | Browser screenshots + coordinator image inspection |
| CACHE | Chưa đổi voice/timeline khi thiếu nguồn voice | Audio hash/source unchanged | Input snapshot; new voice pipeline NOT_RUN |

Đây là self-review. Không suy kiểm ảnh tĩnh thành xem/nghe full-speed. Preview cục bộ dùng lại capture upstream. Chỉ render toàn sequence khi có giọng mới phù hợp và timeline đo lại.
