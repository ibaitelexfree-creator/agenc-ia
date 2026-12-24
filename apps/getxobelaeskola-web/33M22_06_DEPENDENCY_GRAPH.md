# 33M22_06 — DEPENDENCY GRAPH

**Phase:** 33M-22 (STRICT READ-ONLY)

1. **Prerequisite Schema Migration (DB):** Add `leaderboard_visibility`, `modules_completed`, `current_streak`, `tenant_id` + `idx_profiles_tenant_id` to `public.profiles`.
2. **Gate 1 Stage A (DB):** Populate `profiles_leaderboard_backup_33m8`.
3. **Gate 1 Stage B (DB):** Install Option C-v2 `prevent_profile_privilege_escalation()` (depends on `tenant_id`).
4. **Gate 1 Stage C (DB):** Install `public.get_leaderboard(integer)` (depends on `leaderboard_visibility`, `current_streak`, `modules_completed`).
5. **Gate 1 Stage D (DB):** Install `recalculate_modules_completed(uuid[])`, triggers, and backfill (depends on `modules_completed`).
6. **Gate 1 Stage E & F (DB):** Apply G2/G4/G5 (+ scoped G1) and run `RT-01`–`RT-10`, concurrency, and `RT-40`.
7. **Separate Application Phase (App):** Update `src/app/api/academy/leaderboard/route.ts` and `src/app/api/student/leaderboard/route.ts`.
