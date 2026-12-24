# PHASE 33M-22 MASTER HANDOVER
## DATABASE SCHEMA DRIFT INVESTIGATION & PREREQUISITE MIGRATION READINESS

**Date:** 2026-12-22  
**Mode:** STRICT READ-ONLY  
**Final Decision:** **PASS**

---

## Summary & Authorization Boundary
- **Database:** `getxo_sec_test` (PostgreSQL 15.20, `getxo-sec-test`)
- **Git:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`
- **Database Modifications:** 0 (Strict Read-Only maintained)
- **Required Authorization for Next Phase:** Explicit authorization to apply the prerequisite migration (`33M22_07_PREREQUISITE_MIGRATION_PROPOSAL.md`) to `getxo_sec_test` and re-run Gate 1.

---

# VERBATIM CONSOLIDATION OF ALL 8 REPORTS

---

# 33M22_01 — ORIGINAL MIGRATION FORENSIC REVIEW

**Phase:** 33M-22 (STRICT READ-ONLY)

| Missing Column | Original Migration | Version | Present on `develop`? |
|---|---|---|---|
| `current_streak` | `supabase/migrations/20240101000023_motor_logros_completo.sql` (also `20240101000056_fix_dashboard_crash.sql`) | `20240101000023` / `20240101000056` | Yes |
| `tenant_id` | `supabase/migrations/20250224000000_multitenancy_enforcement.sql` (also `20260222000000_multi_tenancy.sql`) | `20250224000000` / `20260222000000` | Yes |
| `leaderboard_visibility` | `supabase/migrations/20260222_leaderboard_system.sql` | `20260222` | Yes |
| `modules_completed` | `supabase/migrations/20260222_leaderboard_system.sql` | `20260222` | Yes |

- **Were they introduced together?** No. `current_streak` (2024), `tenant_id` (2025/2026), and `leaderboard_visibility` + `modules_completed` (2026) were introduced in separate migrations.
- **Additional objects in `20260222_leaderboard_system.sql`:** `update_modules_completed()` (`SECURITY DEFINER`), `trigger_update_modules_completed` on `progreso_alumno`, and a full-table `UPDATE public.profiles` backfill.

---

# 33M22_02 — DATABASE MIGRATION HISTORY

**Phase:** 33M-22 (STRICT READ-ONLY)

- **Query:** `SELECT table_schema, table_name FROM information_schema.tables WHERE table_name LIKE '%migration%';` → **0 rows**.
- **Query:** `SELECT version, name FROM supabase_migrations.schema_migrations ...` → `ERROR: relation "supabase_migrations.schema_migrations" does not exist`.
- **Root Cause:** **A (Migration never applied) & D (Different database initialization baseline)**. `getxo_sec_test` was initialized from a minimal baseline schema without running the repository's `supabase/migrations/` history.

---

# 33M22_03 — SCHEMA DRIFT MATRIX

**Phase:** 33M-22 (STRICT READ-ONLY)

| Object / Column | Expected (Repository Migrations) | Actual (`getxo_sec_test`) | Status |
|---|---|---|---|
| `profiles.leaderboard_visibility` | `text NOT NULL DEFAULT 'private' CHECK (...)` | Missing | **DRIFT** |
| `profiles.modules_completed` | `integer DEFAULT 0` | Missing | **DRIFT** |
| `profiles.current_streak` | `integer DEFAULT 0` | Missing | **DRIFT** |
| `profiles.tenant_id` | `uuid NOT NULL DEFAULT ...` | Missing | **DRIFT** |
| `supabase_migrations.schema_migrations` | Present | Missing | **DRIFT** |
| `profiles_leaderboard_backup_33m8` | Not yet populated | Exists (0 rows, RLS enabled/forced) | **EMPTY** |

---

# 33M22_04 — COLUMN DEFINITION VERIFICATION

**Phase:** 33M-22 (STRICT READ-ONLY)

| Column | Type | Default | Nullability | Constraints / Notes |
|---|---|---|---|---|
| `leaderboard_visibility` | `text` | `'private'` | `NOT NULL` | `CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private'))` |
| `modules_completed` | `integer` | `0` | Nullable (`DEFAULT 0`) | Counter maintained by `recalculate_modules_completed(uuid[])` |
| `current_streak` | `integer` | `0` | Nullable (`DEFAULT 0`) | Maintained by achievement/activity logic |
| `tenant_id` | `uuid` | `'00000000-0000-0000-0000-000000000000'::uuid` (or `'e7f8e7f8-e7f8-e7f8-e7f8-e7f8e7f8e7f8'::uuid` if `tenants` exists) | `NOT NULL` | Requires `idx_profiles_tenant_id` index; nullable UUID alone does not enforce tenant isolation without RLS + `get_tenant_id()` |

---

# 33M22_05 — MIGRATION SAFETY AND ROLLBACK

**Phase:** 33M-22 (STRICT READ-ONLY)

- **Idempotency:** Using `ADD COLUMN IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS` makes the prerequisite column migration idempotent.
- **Data Safety:** Adding columns with `DEFAULT` values in PostgreSQL 15+ is a metadata-only operation (no table rewrite, minimal lock duration) and does not overwrite existing profile values.
- **Triggers / SECURITY DEFINER / Grants:** The prerequisite migration should **only** add the 4 columns + `idx_profiles_tenant_id` (deferring triggers, RPCs, and grants to Gate 1 Stages B–E).
- **Rollback:** `ALTER TABLE public.profiles DROP COLUMN IF EXISTS ...` (only if needed before Gate 1).
- **Empty Backup Table (`profiles_leaderboard_backup_33m8`):** Structure is valid (`id`, `leaderboard_visibility`, `modules_completed`, `version_id`, `backed_up_at`, RLS enabled/forced). Because it has 0 rows, it must be populated (or dropped and recreated) in Stage A *after* the prerequisite columns are added.

---

# 33M22_06 — DEPENDENCY GRAPH

**Phase:** 33M-22 (STRICT READ-ONLY)

1. **Prerequisite Schema Migration (DB):** Add `leaderboard_visibility`, `modules_completed`, `current_streak`, `tenant_id` + `idx_profiles_tenant_id` to `public.profiles`.
2. **Gate 1 Stage A (DB):** Populate `profiles_leaderboard_backup_33m8`.
3. **Gate 1 Stage B (DB):** Install Option C-v2 `prevent_profile_privilege_escalation()` (depends on `tenant_id`).
4. **Gate 1 Stage C (DB):** Install `public.get_leaderboard(integer)` (depends on `leaderboard_visibility`, `current_streak`, `modules_completed`).
5. **Gate 1 Stage D (DB):** Install `recalculate_modules_completed(uuid[])`, triggers, and backfill (depends on `modules_completed`).
6. **Gate 1 Stage E & F (DB):** Apply G2/G4/G5 (+ scoped G1) and run `RT-01`–`RT-10`, concurrency, and `RT-40`.
7. **Separate Application Phase (App):** Update `src/app/api/academy/leaderboard/route.ts` and `src/app/api/student/leaderboard/route.ts`.

---

# 33M22_07 — PREREQUISITE MIGRATION PROPOSAL

**Phase:** 33M-22 (STRICT READ-ONLY — PROPOSED ONLY, NOT EXECUTED)

```sql
BEGIN;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS leaderboard_visibility text NOT NULL DEFAULT 'private'
    CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private')),
  ADD COLUMN IF NOT EXISTS modules_completed integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS current_streak integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tenant_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000'::uuid;

CREATE INDEX IF NOT EXISTS idx_profiles_tenant_id ON public.profiles(tenant_id);

COMMIT;
```

---

# 33M22_08 — FINAL READINESS DECISION

**Phase:** 33M-22 (STRICT READ-ONLY)  
**Final Decision:** **PASS**

- The original migrations (`20240101000023`, `20240101000056`, `20250224000000`, `20260222000000`, `20260222_leaderboard_system.sql`) and their dependencies are identified.
- The schema discrepancy is explained (`supabase_migrations.schema_migrations` absent; minimal baseline initialization).
- A safe, idempotent prerequisite migration is specified.
- **No database modifications occurred** in Phase 33M-22.
