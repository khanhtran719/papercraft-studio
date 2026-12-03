# Phase 01.3.2A — readiness delivery

## Executive summary

Profile blocker5–7 đã giải quyết bằng OptionA tối thiểu; không đổi audience/safety/schema hoặc renderer. Ba frozen handoffs tiếp nhận được với exact Git/byte bindings. Có hai visual directions/four actual still studies, AV01 asset/capability matrix và standalone production plan. Full production/technical motion trials chưa thực hiện. Human acceptance **PENDING**. [Independent review](independent-readiness-review.md) đã hoàn tất trong context mới: no material findings trên supplied code/docs/4PNG; không independent test rerun hoặc actual motion review.

## Baseline và code

Production baseline thực: `218bb073622bed1ac55f0418fac874036efd70f1` trên local main. Audit `cf2b17a8b62283ef07d1683fef8a932f4c3b776b` và closing `ac52167cb780cc5d13bfd8fe1cbb274bd558656a` có local/ancestor, không nằm trong advertised remote main `e33e4c9debf86d5f9364786a4b588db61d67293f`. Ahead26/behind0 lúc intake; không upstream drift bị nhập. KAL local/remote clean tại `953888f3f4a8b16de459935e8ef7d916e9c67c83`; source `96f40e42764f4a06d4bdb8ab2b5626c16bd4de0c`. [Baseline record](production-baseline.json), [sync assessment](repository-sync-assessment.md).

[Closing environment](evidence/closing-environment.json) xác nhận remote main không đổi, KAL vẫn sạch/pinned; interpreter static dùng Playwright1.60.0/Pillow11.3.0/numpy2.0.2 đã cài. 38/38 KAL-audited files khớp baseline trước sửa. Trong2A chỉ resolver và creative-profile contract trong inventory thay đổi có chủ đích; không claim38/38 vẫn nguyên sau fix. Những runtime capability conclusions cũ phải đọc cùng current gap matrix; source code không thành successful performance.

Thay đổi: `runtime/profiles/resolver.py` hỗ trợ interval2–10 vượt primary band; band chứa min_age, exact5–7 giữ nguyên. Resolver1.1.0 đọc1.0.0/1.1.0 snapshots cùng schema hash, old values/origins/locks/layers/status giữ nguyên; re-resolve đổi metadata/hash. `runtime/validation/kids_intake.py` và `scripts/validate_kids_handoff.py` thêm read-only pinned intake, không integration platform. Tests cover boundaries/compatibility/denials; không runtime engine/scene/audio changes.

## Các quyết định sản xuất

|Câu hỏi|Kết luận / artifact sử dụng|
|---|---|
|Profile solution và alternatives?|[OptionA](profile-resolution-report.md), min/max exact, primary guidance không upper bound. B/schema split chưa consumer; C/bypass không có architecture support. Candidate content hash `7bc1632bc9ba66115067a677b68099d1b1d6ad8190ba8559ed166c2c9ea77178`.|
|Existing profiles/Narrative?|Same values/locks/provenance tested; metadata version/hash đổi khi re-resolve; historical snapshots untouched. Không full-film pixel equivalence.|
|Handoff compatible?|Integrity/direct provenance PASS cho3packages/81files; creative concepts cần mapping, beat≠shot, approval giữ nguyên. [Mapping](handoff-compatibility-report.md).|
|Cần shared runtime mới?|Chưa có evidence cần engine extension. Film-local4leg rig/support/cloth/leaf và adapter trước; optional-subtitle finish path cần bounded check sau.|
|Narrative/Kids khác ở đâu?|[Channel/format/film/assets/guidance](channel-architecture-assessment.md), chung technical helpers; không reuse Narrative voice/palette/acting mặc định.|
|Visual hướng nào?|[A storybook / B miniature](kids-visual-direction.md). Đề nghị A cho clarity/knowledge gap; art/species vẫn user chọn; B có style-lock disposition cần làm nếu chọn.|
|Characters/props?|[Asset plan](AV01-character-and-asset-plan.md): Clover2leg/reach/gaze/crouch/fold ears, tortoise4leg/shell/head/jaw; cloth,basket,lettuce,cups,plate,sandwiches,jug,daisies,stool.|
|Actual blockers / film-local feasibility?|[Capability matrix](AV01-capability-gap-analysis.md): support/contact,4leg turn,visible bite/reveal,nonverbal mux. Film-local feasible nhưng chưa matching performance proof.|
|Hai microtrials?|[MT1 shell/cloth/support; MT2 leaf/bite/reveal](AV01-technical-trial-proposal.md), mỗi≤8s; đề xuất, chưa chạy.|
|Plan khả thi?|[Standalone A1–A10 plan](AV01-production-plan.md) có cause/knowledge/prop continuity, sound/review/unload. Feasible có điều kiện;56s estimate, chưa frame lock.|
|Resource cap?|Lượt2B đề xuất2human active-hours/90agent-minutes/30render-minutes/2GiB,2trials×2versions,no paid. Portfolio8/8/10+4 unapproved.|

## Verification và giới hạn

[Regression report](regression-test-report.md):169Python tests,7Node tests PASS; focused22profile/15intake, real profile CLI và pinned KAL CLI PASS; package check PASS. Executable evidence validator run/check PASS trên78scope inputs. Những checks này bảo vệ behavior/fixtures liệt kê, không prove actual AV01 animation, safety perception, rights hoặc child audience response. Four stills có browser/finite-geometry receipts và đã mở xem. [Risk register](risk-and-findings-register.md) giữ contact/audio/art/approval unknowns.

## Verdict và gates

|Phạm vi|Verdict|Điều kiện / giới hạn|
|---|---|---|
|Production Environment|CONDITIONAL|Local baseline/tools verified; remote chưa có local commits, không tự sync|
|Kids Profile Resolution|RESOLVED|Exact5–7 candidate; không production approval|
|Handoff Compatibility|CONDITIONAL COMPATIBILITY|Pinned integrity PASS; assets/adapter/creative performance còn việc|
|Narrative Regression Status|PASS WITH DECLARED COVERAGE|Existing automated fixtures, không historical rerender|
|AV01 Production Readiness|CONDITIONAL READY|Đủ để duyệt preproduction/trials, chưa đủ full production|
|Readiness for Phase01.3.2B|CONDITIONAL GO|User cần chấp nhận scope/art/cap; NOT_AUTHORIZED hiện tại|

G-A baseline/drift recorded; G-B profile resolved; G-C integrity/mapping/authority recorded; G-D classified gaps + bounded proposals; G-E selectable stills/character/plan với limitations; G-F executed regression. G-G **PENDING**. G-A–F là readiness evidence theo scope, không full production gates G2/G3/G4 đã đạt. [2B proposed brief](phase-01.3.2B-execution-brief.md) chưa được thực thi.

## Delivery revision

Branch `codex/kids-readiness-0132a`. Exact baseline dossier commit `79911dc0d001c97eecb0c3fabd6f2e041912d521`; implementation commit `96d15471eef6ab4e360be00c5bb1eb776c9e1c57`; code/docs revision đã independent review `ad963939b16d46616e5c04c52ced2d92110713dd`. [Delivery manifest](evidence/delivery-manifest.json) ghi exact byte hashes/changed-files của final artifacts; commit chứa closing report/manifest được ghi ở lời bàn giao và lấy bằng `git rev-parse HEAD` trên branch này, tránh tự hash commit vào chính nó. Không push, merge, KAL writes hoặc unrelated commits. Changed scope: profile resolver/contract/tests; new intake CLI/module/tests/schema fixture; readiness dossier/evidence/stills. Dừng để người dùng nghiệm thu; không bắt đầu2B/full animation.
