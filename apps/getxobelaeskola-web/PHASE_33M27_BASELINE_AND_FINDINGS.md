# Phase 33M-27 Baseline and Findings

## 1. Repository & Environment Baseline
- **Branch**: `develop`
- **HEAD**: `ec62ecd268ecbaade42fe37dd5355448c4b80cac`
- **Working Tree**: Dirty (pre-existing modified and untracked files preserved; zero commits, pushes, or resets performed).
- **Target Database**: Container `getxo-sec-test` (`postgres:15`), database `getxo_sec_test`, PostgreSQL `15.20 (Debian 15.20-1.pgdg13+1)`.
- **Backup**:
  - Historical path `C:\Users\User\.gemini\antigravity\brain\efa34a42-5ae7-41b3-ac82-4f2587daa3b7\scratch\getxo_sec_test_pre_33m25.dump` was inaccessible (`Access is denied` / not found from this session).
  - Fresh pre-mutation backup created at `C:\Users\User\.gemini\antigravity\brain\46e1b15e-43ca-48d2-8778-3b8c5278c15f\scratch\getxo_sec_test_pre_33m27.dump` (227,784 bytes).

## 2. Key Findings
1. **Multitenancy Gap in `getxo_sec_test`**: `public.tenants`, `get_current_user_tenant_id()`, and tenant-scoped RLS policies from `20260222000000_multi_tenancy.sql` were missing in `getxo_sec_test`.
2. **Leaderboard Privacy Edge Cases**:
   - `src/app/api/academy/leaderboard/route.ts` used `.neq('leaderboard_visibility', 'private')`, which did not fail closed on `NULL` or unrecognized visibility values.
   - `src/app/api/student/leaderboard/route.ts` used `any` typing and `entry.leaderboard_visibility !== 'private'`, which also did not fail closed on `NULL`/unknown values.
   - `public.get_leaderboard(integer)` did not filter by `p.tenant_id = public.get_current_user_tenant_id()`.
3. **Secrets & Env Files**: `git ls-files "*.env*" ".env*"` confirmed only `.env.example` is tracked. Static scan of tracked `src/` and `scripts/` found zero hardcoded JWTs, Stripe live keys, or Postgres connection strings.
