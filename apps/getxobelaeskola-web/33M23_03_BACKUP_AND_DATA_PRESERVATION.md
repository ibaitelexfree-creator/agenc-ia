# 33M23_03 — BACKUP AND DATA PRESERVATION

**Phase:** 33M-23 (STRICT READ-ONLY)

- **Catalog Status (`getxo_sec_test`):** `public.profiles_leaderboard_backup_33m8` does **not** currently exist (`to_regclass` is `NULL`).
- **Timing:** Population of `profiles_leaderboard_backup_33m8` **must happen after** the prerequisite columns (`leaderboard_visibility`, `modules_completed`) are added, and **before** Gate 1 Stages B–E modify any profile data or install triggers/RPCs.
- **Exact Backup Procedure (Not Executed):**
  1. Create `public.profiles_leaderboard_backup_33m8` with `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, and `REVOKE ALL FROM PUBLIC, anon, authenticated`.
  2. `INSERT INTO public.profiles_leaderboard_backup_33m8 (id, leaderboard_visibility, modules_completed) SELECT id, leaderboard_visibility, modules_completed FROM public.profiles;`
  3. Verify `count(*)` matches `public.profiles`.
