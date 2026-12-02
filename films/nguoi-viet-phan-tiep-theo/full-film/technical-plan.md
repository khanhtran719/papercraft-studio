# Capture và bàn giao

Adapter `production.py` gọi shared runtime capture/finish, localhost và offline imports. Media ở `../media/full-r1/`; source, manifests nhỏ và receipt kiểm chứng vào Git. Không upload, không dùng thư mục Documents/iCloud, không sửa pilot hoặc source ví dụ lịch sử.

Freeze đầu vào trước capture, mỗi shot có range/hash/bytes và receipt; kiểm input freshness trước và sau postproduction. Không overwrite revision đã có. Khi process chưa rõ kết quả, poll session và đối chiếu artifacts trước retry. Dùng `--resume` chỉ sau reconciliation. Bốn r1 preview đã có delivery; không chạy lại prepare/finish cùng revision.

Kiểm: source slices/casting/order; WAV measured/tail; toàn 29.122 frame state hữu hạn và seek; actual browser hand anchors, prop owner; từng video frame PTS; full decode; AAC/PCM correlation và tail; nội dung/thời gian mọi subtitle. `review_media.py` so từng decoded frame của MP4 ghép với segment và trích shot/cut/1-second stills. Still review không là playback review.

Trước render dài: hoàn tất review pilot có tiếng tại 1× và reconcile G1/G2 đúng input. Không suy PASS từ file tồn tại hoặc từ khen preview lịch sử. Independent reviewer hiện chưa có execution; report self-review. G4 chỉ ghi khi user chấp nhận đúng delivery hash.

Lệnh môi trường đã có: `/Users/trankhanh/Movies/Papercraft/work/venv/bin/python`. Luôn workdir tuyệt đối repo. Helper checks: `python3 -m unittest discover -s tests -v`, `python3 scripts/check_package.py`, evidence validator trong expert-orchestration. Không cài thêm dependency.

Full render chưa chạy. Khi đủ gate: prepare/capture/finish scope full với revision mới thích hợp; kiểm disk trước prepare. Shared finish đặt tên `segments/pilot.mp4`; bàn giao full phải có alias/tên rõ ràng và hash trùng. Cần đóng gói source/storyboard/timeline/SRT/contact/report/delivery manifest; chưa gọi source archive hiện tại là media-complete.
