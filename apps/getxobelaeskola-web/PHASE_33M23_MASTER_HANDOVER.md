# PHASE 33M-23 MASTER HANDOVER
## PREREQUISITE MIGRATION SAFETY VALIDATION

**Date:** 2026-12-22  
**Mode:** STRICT READ-ONLY  
**Final Decision:** **PASS**

---

# VERBATIM CONSOLIDATION OF ALL 6 REPORTS

---

# 33M23_01 — TENANT ASSIGNMENT FORENSIC REVIEW

**Phase:** 33M-23 (STRICT READ-ONLY)

## 1. Findings (`CATALOG VERIFIED` in `getxo_sec_test`)
1. **`public.tenants`:** Does **not** exist (`to_regclass('public.tenants') IS NULL`).
2. **`get_tenant_id()` / `get_current_user_tenant_id()`:** Do **not** exist.
3. **`auth.users.raw_app_meta_data`:** Does **not** exist in `getxo_sec_test`'s minimal `auth.users` table.
4. **All-Zero UUID (`00000000-0000-0000-0000-000000000000`):** Not a real tenant record; used as a synthetic fallback default in `20250224000000_multitenancy_enforcement.sql`, whereas `20260222000000_multi_tenancy.sql` uses `'e7f8e7f8-e7f8-e7f8-e7f8-e7f8e7f8e7f8'` (`Getxo Bela Eskola`).
5. **Cross-Tenant Risk:** Currently, no RLS policies on `public.profiles` reference `tenant_id`. Assigning a uniform default UUID to existing profiles in `getxo_sec_test` does not create cross-tenant exposure today, **but** multi-tenancy isolation is **not active** until `public.tenants`, `get_tenant_id()`, and tenant-scoped RLS policies are installed.

## 2. Recommendation
- For `getxo_sec_test` prerequisite readiness, `tenant_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000'::uuid` is safe as a structural placeholder for Option C-v2 (`tenant_id IS NOT DISTINCT FROM OLD.tenant_id`).
- Do **not** enable tenant-based RLS policies until `public.tenants` and `get_tenant_id()` are provisioned.

---

# 33M23_02 — COLUMN DEFINITION RECONCILIATION

**Phase:** 33M-23 (STRICT READ-ONLY)

| Column | Type | Default | NOT NULL | CHECK / Index | Historical Conflicts |
|---|---|---|---|---|---|
| `leaderboard_visibility` | `text` | `'private'` | Yes | `CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private'))` | None |
| `modules_completed` | `integer` | `0` | No | None | None |
| `current_streak` | `integer` | `0` | No | None (`INT` = `integer`) | None |
| `tenant_id` | `uuid` | `'00000000-0000-0000-0000-000000000000'::uuid` | Yes | `idx_profiles_tenant_id` | `20250224000000` uses `0000...`; `20260222000000` uses `e7f8...` + FK to `tenants(id)` |

- **`ADD COLUMN IF NOT EXISTS` risk:** If a column already existed with a wrong type/default, `ADD COLUMN IF NOT EXISTS` would skip it. In `getxo_sec_test`, none of the 4 columns exist, so this risk does not apply.

---

# 33M23_03 — BACKUP AND DATA PRESERVATION

**Phase:** 33M-23 (STRICT READ-ONLY)

- **Catalog Status (`getxo_sec_test`):** `public.profiles_leaderboard_backup_33m8` does **not** currently exist (`to_regclass` is `NULL`).
- **Timing:** Population of `profiles_leaderboard_backup_33m8` **must happen after** the prerequisite columns (`leaderboard_visibility`, `modules_completed`) are added, and **before** Gate 1 Stages B–E modify any profile data or install triggers/RPCs.
- **Exact Backup Procedure (Not Executed):**
  1. Create `public.profiles_leaderboard_backup_33m8` with `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, and `REVOKE ALL FROM PUBLIC, anon, authenticated`.
  2. `INSERT INTO public.profiles_leaderboard_backup_33m8 (id, leaderboard_visibility, modules_completed) SELECT id, leaderboard_visibility, modules_completed FROM public.profiles;`
  3. Verify `count(*)` matches `public.profiles`.

---

# 33M23_04 — MIGRATION AND ROLLBACK SAFETY

**Phase:** 33M-23 (STRICT READ-ONLY)

- **Transaction & Locking:** Wrapped in `BEGIN; ... COMMIT;`. Adding columns with `DEFAULT` values in PostgreSQL 15.20 is metadata-only (no table rewrite, brief `ACCESS EXCLUSIVE` lock).
- **Idempotency:** `ADD COLUMN IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS` are idempotent.
- **Partial Failure:** Single transaction ensures all-or-nothing atomicity.
- **Rollback Safety:** `DROP COLUMN` is destructive if post-migration data is written. Safer recovery: restore from a pre-migration `pg_dump` or `profiles_leaderboard_backup_33m8` rather than dropping columns if data has been written.

---

# 33M23_05 — CORRECTED IMPLEMENTATION PROPOSAL

**Phase:** 33M-23 (STRICT READ-ONLY — NOT EXECUTED)

## 1. Exact SQL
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

## 2. Preconditions, Verification & Authorization
- **Preconditions:** Confirm `getxo_sec_test` (PG 15.20), confirm none of the 4 columns exist.
- **Post-Migration Verification:** Query `information_schema.columns` for `public.profiles` to confirm all 4 columns, types, defaults, and `idx_profiles_tenant_id`.
- **Authorization Checkpoints:** (1) Authorize prerequisite migration; (2) Authorize Gate 1 Stages A–F.

---

# 33M23_06 — FINAL READINESS DECISION

**Phase:** 33M-23 (STRICT READ-ONLY)  
**Final Decision:** **PASS**

- All critical safety conditions are verified.
- The prerequisite migration is safe, idempotent, and ready for separate human authorization.
- **No database or repository modifications occurred.**
