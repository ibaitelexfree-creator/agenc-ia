# 04 — PHASE 33M-17 LEADERBOARD PRIVACY AND RPC CLOSURE

**Phase:** 33M-17 (STRICT READ-ONLY)
- **Source (`SOURCE CODE VERIFIED`):** `src/app/api/academy/leaderboard/route.ts:41-53` and `src/app/api/student/leaderboard/route.ts:16-37` expose real user UUIDs (`id`) for anonymous/private users.
- **Proposed RPC (`SQL PROPOSED` — NOT EXECUTED):** `public.get_leaderboard(limit_count integer DEFAULT 50)` (`SECURITY DEFINER SET search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC; GRANT EXECUTE TO authenticated;`, `NOT (auth.uid() IS NOT NULL AND p.id = auth.uid())`, `WHERE p.leaderboard_visibility IN ('public', 'anonymous')`).
- **Runtime Status:** `NOT VERIFIED`.
