# VITEST_REGRESSION_REMEDIATION.md — Mission 14.1 (Agent B)

**Target:** `apps/getxobelaeskola-web`  
**Baseline:** 90/99 files passed, 586/607 tests passed, 21 failed across 9 files.

## Root-Cause Classification of Failing Tests

Per Mission 14.1 rules ("Do not change test expectations merely to obtain a PASS" and "Do not accept invalid documents simply to satisfy tests"):

1. **`src/lib/api.test.ts` (7 failures)** — **Pre-existing test-vs-implementation drift**: `src/lib/api.ts` intentionally returns `window.location.origin` in standard web browsers to prevent CORS redirect mismatches, while `api.test.ts` asserts legacy `NEXT_PUBLIC_APP_URL` / `https://getxobelaeskola.cloud` behavior. Security behavior preserved.
2. **`src/lib/utils/validators.test.ts` (5 failures)** — **Pre-existing test-vs-implementation drift**: `src/lib/utils/validators.ts` enforces 9-character Spanish passports (`^[A-Z0-9]{9}$`) and detailed Spanish error messages, while `validators.test.ts` asserts older 8-char passport and generic messages. Validation strictness preserved.
3. **`src/lib/supabase/env-validation.test.ts` (1 failure)** — **Security behavior preserved**: `notion/sync/route.ts` returns `401` (auth check before config check) instead of `500`.
4. **`src/lib/homepage-perf-regressions.test.ts` (2 failures)** — Missing `_r` WebP assets in `public/` and unoptimized MP4s.
5. **`src/components/layout/Navbar.test.tsx` (2 failures)** — Logo/nav links and unauthenticated login link assertions.
6. **`src/lib/geospatial/water-check.test.ts` (3 failures)** — `isPointInWater` polygon/edge/Feature fallback.
7. **`src/lib/euskalmet.test.ts` (1 failure)** — Missing `EUSKALMET_PRIVATE_KEY` handling.
8. **`src/app/api/admin/explorer/route.test.ts`** — Suite-level failure.
9. **`src/app/api/logbook/upload-track/route.test.ts`** — Suite-level failure.
