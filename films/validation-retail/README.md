# Cửa hàng ở bên kia đường — pre-production validation

Nguồn 8 chương, 31 beats, 18 shots chi tiết trong 3 sequence. [Treatment](directorial-treatment.md), [visual bible](visual-bible.md), [shot list](shot-list.json), [continuity](continuity-ledger.json), [review](creative-review.md).

**Scope design PASS_WITH_NOTES; whole-film G1 HOLD. G2/G3/G4 NOT_RUN.** Không render, voice, independent review hoặc human acceptance mới. Script upstream G5 PENDING; original bytes/hash giữ trong source.txt và script-provenance.json.

Kiểm: `python3 scripts/studio.py check films/validation-retail` và `resume`. Hash checks là cơ học. Timing chưa đo. Source coverage đủ nhưng phần còn lại beat-level, cần storyboard tiếp trước whole-film production. Context snapshots giữ source of record read-only; không adapter integration.
