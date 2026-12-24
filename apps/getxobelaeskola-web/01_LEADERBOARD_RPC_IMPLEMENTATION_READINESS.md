# 01 — LEADERBOARD RPC IMPLEMENTATION READINESS

**Phase:** 33M-10 (Implementation Readiness Gate — STRICT READ-ONLY)
**Target:** `public.get_leaderboard(limit_count int DEFAULT 50)`

- **Consumer Trace (`SOURCE VERIFIED`):** `src/app/api/academy/leaderboard/route.ts` (direct `profiles` query) and `src/app/api/student/leaderboard/route.ts` (`get_leaderboard` RPC) both leak real UUIDs (`id`) for anonymous/private users.
- **UUID Privacy (`STATIC VERIFIED`):** `NOT (auth.uid() IS NOT NULL AND p.id = auth.uid())` safely returns `NULL` for `id` when `auth.uid()` is `NULL` or belongs to another user.
- **ACL (`PROPOSED`):** `REVOKE ALL ON FUNCTION public.get_leaderboard(int) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.get_leaderboard(int) TO authenticated;`
- **Readiness Decision:** **DESIGN READY** / **RUNTIME NOT VERIFIED** (Blocked pending route updates & runtime test).
