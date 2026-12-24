# 05 — MIGRATION AND SCHEMA DRIFT SAFETY AUDIT

**Phase:** 33M-4 (Read-Only Security & Implementation Readiness Audit)
**Target:** `supabase/migrations/20260222_leaderboard_system.sql` and related migrations

---

## E1. Migration Ordering & Schema Drift (CATALOG VERIFIED + STATIC VERIFIED)

- **Observed Schema Drift in `getxo_sec_test`:**
  - `public.profiles` in `getxo_sec_test` has `id`, `rol`, `xp`, `total_xp`, but is **missing** `modules_completed`, `leaderboard_visibility`, `current_streak`, and `tenant_id` (CATALOG VERIFIED).
  - `public.update_modules_completed()` and `trigger_update_modules_completed` are **not installed** in `getxo_sec_test` (CATALOG VERIFIED).
  - `20260222_leaderboard.sql` (`public_profile` + `get_leaderboard()`) and `20260222_leaderboard_system.sql` (`leaderboard_visibility` + `modules_completed` + `update_modules_completed()`) both exist in `supabase/migrations/`, creating **competing leaderboard mechanisms**.

---

## E2. Backfill Safety Analysis

The backfill in `20260222_leaderboard_system.sql:37-44`:
```sql
UPDATE public.profiles p
SET modules_completed = (
    SELECT COUNT(*) FROM public.progreso_alumno pa
    WHERE pa.alumno_id = p.id AND pa.tipo_entidad = 'modulo' AND pa.estado = 'completado'
);
```
- **Locking & Duration:** Updates every row in `public.profiles` in a single transaction, acquiring `ROW EXCLUSIVE` locks on all profile rows and firing `trg_prevent_profile_privilege_escalation` for every row.
- **Recommendation:** Run backfill in controlled batches (e.g., 500–1000 rows per transaction) or as a separate operational step after the trigger is installed, rather than an unbounded single-transaction update.

---

## E3. Migration Idempotency

- `ADD COLUMN IF NOT EXISTS` is idempotent.
- `CREATE OR REPLACE FUNCTION` is idempotent.
- `DROP TRIGGER IF EXISTS ...; CREATE TRIGGER ...` is idempotent.
- **Non-Idempotent Risk:** Re-running the unconditional `UPDATE public.profiles` backfill overwrites `modules_completed` on every execution (acceptable only if `progreso_alumno` is the strict source of truth).
- **Verdict:** `20260222_leaderboard_system.sql` **REQUIRES MODIFICATION** before execution (fix `update_modules_completed()` for `alumno_id` A->B, add `SET search_path = public, pg_temp`, add `FOR UPDATE` locking, and batch the backfill).
