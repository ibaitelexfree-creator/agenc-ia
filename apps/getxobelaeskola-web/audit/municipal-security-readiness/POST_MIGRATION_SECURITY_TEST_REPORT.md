# POST-MIGRATION SECURITY TEST REPORT — GETXO BELA ESKOLA

**Date:** 2026-12-24 | **Status:** **BLOCKED (Dependent on Isolated Migration Rehearsal)**

- **Live Local DB Checks** (RLS, `prevent_profile_privilege_escalation()`, `get_leaderboard()` UUIDs, triggers): **NOT RUN** (local `supabase_db_getxobelaeskola` container not running).
- **Local Unit & Security Tests (`npx vitest run`)**: **PASS** (**107/107 files, 672/672 tests passed**, including `mission13-db-remediation.test.ts`, `mission07-security.test.ts`, `auth-guard.test.ts`, `rate-limit.test.ts`, `pii-sanitizer.test.ts`, `url-validator.test.ts`).
