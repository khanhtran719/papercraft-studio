# Production efficiency — số đo thực

| Pilot | Frames / shots | Capture wall | Post wall | Capture frames/s |
|---|---:|---:|---:|---:|
| validation-retail | 1422 / 5 | 60.62s | 25.18s | 23.46 |
| nguoi-viet-phan-tiep-theo | 1057 / 8 | 47.37s | 17.58s | 22.31 |

Số liệu gốc và phương pháp: production-metrics.json. Capture wall gồm khởi động browser, rendered contacts, seek, encoding và receipts; không phải GPU-only fps. Post gồm mix/mux và real decode/content checks. Hai baseline có capture wall lần lượt 70,87s và 54,76s; môi trường/load chưa kiểm soát nên không tuyên bố speedup.

Tái sử dụng 31 cue WAV, không request voice mới. 13 module shared được thực thi mỗi migration; actions.mjs mới có unit coverage, chưa thay toàn choreography trong hai pilot. Không promote asset nào thành library canonical. Hai ensemble cũ được giữ ở film-local, tránh lẫn asset với primitive.

Hai failed office attempts và một lần trích review frames lỗi được giữ; runtime-r3 đạt. Một evidence verification bị timeout mặc định 60s sau khi retail đã qua; xác minh process đã dừng trước retry 180s. Đây là chi phí integration, không che bằng số đo render tốt nhất.

Active pre-production/asset/animation/camera/review time, tokens/cost, aggregate CPU/RAM: NOT_MEASURED. Không suy từ mtime/commit time. Source bytes/physical lines chỉ là inventory; không dùng làm % semantic duplication.
