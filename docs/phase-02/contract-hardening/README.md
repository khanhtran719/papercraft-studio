# F13/F14 — sửa contract và kiểm chứng

**F13 và F14: CONFIRMED → FIXED_TESTED.** Người dùng đã cho phép triển khai lại; làm trực tiếp main. Hai test gốc thực sự FAIL trước sửa (ContractError không được ném), nay đều PASS. [RED evidence](red-evidence.json), [log](red-tests.txt), [scenario matrix](plan.md), [current receipts](evidence.json), [validator result](validation.json), [kết quả](results.json).

F13: G1 phủ scope production; G2 không mở rộng phạm vi; G3/G4 cùng active scope/delivery. G2 đại diện cho full-film cần G3 pilot_prerequisite gắn source/revision/scope/evidence hashes/targets và lý do. Scoped revision hợp lệ được phép dùng design cùng sequence; không ép mọi G1 thành full-film. Unknown sequence không được tự coi là covered.

F14: source units mặc định phải đọc. Bỏ cue do đổi nhãn heading/framing không còn được chấp nhận. Classification review cần source/unit snapshot hashes, actor/context/provenance và decision enum. Nonspoken cần exclusion; visual-only cần beat có biểu đạt hình. G1 phải target current classification artifact. Hash/actor string không chứng minh review đúng về ngữ nghĩa hoặc reviewer thực.

Kết quả: **114 Python tests (17 tests mới), 7 original contract probes, 7 Node runtime tests**, package/provenance và real CLI compatibility đều PASS. Official evidence validator PASS cho current code/data hashes. Node count ở đây là lượt targeted 7 tests; không ghi lượt 42 historical tests trước thành lượt chạy mới.

Lịch sử thực thi: lượt Python đầu trả exit 1, nhưng receipt chỉ giữ số test và đã lược thông tin lỗi; chưa xác định được nguyên nhân. Chạy chẩn đoán trực tiếp và chạy lại qua evidence runner đều đạt 114 test, không thay code giữa các lượt. Hai receipt FAIL/PASS vẫn được giữ trong evidence.json với cùng input hashes; không kết luận nguyên nhân hay tuyên bố đã sửa một lỗi thoáng qua chưa tái hiện.

Hai dossiers retail/transport được thêm source-classification metadata; production-state revision 1 giữ nguyên byte trong history/, revision 2 giữ source PENDING và G1 HOLD. 22 title/subtitle/disclaimer units được coordinator đối chiếu và ghi self-review; không thay source.txt, cinematic, cues hoặc existing artifacts. Không tự ghi human/source acceptance.

**Render evidence:** runtime-r3 và historical MP4 vẫn đúng hash cũ. Manifest r3 conservative chứa studio.py nên bị stale sau bản sửa; kiểm tra thực xác nhận từ chối đúng file. Evidence/runtime manifest ở milestone 7d71371 là snapshot lịch sử, không current renderer verification. Không sửa hash/receipt cũ, không rerender hoặc chấm lại hình/tiếng trong bước này.

Review là coordinator-direct/self-review; không có native subagent dispatch khả dụng hoặc review độc lập mới. Phạm vi đã đóng là hai contract defects, không chất lượng điện ảnh. Full-speed AV, independent review và Kids production vẫn còn; toàn Phase 02 PARTIAL.

Code/tests/contracts/dossier metadata đã commit tại `45c02f19e1e769eb1d4242794971f69c24bcbd57`. Xem [commit và phạm vi bàn giao](commits.md).
