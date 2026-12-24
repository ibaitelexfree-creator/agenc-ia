# DEVELOP SUPABASE MIGRATION COLLISION FORENSIC AUDIT

**Project:** Getxo Bela Eskola (`agenc-ia` / `apps/getxobelaeskola-web`)  
**Target DEVELOP Project:** `wdxdxwwnvaekpttvchpy`  
**Forbidden Production Project:** `xbledhifomblirxurtyv`  
**Final Decision:** **BLOCKED / REQUIRES REMEDIATION** (Migration application is **NOT** authorized technically until duplicate timestamps are resolved)

---

## 1. Executive Summary

- **Total Migration Files Inspected:** **121** (`supabase/migrations/`)
- **Duplicate Timestamp Groups:** **8**
- **Total Affected Files:** **41**
- **Empty Files:** **0** (all 41 files contain active SQL)
- **Supabase CLI Behaviour:** `supabase_migrations.schema_migrations` uses `version text PRIMARY KEY` (the timestamp prefix). It **cannot** record multiple files with the same `version`—`supabase db push` will fail on duplicate primary key `schema_migrations_pkey` (or reject duplicate versions upfront).
- **Global Readiness:** **Ready only after remediation** (assigning unique timestamps to the 33 colliding duplicate files, or consolidating/re-timestamping them in a dedicated remediation PR).

---

## 2. Exhaustive Collision Group Inventory (8 Groups, 41 Files)

| Timestamp Group | Files | Total Size | Classification | Notes |
|---|---:|---:|---|---|
| `20240101000003` | 2 | 12,605 B | `CLI-INCOMPATIBLE` / `REQUIRES REMEDIATION` | Disjoint tables (`academia_fase3_evaluacion` vs `fix_phase2_rls`) |
| `20240101000004` | 2 | 14,050 B | `CLI-INCOMPATIBLE` / `REQUIRES REMEDIATION` | `progreso_academico_recalculo` + `update_evaluaciones_schema` |
| `20240101000032` | 2 | 17,905 B | `CLI-INCOMPATIBLE` / `REQUIRES REMEDIATION` | `refactor_progress_calculation` + `support_specific_level_badges` |
| `20240101000050` | 2 | 4,004 B | `CLI-INCOMPATIBLE` / `REQUIRES REMEDIATION` | `fix_boats_schema` + `premium_stripe_audit` |
| `20240523000000` | 13 | 75,595 B | `CLI-INCOMPATIBLE` / `REQUIRES REMEDIATION` | 13 feature migrations (`add_badges`, `add_onboarding`, `add_ripa_quiz`, `bitacora_multimedia`, `create_instructor_feedback`, `create_user_devices`, `gamification_badges`, `interactive_missions`, `iot_wind`, `multiplayer_regatta`, `srs_system`, `study_planner`, `update_bitacora_logbook`) |
| `20260219000000` | 2 | 13,409 B | `CLI-INCOMPATIBLE` / `REQUIRES REMEDIATION` | `fix_habilidades_slugs` + `fix_recursive_unlock_bug` |
| `20260222` | 14 | 31,454 B | `CLI-INCOMPATIBLE` / `REQUIRES REMEDIATION` | 8-digit prefix; 14 files (`add_bitacora_photos`, `add_image_to_bonos`, `gis_logbook`, `leaderboard`, `leaderboard_system`, `mochila_dudas`, `mochila_errores`, `module_qa_system`, `peer_review_system`, `regatta_multiplayer`, `semantic_cache`, `srs_system`, `study_planner`, `token_metering`) |
| `20260222000000` | 4 | 16,953 B | `CLI-INCOMPATIBLE` / `REQUIRES REMEDIATION` | `atomic_course_registration`, `create_bitacora_rutas`, `create_forum_tables`, `multi_tenancy` |

---

## 3. Remediation Plan (Do Not Execute Without Authorization)

1. **Preserve Production History:** Never alter timestamps of migrations already applied to production without coordinating `supabase_migrations.schema_migrations` on production—or, for DEVELOP-first remediation, assign unique 14-digit timestamps (`YYYYMMDDHHMMSS`) to the 33 colliding files in lexicographical order so every file has a unique `version`.
2. **Verify Freshness of `wdxdxwwnvaekpttvchpy`:** Confirm `public` schema has 0 user tables before pushing.
3. **Dry-Run Push:** After timestamp remediation, run `supabase db push --dry-run` against `wdxdxwwnvaekpttvchpy`.
