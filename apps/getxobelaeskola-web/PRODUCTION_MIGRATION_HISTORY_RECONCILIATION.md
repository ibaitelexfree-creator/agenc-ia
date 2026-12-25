# PRODUCTION MIGRATION HISTORY RECONCILIATION

**Project:** Getxo Bela Eskola (`agenc-ia` / `apps/getxobelaeskola-web`)  
**DEVELOP:** `wdxdxwwnvaekpttvchpy`  
**PRODUCTION:** `xbledhifomblirxurtyv`  
**Mode:** STRICTLY READ-ONLY  
**Final Decision:** **BLOCKED** (Critical production migration content remains `UNKNOWN`)

---

## 1. Production-Applied Duplicate Groups (4 Groups, 8 Files)

All 8 files were added in commit `0c536fd5`. Local Git history cannot distinguish which file in each pair is recorded in `xbledhifomblirxurtyv` `supabase_migrations.schema_migrations`:

| Version | Local Files | Match Classification |
|---|---|---|
| `20240101000003` | `academia_fase3_evaluacion.sql`, `fix_phase2_rls.sql` | **UNKNOWN** |
| `20240101000004` | `progreso_academico_recalculo.sql`, `update_evaluaciones_schema.sql` | **UNKNOWN** |
| `20240101000032` | `refactor_progress_calculation.sql`, `support_specific_level_badges.sql` | **UNKNOWN** |
| `20240101000050` | `fix_boats_schema.sql`, `premium_stripe_audit.sql` | **UNKNOWN** |

---

## 2. Three Production-Only Migrations (`20260315*`)

- `20260315153235` — **UNKNOWN** (0 matches in `git log --all` and repo `.md`/`.sql` files)
- `20260315170000` — **UNKNOWN** (0 matches in `git log --all` and repo `.md`/`.sql` files)
- `20260315170001` — **UNKNOWN** (0 matches in `git log --all` and repo `.md`/`.sql` files)

---

## 3. DEVELOP Schema Inspection (`wdxdxwwnvaekpttvchpy`)

- **Status:** **UNVERIFIED** from local sandbox (`EPERM` on `C:\Users\User\.supabase\telemetry.json.tmp` + no network access).

---

## 4. Exact Next Action

1. Query `supabase_migrations.schema_migrations` (`version`, `name`) on `xbledhifomblirxurtyv` (read-only) to identify the exact 4 applied filenames and the 3 `20260315*` migrations.
2. Verify `wdxdxwwnvaekpttvchpy` `public` schema is empty via read-only SQL.
