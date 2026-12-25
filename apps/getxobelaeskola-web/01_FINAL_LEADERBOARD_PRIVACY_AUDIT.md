# 01 — FINAL LEADERBOARD PRIVACY AUDIT

**Phase:** 33M-9 (Final SQL Security Audit & Runtime Readiness Verification — STRICT READ-ONLY)
**Target:** `public.get_leaderboard(limit_count int DEFAULT 50)` and application consumers

## 1. Evidence & Catalog State
- **Catalog (`CATALOG VERIFIED`):** `public.get_leaderboard` does not exist in `getxo_sec_test` yet; `public.profiles` has `relrowsecurity = true`, `relforcerowsecurity = false`, and `Perfiles propios` (`auth.uid() = id`).
- **Source (`SOURCE VERIFIED`):** `src/app/api/academy/leaderboard/route.ts:41-53` and `src/app/api/student/leaderboard/route.ts:16-37` both expose real user UUIDs (`id`) for anonymous/private users.

## 2. Privacy & SECURITY DEFINER Audit
- **NULL-safe UUID masking:** `NOT (auth.uid() IS NOT NULL AND p.id = auth.uid())` prevents `UNKNOWN` evaluation when `auth.uid()` is `NULL`.
- **Execution ACL:** `REVOKE ALL ON FUNCTION public.get_leaderboard(int) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.get_leaderboard(int) TO authenticated;` blocks `anon` callers.
- **Limit clamping:** `LEAST(GREATEST(COALESCE(limit_count, 50), 1), 100)` prevents negative or unbounded limits.
- **Final Decision:** **APPROVED WITH CONDITIONS** (Design sound; runtime verification `NOT VERIFIED`; routes must be updated to call RPC).
