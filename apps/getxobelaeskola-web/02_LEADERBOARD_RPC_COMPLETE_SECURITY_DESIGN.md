# 02 — LEADERBOARD RPC COMPLETE SECURITY DESIGN

**Phase:** 33M-12 (Critical SQL Closure — STRICT READ-ONLY)
**Target:** `public.get_leaderboard(limit_count int DEFAULT 50)`

- **Application Trace (`SOURCE VERIFIED`):** `src/app/api/academy/leaderboard/route.ts` and `src/app/api/student/leaderboard/route.ts` expose real UUIDs (`id`) for anonymous/private users.
- **Complete Proposed SQL (`PROPOSED ONLY — NOT EXECUTED`):**
  `NOT (auth.uid() IS NOT NULL AND p.id = auth.uid())` masks `id` to `NULL` for anonymous profiles; `WHERE p.leaderboard_visibility IN ('public', 'anonymous')` excludes `private` and `NULL`; `REVOKE ALL FROM PUBLIC; GRANT EXECUTE TO authenticated;` blocks `anon`.
- **Final Decision:** **DESIGN READY** / **RUNTIME NOT VERIFIED** (Routes require modification to call RPC).
