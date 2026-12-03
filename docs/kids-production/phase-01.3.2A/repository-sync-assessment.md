# Baseline và đồng bộ repository

Read-only remote query ngày 03/12/2026: `git ls-remote --heads origin`. Production local tại `/Users/trankhanh/MyFolder/Tools/papercraft-studio`, branch ban đầu `main`, HEAD `218bb073622bed1ac55f0418fac874036efd70f1`. Origin `https://github.com/khanhtran719/papercraft-studio.git`; remote main thực tế `e33e4c9debf86d5f9364786a4b588db61d67293f`. Local ahead 26, behind 0; chỉ một remote branch main. Working tree ban đầu sạch, không untracked hoặc unrelated dirty changes.

`cf2b17a8b62283ef07d1683fef8a932f4c3b776b` và `ac52167cb780cc5d13bfd8fe1cbb274bd558656a` tồn tại local, là ancestors của local HEAD, không reachable từ remote main được quảng bá. Không thể suy sự tồn tại object trên server ngoài advertised refs. Baseline thật là local `218bb07…`, không lấy GitHub main thiếu runtime Phase02 làm production baseline.

38/38 hashes mà KAL audit vẫn nguyên tại baseline, gồm profiles, renderer helpers, rig, timeline/audio/capture, workflow và tests. Commit `218bb07…` đóng công việc phim Narrative full sáu chương vốn đang dirty tại closing check KAL; không phải kids production. Danh sách commits unpublished và exact hashes tại [production-baseline.json](production-baseline.json). Sau phase này resolver/contract thay có chủ đích, tách khỏi drift upstream chưa giải thích.

Kids local `/Users/trankhanh/MyFolder/labs/kids-animation-lab`: local main = remote main = `953888f3f4a8b16de459935e8ef7d916e9c67c83`, sạch. Source story commit riêng `96f40e42764f4a06d4bdb8ab2b5626c16bd4de0c`; không checkout edition mới hoặc sửa repo đó.

## Phương án đồng bộ để người dùng quyết định sau

Làm readiness trên branch `codex/kids-readiness-0132a` xuất phát local HEAD; commits chỉ phạm vi task. Không push/merge trong phase. Nếu muốn publish branch sau, push branch chứa cả 26 prerequisite commits rồi review tập trung các commit readiness. Không cherry-pick riêng profile/intake lên remote cũ thiếu Phase02. Nếu muốn main đồng bộ: review 26 unpublished commits + readiness, kiểm remote lại, fast-forward khi phù hợp; không force/rebase/unrelated merge. Proposal này chưa được execute.
