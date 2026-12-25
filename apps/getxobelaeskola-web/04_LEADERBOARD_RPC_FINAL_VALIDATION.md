# 04 — LEADERBOARD RPC FINAL VALIDATION

**Phase:** 33M-14 (Schema-First SQL Validation & Privilege Closure — STRICT READ-ONLY)

- Depends on `01_SCHEMA_FIRST_COMPLETE_MIGRATION.md` adding `modules_completed`, `leaderboard_visibility`, `current_streak`.
- `NOT (auth.uid() IS NOT NULL AND p.id = auth.uid())` masks `id` to `NULL` for anonymous profiles; `WHERE p.leaderboard_visibility IN ('public', 'anonymous')` excludes `private` and `NULL`.
- `academy/leaderboard/route.ts` and `student/leaderboard/route.ts` require update to call `get_leaderboard(50)`.
