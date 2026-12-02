# Phase 01.8 — findings và phạm vi sửa

Baseline: 96fd716549a73a6997bf3a227e3d9be0c879cd59. Production coordinator-direct; independent engineering review và recheck qua fresh Codex CLI contexts được thực thi trong follow-up r3.

| ID | Disposition | Bằng chứng / sửa |
|---|---|---|
| F01 | CONFIRMED | Valid G4 fixture pass, nhưng đổi delivery human, bỏ delivery reviewer, sai film/revision/scope/source vẫn pass baseline. `regression-red.txt`. Bổ sung binding mỗi PASS gate và buộc cả hai acceptance vào cùng delivery G3. |
| F02 | CONFIRMED | Đảo danh sách cues vẫn đủ coverage; baseline không reject. Bổ sung thứ tự line_start của flattened source units. Không tự sắp lại nguồn. |
| F03 | CONFIRMED | UNKNOWN/REJECTED/giá trị tùy ý/missing có thể vào stage B; APPROVED không có provenance vẫn pass. PENDING đã bị chặn đúng ở baseline. Bổ sung enum + provenance source snapshot và pilot authority tách full-film. |
| F04 | CONFIRMED — production design gap | Các trường axis/eyeline của năm shots chỉ là prose; Phase 01 đã công khai đây là design. Cụ thể hóa bằng camera/pose/contact data trong pilot, không mở rộng engine. |
| F05 | CONFIRMED — evidence gap | Không có historical measured orchestration telemetry. Historical agent/overhead NOT_AVAILABLE; r3 đã có actual CLI invocation và `/usr/bin/time` cho recheck, nhưng chưa tách được orchestration overhead. Chỉ ghi wall-time các job chạy thật từ lượt này; không tính khoảng handoff là active work. |

Risk MEDIUM: validator là contract tác giả local, không phải cơ chế xác thực danh tính hay permission OS.

| Scenario | Invariant | Oracle | Check |
|---|---|---|---|
| F01 | Không tái sử dụng PASS khác film/revision/scope/source/delivery | User mission yêu cầu cùng delivery | Negative mutations + valid fixture |
| F02 | Lời đọc giữ thứ tự nguồn | line_start của frozen source | Đảo hai cues |
| F03 | Fail closed, authority pilot không cấp full-film | Explicit user scope + exact source hash | Unknown/missing/rejected/stale provenance; positive pilot/full-film |

55 Python tests passed sau sửa (`regression-green.txt`). Red có một test positive pilot mới lỗi do policy cũ chặn PENDING; đó là yêu cầu mở rộng phạm vi rõ, không phải bằng chứng bypass của baseline. Historical Phase 01 evidence giữ nguyên, không tái tuyên bố current.

## Follow-up r3 — independent findings

| ID | Disposition | Reproduction và sửa |
|---|---|---|
| F03-R1 | CONFIRMED → CLOSED trong recheck | Stage A + G1–G4 PASS vượt source authority. Negative test fail với UNKNOWN/PENDING/REJECTED/APPROVED trước sửa. Buộc stage không được đứng trước passed gate; fixture final chuyển sang D với approved provenance. |
| F01-R1 | CONFIRMED → CLOSED trong recheck | G3 scope pilot + G4 full-film cùng delivery vẫn pass. Buộc G4 scope bằng G3. Regression negative fail trước sửa, pass sau sửa. |

[Raw independent review](revision-followup/independent-engineering.md), [recheck](revision-followup/independent-engineering-recheck.md), [red](revision-followup/engineering-red.txt), [green](revision-followup/engineering-green.txt). Coordinator chạy **57 Python tests trên filesystem thật**; reviewer chạy riêng 11 test bodies và 428 probes với fixture RAM do sandbox read-only. Hai phạm vi này không được trộn thành một lần chạy. Không phát hiện regression có tác động trong phạm vi recheck. Reviewer không thấy launcher receipt; identity của fresh process được ghi riêng trong agent-execution-evidence.json, không sửa raw report.


## R5 current-delivery independent review

R5-01 MINOR — **CONFIRMED bằng code inspection**, chưa mutation-reproduce: render.py ghi browser checks thiếu input-manifest hash, verify_delivery.py không reject stale anchor receipt theo hash/frame set. Reviewer tự đối chiếu 259 current samples với evaluator, không thấy stale data. **DISCLOSED**, không sửa helper trong lượt đóng gói; không gọi đây là regression/mutation proof hoặc lỗi picture hiện tại. [Raw review](revision-r5/independent-review.md), [resolution](revision-r5/resolution.md). Full-AV C05 vẫn là evidence gap. F05 có thêm process telemetry r5, orchestration-only overhead chưa đo được.
