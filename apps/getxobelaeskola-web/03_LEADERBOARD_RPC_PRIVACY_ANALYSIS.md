# 03 — LEADERBOARD RPC PRIVACY ANALYSIS

**Phase:** 33M-15 (Evidence-Based SQL Design Closure — STRICT READ-ONLY)

- **Proposed SQL (`PROPOSED — NOT EXECUTED`):** `public.get_leaderboard(limit_count int DEFAULT 50)` (`SECURITY DEFINER SET search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC; GRANT EXECUTE TO authenticated;`).
- **Privacy:** `NOT (auth.uid() IS NOT NULL AND p.id = auth.uid())` masks `id` to `NULL` for anonymous profiles; `WHERE p.leaderboard_visibility IN ('public', 'anonymous')` excludes `private` and `NULL`.
- **Routes (`SOURCE VERIFIED`):** `academy/leaderboard/route.ts` and `student/leaderboard/route.ts` require update to call `get_leaderboard(50)`.
