# Handoff review — hai pilot runtime-r4

Chưa có reviewer thực thi. Đây là task input chuẩn bị sẵn, không phải review receipt hoặc human acceptance. Producer: primary /root. Reviewer cần identity/context khác và tự đọc artifacts; không chỉ duyệt kết luận của producer.

## validation-retail

Scope `sequence:r-open`, 1422 frames @30 FPS (47.400 s); MP4 SHA-256 `eb1ccbc29e13f92095ef4ea158a7c7d3334ac3756f8f550c03ee09103747e70b`.

[MP4](../../../films/validation-retail/runtime-pilot/media/runtime-r4/segments/pilot.mp4), [subtitle](../../../films/validation-retail/runtime-pilot/media/runtime-r4/subtitle.srt), [timeline](../../../films/validation-retail/runtime-pilot/media/runtime-r4/timeline.json), [contact sheet](../../../films/validation-retail/runtime-pilot/media/runtime-r4/review/contact-sheet.jpg), [poses](../../../films/validation-retail/runtime-pilot/media/runtime-r4/review/pose-sequence.jpg), [cuts](../../../films/validation-retail/runtime-pilot/media/runtime-r4/review/cut-boundaries.jpg). Nguồn: [excerpt](../../../films/validation-retail/pilot/source-excerpt.txt); adapter: [source](../../../films/validation-retail/runtime-pilot/scene.js).

## nguoi-viet-phan-tiep-theo

Scope `sequence:n014-mentor`, 1057 frames @30 FPS (35.233 s); MP4 SHA-256 `b17d198aa6f77c5a8e851c32a915af4cf41cef8911834ffd8e8d3ea4fe204971`.

[MP4](../../../films/nguoi-viet-phan-tiep-theo/runtime-pilot/media/runtime-r4/segments/pilot.mp4), [subtitle](../../../films/nguoi-viet-phan-tiep-theo/runtime-pilot/media/runtime-r4/subtitle.srt), [timeline](../../../films/nguoi-viet-phan-tiep-theo/runtime-pilot/media/runtime-r4/timeline.json), [contact sheet](../../../films/nguoi-viet-phan-tiep-theo/runtime-pilot/media/runtime-r4/review/contact-sheet.jpg), [poses](../../../films/nguoi-viet-phan-tiep-theo/runtime-pilot/media/runtime-r4/review/pose-sequence.jpg), [cuts](../../../films/nguoi-viet-phan-tiep-theo/runtime-pilot/media/runtime-r4/review/cut-boundaries.jpg). Nguồn: [excerpt](../../../films/nguoi-viet-phan-tiep-theo/pilot/source-excerpt.txt); adapter: [source](../../../films/nguoi-viet-phan-tiep-theo/runtime-pilot/scene.js).

## Công việc cần thực hiện

1. Kiểm hash media/input manifests với delivery-manifest.json. Xem/nghe mỗi MP4 trọn một lượt ở 1× có tiếng; ghi khoảng thời gian đã thực sự xem/nghe, thiết bị/method và interruptions nếu có.
2. Retail: đọc không gian ở shot đầu; rear orientation, lấy/trao túi 17.1–22.5 s; biểu cảm/điện thoại và nhịp cuối 30.7–47.4 s. Office: reach/hold 9.4–12.67 s, withdraw 16.67–17.47 s, quan hệ hai nhân vật và payoff cuối.
3. Đối chiếu source/cues với hình, contact/eyeline/screen direction, camera, match on action, biểu cảm, narration clarity, phrase pauses, music/ambience/SFX và emotional progression. Technical pixel equality không tự chứng minh các tiêu chí này.
4. Trả findings có locator/time/frame/severity, evidence và requested revision; chấm rubric chỉ category có evidence. Ghi actor/context, input hashes và verdict theo scope. Chỉ người dùng mới chấp nhận delivery; review không thay G4.

Các media links là file local trên máy này, chưa được upload hoặc đóng ZIP. Không cần render lại nếu hashes vẫn đúng; nếu source/code/manifest đổi thì recheck phụ thuộc. Kids và Phase 03 không nằm trong task review này.
