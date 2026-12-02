# Production profiles

Hai channel profiles CANDIDATE; chưa final-approved. Studio chỉ chứa kỹ thuật. Chọn channel/format tường minh, dùng CLI ở scripts/resolve_profile.py với một film layer. profiles/examples/ chứa cấu hình minh họa và adapter cho hai pilot, không cấp quyền render mới. kids-design-only không phải production fixture được duyệt.

Age bands là mẫu audience để đưa vào film values và khai overrides, không tự thêm layer vào hierarchy. Series layer tham chiếu canon upstream bằng hash; giữ recurring cast/design/voice ổn định. Không tạo channels/ hoặc catalog library khi chưa có dữ liệu vận hành.
