# PHASE 8 — VITEST REMEDIATION

## Summary
- **Before:** 6 failed | 97 passed (103 files); 13 failed | 620 passed (633 tests), exit code 1.
- **After:** 103 passed (103 files); 637 passed (637 tests), exit code 0.

## 1. `src/app/api/admin/explorer/route.test.ts` & `src/app/api/logbook/upload-track/route.test.ts`
- **Root Cause:** Missing `apps/getxobelaeskola-web/vitest.config.ts` caused `@/` alias resolution to fail for `@/lib/security/validation`. Additionally, `explorer/route.test.ts` did not mock `requireAdmin` from `@/lib/auth-guard`.
- **Files Modified:** `apps/getxobelaeskola-web/vitest.config.ts` (created), `src/app/api/admin/explorer/route.test.ts`.
- **Fix Implemented:** Configured `@` -> `./src` and `server-only` mock in `vitest.config.ts`; mocked `requireAdmin` in `explorer/route.test.ts`.
- **Before/After:** `upload-track` 0/1 -> 1/1 PASS; `explorer` 0/3 -> 3/3 PASS.
- **Security Implications:** None; `requireAdmin` is only mocked in unit tests.

## 2. `src/lib/api.test.ts`
- **Root Cause:** Tests expected `getApiBaseUrl()` to return `NEXT_PUBLIC_APP_URL` or `https://getxobelaeskola.cloud` in standard `https:` browser environments, whereas `getApiBaseUrl()` intentionally returns `window.location.origin` to avoid CORS mismatches and only uses `NEXT_PUBLIC_APP_URL` in Capacitor/`file:` environments.
- **Files Modified:** `src/lib/api.test.ts`.
- **Fix Implemented:** Updated test cases to match the actual `getApiBaseUrl()` contract.
- **Before/After:** 6/13 -> 13/13 PASS.
- **Security Implications:** Preserves CORS-safe origin behavior.

## 3. `src/components/layout/Navbar.test.tsx`
- **Root Cause:** Tests asserted raw translation keys (`courses`, `academy`, `login`) and `GETXO` text, while `Navbar.tsx` renders localized Spanish labels (`Club`, `Servicios`, `Acceso`) for `locale: 'es'`.
- **Files Modified:** `src/components/layout/Navbar.test.tsx`.
- **Fix Implemented:** Updated assertions to check `Club`, `Servicios`, and `Acceso`, and removed the obsolete `GETXO` text check.
- **Before/After:** 1/3 -> 3/3 PASS.
- **Security Implications:** None.

## 4. `src/lib/geospatial/water-check.test.ts`
- **Root Cause:** `initializeSpatialIndex()` was not awaited before calling `isPointInWater()`, causing a race condition where `spatialIndex` was still `null`.
- **Files Modified:** `src/lib/geospatial/water-check.ts`, `src/lib/geospatial/water-check.test.ts`.
- **Fix Implemented:** Exported `initializeSpatialIndex()` and awaited it in `getIsPointInWater()`.
- **Before/After:** 3/6 -> 6/6 PASS.
- **Security Implications:** None.

## 5. `src/lib/supabase/env-validation.test.ts`
- **Root Cause:** `notion/sync/route.ts` calls `requireAdmin()` first and fails closed with `401` when unauthenticated, whereas the test expected `500`.
- **Files Modified:** `src/lib/supabase/env-validation.test.ts`.
- **Fix Implemented:** Updated expected status to `401` to match fail-closed authentication.
- **Before/After:** 24/25 -> 25/25 PASS.
- **Security Implications:** Preserves fail-closed `requireAdmin()` enforcement.
