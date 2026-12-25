# 33M21_01 — PRE-FLIGHT AND BACKUP

**Phase:** 33M-21 (Gate 1 — Controlled Database Implementation)  
**Status:** **STOPPED AT STAGE A (SCHEMA DISCREPANCY)**

## 1. Pre-Flight Identity Verification
- **Container:** `getxo-sec-test` (`Up 2 days`)
- **Database:** `getxo_sec_test`
- **PostgreSQL:** `15.20 (Debian 15.20-1.pgdg13+1)`
- **Git Branch / HEAD:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`
- **Production:** Untouched.

## 2. Stage A — Backup Execution
- Created `public.profiles_leaderboard_backup_33m8` with `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, and `REVOKE ALL FROM PUBLIC, anon, authenticated`.
- Attempted `INSERT INTO public.profiles_leaderboard_backup_33m8 (id, leaderboard_visibility, modules_completed) SELECT id, leaderboard_visibility, modules_completed FROM public.profiles;`
- **Error:** `ERROR: column "leaderboard_visibility" does not exist`
- **Schema Inspection (`\d public.profiles`):** `public.profiles` only contains `id`, `nombre`, `apellidos`, `telefono`, `avatar_url`, `rol`, `created_at`, `updated_at`, `xp`, `total_xp`. It is missing `leaderboard_visibility`, `modules_completed`, `current_streak`, and `tenant_id`.
- **Gate A Decision:** **FAIL / BLOCKED** — Stop condition triggered (`Existing objects differ unexpectedly`).
