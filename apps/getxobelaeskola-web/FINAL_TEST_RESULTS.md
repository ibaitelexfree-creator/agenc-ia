# FINAL_TEST_RESULTS.md — Mission 14

**Target:** `apps/getxobelaeskola-web`  
**Date:** 2026-12-19  
**Environment:** Local Windows workspace (Production access unavailable)

## Validation Summary

| Check | Command | Status | Details |
|---|---|---|---|
| TypeScript | `npx tsc --noEmit --incremental false` | **PASS** | Exit code 0, 0 errors |
| ESLint | `npx eslint src --no-cache` | **FAIL** | Exit code 1; 13 errors, 1,556 warnings |
| Vitest | `npm test` (`vitest run`) | **FAIL** | 90/99 files passed (9 failed); 586/607 tests passed (21 failed) |
| Production Build | `npm run build` (`next build`) | **FAIL** | Attempt 1: `EPERM` on `.next\trace`; Attempt 2: exited with code `1073807364` |
| Browser Smoke / Playwright | `npx playwright --version` | **BLOCKED** | npm 403 Forbidden; no local Playwright installation |
| Production Verification | N/A | **BLOCKED** | Production access unavailable |

## ESLint Errors (13 total)

- `react-hooks/rules-of-hooks`: 1 error (`useTransform` called inside a callback)
- `@typescript-eslint/ban-ts-comment`: 8 errors (`@ts-ignore` used instead of `@ts-expect-error`)
- `prefer-const`: 4 errors (`cachedWeather`, `cachedAlerts`, `cachedSeaState`, `lastFetchTime`)

## Vitest Failures (21 tests across 9 files)

1. `src/app/api/admin/explorer/route.test.ts` (suite failure)
2. `src/app/api/logbook/upload-track/route.test.ts` (suite failure)
3. `src/lib/api.test.ts` (7 failed: `getApiBaseUrl` and `apiUrl` production/URL handling)
4. `src/lib/euskalmet.test.ts` (1 failed: `EUSKALMET_PRIVATE_KEY` missing handling)
5. `src/lib/homepage-perf-regressions.test.ts` (2 failed: missing `_r` WebPs in `public/` and MP4 faststart/size)
6. `src/components/layout/Navbar.test.tsx` (2 failed: logo/nav links and unauthenticated login link)
7. `src/lib/geospatial/water-check.test.ts` (3 failed: `isPointInWater` polygon/edge/Feature fallback)
8. `src/lib/supabase/env-validation.test.ts` (1 failed: `notion/sync/route.ts` returned 401 instead of 500)
9. `src/lib/utils/validators.test.ts` (5 failed: `validateIdentityDocument` passport/DNI/NIE messages)
