# PHASE_33M19_01 — LEADERBOARD PRIVACY AUDIT

**Phase:** 33M-19 (STRICT READ-ONLY)
- **UUID Privacy (`SOURCE CODE VERIFIED`):** `src/app/api/academy/leaderboard/route.ts:41-53` and `src/app/api/student/leaderboard/route.ts:16-37` expose real user UUIDs (`id`) for anonymous/private users.
- **Proposed RPC (`SQL PROPOSED`):** `public.get_leaderboard(limit_count integer DEFAULT 50)` (`SECURITY DEFINER SET search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC; GRANT EXECUTE TO authenticated;`, `NOT (auth.uid() IS NOT NULL AND p.id = auth.uid())`, `WHERE p.leaderboard_visibility IN ('public', 'anonymous')`).
- **Tenant Isolation (`CATALOG VERIFIED`):** `profiles.tenant_id` does not exist in `getxo_sec_test` yet; multi-tenancy is not active in the current test schema.
- **Decision:** **PARTIAL PASS** (Design complete; runtime verification `UNVERIFIED`; routes require update).
