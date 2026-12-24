# 33M22_05 — MIGRATION SAFETY AND ROLLBACK

**Phase:** 33M-22 (STRICT READ-ONLY)

- **Idempotency:** Using `ADD COLUMN IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS` makes the prerequisite column migration idempotent.
- **Data Safety:** Adding columns with `DEFAULT` values in PostgreSQL 15+ is a metadata-only operation (no table rewrite, minimal lock duration) and does not overwrite existing profile values.
- **Triggers / SECURITY DEFINER / Grants:** The prerequisite migration should **only** add the 4 columns + `idx_profiles_tenant_id` (deferring triggers, RPCs, and grants to Gate 1 Stages B–E).
- **Rollback:** `ALTER TABLE public.profiles DROP COLUMN IF EXISTS ...` (only if needed before Gate 1).
- **Empty Backup Table (`profiles_leaderboard_backup_33m8`):** Structure is valid (`id`, `leaderboard_visibility`, `modules_completed`, `version_id`, `backed_up_at`, RLS enabled/forced). Because it has 0 rows, it must be populated (or dropped and recreated) in Stage A *after* the prerequisite columns are added.
