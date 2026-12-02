# Phase 01.8 — findings và phạm vi sửa

Baseline: 96fd716549a73a6997bf3a227e3d9be0c879cd59. Coordinator-direct; chưa có reviewer độc lập.

| ID | Disposition | Bằng chứng / sửa |
|---|---|---|
| F01 | CONFIRMED | Valid G4 fixture pass, nhưng đổi delivery human, bỏ delivery reviewer, sai film/revision/scope/source vẫn pass baseline. `regression-red.txt`. Bổ sung binding mỗi PASS gate và buộc cả hai acceptance vào cùng delivery G3. |
| F02 | CONFIRMED | Đảo danh sách cues vẫn đủ coverage; baseline không reject. Bổ sung thứ tự line_start của flattened source units. Không tự sắp lại nguồn. |
| F03 | CONFIRMED | UNKNOWN/REJECTED/giá trị tùy ý/missing có thể vào stage B; APPROVED không có provenance vẫn pass. PENDING đã bị chặn đúng ở baseline. Bổ sung enum + provenance source snapshot và pilot authority tách full-film. |
| F04 | CONFIRMED — production design gap | Các trường axis/eyeline của năm shots chỉ là prose; Phase 01 đã công khai đây là design. Cụ thể hóa bằng camera/pose/contact data trong pilot, không mở rộng engine. |
| F05 | CONFIRMED — evidence gap | Không có historical measured orchestration telemetry. Thời gian subagent/overhead NOT_AVAILABLE vì không dispatch. Chỉ ghi wall-time các job chạy thật từ lượt này; không tính khoảng handoff là active work. |

Risk MEDIUM: validator là contract tác giả local, không phải cơ chế xác thực danh tính hay permission OS.

| Scenario | Invariant | Oracle | Check |
|---|---|---|---|
| F01 | Không tái sử dụng PASS khác film/revision/scope/source/delivery | User mission yêu cầu cùng delivery | Negative mutations + valid fixture |
| F02 | Lời đọc giữ thứ tự nguồn | line_start của frozen source | Đảo hai cues |
| F03 | Fail closed, authority pilot không cấp full-film | Explicit user scope + exact source hash | Unknown/missing/rejected/stale provenance; positive pilot/full-film |

55 Python tests passed sau sửa (`regression-green.txt`). Red có một test positive pilot mới lỗi do policy cũ chặn PENDING; đó là yêu cầu mở rộng phạm vi rõ, không phải bằng chứng bypass của baseline. Historical Phase 01 evidence giữ nguyên, không tái tuyên bố current.
