# validation

Ranh giới: kiểm contracts/freshness/gates; không chứng nhận nghệ thuật. Executable validator được bổ sung ở Phase 01.5.

Implémentation Phase 01: studio.py (stdlib). `python3 scripts/studio.py init films/<slug>` après new_film; `check`, `resume`, `impact --changed artifact-id` đọc state/files. `check --previous <saved-state.json>` valide transitions. Pas de mutation/retry/dispatch caché. Hashes/refs ne prouvent ni art ni identité réelle.
