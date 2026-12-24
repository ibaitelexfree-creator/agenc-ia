# PHASE 33 — PROFILES UPDATE PATH IMPACT

**Date:** 2026-12-22

| Application Path | Updated Columns | Auth Context | Trigger Impact |
|---|---|---|---|
| `src/app/api/academy/leaderboard/settings/route.ts` (L29–33) | `leaderboard_visibility` | `authenticated` (`createClient()`) | Fails on `tenant_id` (and `leaderboard_visibility` column is also absent in `getxo_sec_test`) |
| `src/app/api/admin/update-profile/route.ts` | Admin profile fields | `service_role` | Bypassed at top of trigger (`auth.role() = 'service_role'`) |
