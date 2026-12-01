# Ranh giới runtime

Phase 01 chỉ triển khai validation cục bộ. Các folder còn lại mô tả module dự kiến, chưa có shared renderer. Dùng pinned Papercraft/templates/lib và per-film adapters ở bước production tương lai; không chuyển source lịch sử vào engine mới.

Input tương lai: asset registry + measured frame timeline + continuous action runs. Output tương lai: deterministic frames/audio receipts. Authoring estimates không là frame timeline. Dependency direction: film → runtime/vendor; library chứa dữ liệu có provenance; studio contracts không import renderer.
