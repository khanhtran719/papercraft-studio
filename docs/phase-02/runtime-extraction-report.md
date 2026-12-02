# Runtime extraction đã triển khai

13 shared modules chạy trong cả hai migration: profiles/resolver; assets/paper + registry; characters/layered-rig; animation/math; camera/shot; timeline/compiler; audio/production; capture/session + receipts + driver + finish; validation/media. actions.mjs có reach/ownership tests, chưa được gọi thay toàn film choreography.

Đã bỏ trách nhiệm lặp ở hai đường mới: dựng card/folded box/labels và seed order; two-arm pose solver; interpolation/camera application; measured PCM/SRT/mix; capture/receipts/concat/mux/verification. Historical implementations giữ nguyên làm oracle, vì vậy repository tổng thể vẫn chứa code trùng có chủ đích.

Film-local còn: silhouette và trang phục, set dressing, props/screen artwork, pose intents, camera motivation, source-unit selection và contact thresholds. Tách thêm chúng lúc này sẽ kéo quyết định sáng tạo vào runtime và không có use case được chứng minh. Không copy xưởng may để tạo phim mới.

Rig chỉ phục vụ layered humanoid đã chạy. Camera limit checker chưa tự áp toàn profile. Snapshot consumer áp palette và bind hash; chưa hỗ trợ mọi creative field tự động. Xem runtime/README.md cho API và recovery limits.
