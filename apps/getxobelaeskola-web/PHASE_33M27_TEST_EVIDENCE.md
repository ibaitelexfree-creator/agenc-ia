# Phase 33M-27 Test Evidence

## 1. Database Runtime Tests (`getxo_sec_test` in `getxo-sec-test`)
- **Migration**: `supabase/migrations/20260404000001_phase33m27_multitenancy_and_leaderboard_closure.sql` applied with `ON_ERROR_STOP=1` (exit code 0).
- **Rolled-back Runtime Isolation Test**:
  - `own_profile_count`: `1`
  - `cross_tenant_profile_count`: `0`
  - `get_leaderboard(50)`: Returned only Tenant A's `anonymous` (`id: NULL`, `nombre: 'Navegante Anónimo'`) and `public` entries; Tenant B's `public` entry was excluded.
  - `tenant_id` tampering: Blocked (`permission denied for table profiles`).
  - `anon` role on `profiles`: Blocked (`permission denied for table profiles`).

## 2. Automated Suite, Lint & TypeScript
- **Leaderboard Route Tests**: `npx vitest run src/app/api/academy/leaderboard/route.test.ts src/app/api/student/leaderboard/route.test.ts` -> **2 files passed, 4 tests passed** (exit code 0).
- **Full Vitest Suite**: `npx vitest run` -> **107 test files passed, 672 tests passed** (exit code 0).
- **TypeScript**: `npx tsc --noEmit --incremental false` -> **0 errors** (exit code 0).
- **ESLint**: `npx eslint src/app/api/academy/leaderboard/route.ts src/app/api/student/leaderboard/route.ts src/app/api/academy/leaderboard/route.test.ts src/app/api/student/leaderboard/route.test.ts` -> **0 errors, 0 warnings** (exit code 0).
