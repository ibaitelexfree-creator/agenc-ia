# PHASE 33 — AUTHORITATIVE SCHEMA ANALYSIS

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Date:** 2026-12-22

- `supabase/schema.sql` defines `public.profiles` without `tenant_id` or `leaderboard_visibility`.
- `20240101000030_gamification_xp.sql` adds `xp` and `total_xp`.
- `20260402000000_mission13_db_remediation.sql` defines `prevent_profile_privilege_escalation()` with `tenant_id` checks.
- **Conclusion:** `public.profiles` in `getxo_sec_test` matches `schema.sql` + `20240101000030`; `tenant_id` in `20260402000000` is a schema-drift artifact.
