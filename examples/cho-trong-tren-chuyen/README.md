# Ví dụ: Chỗ trống trên chuyền

Source chọn lọc của bản dựng 2, commit `4dca3593304d7038a70c2cd4eda5deab6cb57a8d`. Người dùng đánh giá phim “tạm ổn” và dùng quy trình làm nền cho studio này. Đây là một ví dụ kể chuyện kinh tế xưởng may, không phải template nội dung cho mọi phim.

## Trạng thái và phạm vi

Bản phim đã bàn giao trước khi đóng gói: 1920×1080/30 FPS, 39.667 frames, 1.322,233333 giây (22:02.233), 10 chương, 206 đoạn, 516 cues và 291 shots. SHA-256 final: `92802bcba8e6d371508103832a57e91ad69402b05c4df5937aec9afe13696b36`.

Đây là số liệu lịch sử từ [technical evaluation](source/cut2/technical-evaluation.txt), không phải kết quả render lại ở project này. Toàn bộ source được sao chép theo manifest ở project root; việc kiểm tra đóng gói chỉ xác minh file nguồn và logic có thể chạy, không lặp lại nghiệm thu media lịch sử.

Media gốc vẫn tại `/Users/trankhanh/Movies/Papercraft/outputs/cho-trong-tren-chuyen-assets/cut2/`. Không có video, audio WAV, keyframes, cache segment hay ZIP lớn trong ví dụ này. Source cần các media đầu vào và runtime phù hợp để tái render; đây không phải archive tự chứa đầy đủ media. Kịch bản gốc nằm ở [source/feature/source.txt](source/feature/source.txt).

## Tái dùng có chọn lọc

| Nhu cầu | Source |
| --- | --- |
| Registry và assets | `source/src/registry.js`, `characters.js`, `environment.js`, `props.js` |
| Trạng thái và không gian | `source/src/state.js`, `feature-sets.js`, `pose-math.js` |
| Diễn xuất và rig | `source/cut2/motion.js`, `rig.js` |
| Shot/camera/task time | `source/cut2/timeline.js`, `timeline.json` |
| Capture phân đoạn | `source/tools/feature_server.py`, `source/cut2/server.py`, `capture.js` |
| Ghép frame-exact và AAC | `source/cut2/finish.py`, `check_mux.py`, `check_boundary.py` |
| Voice/mix và review | `source/cut2/audio.py`, `mix.py`, `review.py`, `check_media.py` |

Đọc code trước reuse. Các script có `/opt/homebrew/bin/ffmpeg`, đường font/macOS, cache `/private/tmp/...`, output dựa vào thư mục cha và tác dụng phụ tạo thư mục ngay lúc import. `cut2/server.py` import `tools/feature_server.py`, file này lại import `tools/serve.py`. Không chạy server, audio, review hoặc delivery scripts trực tiếp trong ví dụ. Khi làm phim mới, chuyển cấu hình đường dẫn sang dự án phim, kiểm tra quyền và thay IDs/counts/rules riêng. Không sửa bản tham chiếu đã ghim.

Tests có thể chạy offline, không tạo media:

```sh
node --test examples/cho-trong-tren-chuyen/source/tests/*.test.mjs examples/cho-trong-tren-chuyen/source/cut2/acceptance.test.mjs
```

Giữ lại bài học: voice có khoảng nghỉ rõ, tiêu đề chương ngắn, nhiều bố cục và hành động nhân vật, task time không reset khi cut, video concat theo frame count và `movie_timescale=3000` cho cấu hình 30 FPS đã thử. Không giữ thành quy tắc chung: hệ số tăng tốc voice, độ dài pause cố định, headcount xưởng, số đoạn/cues/shots hay thời lượng 22 phút.

Giới hạn hình ảnh của bản tham chiếu: vẫn có vòng cử chỉ khoảng sáu giây, bố cục tái dùng, chưa có lip-sync hay choreography đi bộ mới. Quy trình tái sử dụng được không có nghĩa những giới hạn đó đã được khắc phục cho mọi kịch bản.
