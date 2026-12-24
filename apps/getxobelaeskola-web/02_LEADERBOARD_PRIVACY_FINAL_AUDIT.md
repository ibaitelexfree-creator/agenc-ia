# 02 — LEADERBOARD PRIVACY FINAL AUDIT

**Phase:** 33M-11 (Final Technical Defect Closure & Evidence Verification — STRICT READ-ONLY)
**Target:** `public.get_leaderboard(limit_count int DEFAULT 50)`

- **Application Trace (`SOURCE VERIFIED`):** `src/app/api/academy/leaderboard/route.ts` and `src/app/api/student/leaderboard/route.ts` expose real UUIDs (`id`) for anonymous/private users.
- **UUID Protection (`STATIC VERIFIED`):** `NOT (auth.uid() IS NOT NULL AND p.id = auth.uid())` returns `NULL` for `id` when `auth.uid()` is `NULL` or belongs to another user.
- **ACL (`PROPOSED`):** `REVOKE ALL ON FUNCTION public.get_leaderboard(int) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.get_leaderboard(int) TO authenticated;`
- **Final Decision:** **DESIGN READY** / **RUNTIME NOT VERIFIED** (Routes require modification to call RPC).
