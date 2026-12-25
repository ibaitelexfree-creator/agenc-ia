# Regression Test Report — Mission 13

**Agent:** AGENT E — Integration, Regression & Adversarial Review  
**Date:** 2026-12-19

## Verification Suite Summary

| Check | Command | Result | Details |
| :--- | :--- | :--- | :--- |
| TypeScript Typecheck | `npx tsc --noEmit` | **FAIL** | Exit code 1. `tsconfig.tsbuildinfo` EPERM in sandbox, plus 2 real errors in `src/lib/security/api-payment-remediation.test.ts` (lines 20, 36: `TS2540: Cannot assign to 'NODE_ENV' because it is a read-only property`). |
| ESLint | `npm run lint` | **BLOCKED** | Exit code 1 on 2 attempts due to sandbox `EPERM: operation not permitted` on `.next/cache/eslint/`. |
| Full Vitest Suite | `npx vitest run` | **FAIL** | 102 test files: **92 passed, 10 failed**. 625 tests: **602 passed, 23 failed**. |
| Production Build | `npm run build` | **NOT TESTED** | Interrupted by server restart (exit code `1073807364`). |
| Live DB / RLS / RPC | `supabase db push` | **NOT TESTED** | No live PostgreSQL/Supabase instance in sandbox. |
| Docker / Compose | `docker compose up` | **NOT TESTED** | No Docker daemon in sandbox. |

## Failed Vitest Files (10 files, 23 tests)
1. `src/app/api/admin/explorer/route.test.ts` (suite/import failure)
2. `src/app/api/logbook/upload-track/route.test.ts` (suite/import failure)
3. `src/lib/api.test.ts` (7 failures in `getApiBaseUrl` / `apiUrl`)
4. `src/lib/euskalmet.test.ts` (1 failure: `EUSKALMET_PRIVATE_KEY` missing check)
5. `src/lib/homepage-perf-regressions.test.ts` (2 failures: `imageManifest` WebPs & MP4 faststart/size)
6. `src/components/layout/Navbar.test.tsx` (2 failures)
7. `src/lib/geospatial/water-check.test.ts` (3 failures in `isPointInWater`)
8. `src/lib/security/api-payment-remediation.test.ts` (2 failures: `CRIT-05` bono_horas idempotency, `HIGH-03` `POST /api/achievements` returned `401` instead of `403`)
9. `src/lib/supabase/env-validation.test.ts` (1 failure: `notion/sync/route.ts` returned `401` instead of `500`)
10. `src/lib/utils/validators.test.ts` (5 failures in `validateIdentityDocument`)
