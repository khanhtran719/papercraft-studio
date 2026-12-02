# Narrative voice skill — 2026-12-02

Scope: package existing LucyLab CLI as a project-local skill; record user-selected Narrative voice in channel profile, preserve other channels and historical pilot snapshots. No TTS calls, new render, token storage or CLI behavior changes. Skill content routes token renewal, unknown request outcomes, measured timing and sample cache reuse.

Risk MEDIUM for behavior-affecting channel config: accidental cross-channel default, false film approval, invalid profile provenance or silently reusing old narration evidence. Keep channel status CANDIDATE; the accepted item is voice choice only.

| ID | Invariant / failure | Technique / independent oracle | Check |
|---|---|---|---|
| S1 | New Narrative resolves inherit approved ID, Kids keeps own value | Actual profile CLI, user-provided voice ID and Kids null voice | python |
| S2 | New profile is not film approval and changes audio dependency | Resolver and frozen pilot snapshots, impact must mark narration STALE | python |
| S3 | Voice override remains explicit; unannounced swap rejected | Negative override contract, explicit alternate allowed by schema | python |
| S4 | Provenance source exists/hash matches, no secret/placeholder/missing routing links | Package + local link/YAML/TOML checks; source files | package, packaging |

Tests for profile behavior first, then config change. Skill prompt/format checks are static, not actual agent dispatch. Existing live WAVs remain evidence of the previous trial; user's present message accepts voice selection, not whole film quality.
