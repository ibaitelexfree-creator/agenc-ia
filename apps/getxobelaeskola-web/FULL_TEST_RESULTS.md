# FULL TEST RESULTS (MISSION 12)

**Date:** 2026-12-19  
**Workspace:** `apps/getxobelaeskola-web`

## 1. Targeted Security Regression Tests (`vitest`)
Command: `npx vitest run src/lib/security/mission07-security.test.ts src/app/actions/stripe.test.ts src/lib/auth/oauth-redirect.test.ts`
- **Exit Code:** `0` (**PASS**)
- **Results:** 3 test files passed (31/31 tests passed):
  - `src/lib/security/mission07-security.test.ts`: 8/8 passed
  - `src/app/actions/stripe.test.ts`: 4/4 passed
  - `src/lib/auth/oauth-redirect.test.ts`: 19/19 passed

## 2. Full Unit Test Suite (`npm test`)
Command: `npm test` (`vitest run`)
- **Exit Code:** `1` (**FAIL**)
- **Results:** 102 test files: **92 passed, 10 failed** | 625 tests: **602 passed, 23 failed**
- **Observed Failures (Pre-existing / Contract Drift):**
  - `src/lib/euskalmet.test.ts`: 1 failed (`should throw error if EUSKALMET_PRIVATE_KEY is not defined`)
  - `src/lib/supabase/env-validation.test.ts`: `notion/sync/route.ts` returned `401` instead of `500` (Mission 07 added auth guard before env check)
  - `src/lib/utils/validators.test.ts`: 5 failed (Spanish passport/DNI/NIE error message format expectations)
  - Additional pre-existing failures across remaining 7 test files (see `vitest` log).

## 3. Secret Scanner
Command: `node ../../scripts/secret-scan.mjs`
- **Exit Code:** `0` (**PASS**)
- **Results:** `4545 tracked files checked, 0 findings`.

## 4. TypeScript (`npx tsc --noEmit`)
- **Exit Code:** `1` (**FAIL**)
- **Errors:**
  - `src/lib/security/api-payment-remediation.test.ts(20,25)` & `(36,25)`: `TS2540: Cannot assign to 'NODE_ENV' because it is a read-only property.`
  - `tsconfig.tsbuildinfo`: `EPERM: operation not permitted` in sandbox.

## 5. ESLint (`npm run lint`)
- **Exit Code:** `1` (**BLOCKED / EPERM**)
- **Reason:** `EPERM: operation not permitted, open '.next\cache\eslint\.cache_knwk5b'` in Windows sandbox.

## 6. Next.js Production Build (`npm run build`)
- **Status:** Launched in background (`next build`); not awaited to completion in this turn.

## 7. Database & Docker Validation
- **Database (`supabase/tests/mission08_rls_and_rpc_security.sql`):** **NOT EXECUTED** (no isolated PostgreSQL/Supabase instance or running Docker daemon in sandbox).
- **Docker Compose / Container Build:** **NOT EXECUTED** (Docker daemon not running).
