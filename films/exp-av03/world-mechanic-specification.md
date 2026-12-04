# Blue-surface travel — local world specification

Ngày 03/12/2026. SOURCE CANON: whale ở blue stripe P02; red ribbon chạm nhưng fails P07; không đi qua white wool P08; blue scarf tiếp xúc cho crossing P09; white page margin chặn P10; scarf chạm painted wave cho dive P11; ocean/ship sống P12. Đây là fictional observations, không physical facts.

**Reasonable adaptation interpretation:** continuity of a connected blue route giải thích các transitions đã thấy; giữ body/eye/fin identity khi crossing. **Unspecified:** mọi shade blue có được không, air gaps nhỏ bao nhiêu, paint khô/ướt, whale có thể rời trang quay lại thế nào, scale bên trong sách là bao nhiêu. Không cần giải quyết những điều này để dựng đúng đoạn; không invent thêm world bible.

Entry: whale đang ở local supported blue surface; valid endpoints trong scope là sock stripe/scarf/painted wave. Invalid examples: red ribbon, white sock wool, white page margin. Connection: end scarf chạm actual blue region; white margin được phủ trước dive. Transition: tail và nose có thể ở hai representations nhưng chỉ một whale; không clone, teleport hoặc require water poured by Etta. Scale: tiny whale giữ các đặc điểm, huge circle là quỹ đạo; apparent distance trong ocean có thể đổi, không tự phóng body lớn.

Proposed production solutions (HYPOTHESIS): continuous card/mask representation theo một path identity; hoặc film-local mesh states có overlap; layered waves/ship rocking có thể thay fluid simulation nếu còn đọc ra biển sống. Không chọn implementation thay production owner. Nếu một phương án chỉ cho blob fade-out/fade-in và biển tĩnh, không đạt research promise.

Accessibility proposal: giữ red/blue/white source colors; dùng boundary edge, weave so với paint, eye-line, motion halt và repeated contact để cung cấp redundant cues. Không tuyên bố texture là điều kiện magic hoặc cần phát sáng blue như luật mới. Grayscale review là diagnostic clarity, không validation cho mọi dạng khó phân biệt màu. Palette candidate của channel không được recolor red ribbon hoặc blue route.

[State transition data](world-state-transitions.json) là story-state diagram, không runtime engine. Các blocked attempts phải giữ state; only connected route advances.

```mermaid
stateDiagram-v2
 SOCK_BLUE --> SOCK_BLUE: red contact blocked
 SOCK_BLUE --> SOCK_BLUE: white wool boundary
 SOCK_BLUE --> SCARF_BLUE: blue scarf touches stripe
 SCARF_BLUE --> SCARF_BLUE: white page margin blocks
 SCARF_BLUE --> SCARF_BLUE: W6 route ready; scarf touches painted blue, whale stays on scarf
 SCARF_BLUE --> CROSSING: W7 whale nose enters painted wave; tail remains wool
 CROSSING --> OCEAN_ENTERED: W7 same whale completes dive
 OCEAN_ENTERED --> OCEAN_ALIVE: W8 waves and ship respond
```

W7 chứa hai bước liên tiếp: crossing với tail/nose trên hai bề mặt, rồi dive hoàn tất. W8 entry đã ở trong biển; chỉ environment response/circle diễn ra tại W8. State diagram là semantic register, không một event dive thứ hai hoặc runtime timeline.
