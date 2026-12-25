# VITEST REMEDIATION REPORT

## Gate Result: **FAIL (94/103 files passed, 9 failed; 613/633 tests passed, 20 failed)**

- **Command:** `npm test` (`vitest run`)
- **Exit Code:** `1`
- **Duration:** `52.89s`

## Failure Classification (20 Failures Across 9 Files)
1. `src/app/api/admin/explorer/route.test.ts` (Suite failed to load) — Vite failed to resolve `@/lib/security/validation` (file exists at `src/lib/security/validation.ts`).
2. `src/app/api/logbook/upload-track/route.test.ts` (Suite failed to load) — Vite failed to resolve `@/lib/security/validation`.
3. `src/lib/api.test.ts` (7 tests) — `getApiBaseUrl` / `apiUrl` environment/URL expectations mismatch.
4. `src/lib/euskalmet.test.ts` (1 test) — `generateEuskalmetToken()` returns `null` when `EUSKALMET_PRIVATE_KEY` is missing, whereas test expects it to throw.
5. `src/lib/homepage-perf-regressions.test.ts` (1 test) — 15 `images/_r/...-400.webp` assets referenced in `imageManifest` are missing from `public/`.
6. `src/components/layout/Navbar.test.tsx` (2 tests) — `should render the logo and main navigation links`, `should show login link when not authenticated`.
7. `src/lib/geospatial/water-check.test.ts` (3 tests) — `isPointInWater` returned `false` for test coordinates.
8. `src/lib/supabase/env-validation.test.ts` (1 test) — `notion/sync/route.ts` returned `401` (auth check) instead of `500` (missing Supabase URL).
9. `src/lib/utils/validators.test.ts` (5 tests) — `validators.ts` uses updated Spanish error messages and 9-char passport format while tests assert older strings/8-char format.
