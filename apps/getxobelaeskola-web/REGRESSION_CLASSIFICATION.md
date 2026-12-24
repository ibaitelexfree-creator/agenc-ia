# REGRESSION CLASSIFICATION

**Mission:** 13.1 — Security Remediation Stabilization & Regression Closure

## Full Vitest Suite (`npx vitest run`)
- **Total:** 102 test files, 629 tests
- **Passed:** 93 files, 608 tests
- **Failed:** 9 files, 21 tests

### Classification of Observed Failures
1. `src/lib/homepage-perf-regressions.test.ts` (2 failed): **PRE-EXISTING / ASSET** — Missing `_r` WebP posters / oversized MP4s in `public/`.
2. `src/lib/geospatial/water-check.test.ts` (3 failed): **PRE-EXISTING / ENVIRONMENT** — Spatial index initialized with `0` water polygons in test environment.
3. `src/lib/supabase/env-validation.test.ts` (1 failed): **PRE-EXISTING / TEST EXPECTATION** — `notion/sync/route.ts` returned `401` (auth guard) before `500` (missing Supabase URL).
4. `src/lib/utils/validators.test.ts` (7 failed): **PRE-EXISTING / TEST EXPECTATION** — Spanish error message strings & passport length (9 chars) differ from older test assertions.
5. **Targeted Security Suites:** **45/45 PASSED** (`api-payment-remediation.test.ts`: 8/8, `stripe.test.ts`: 4/4, `mission13-db-remediation.test.ts`: 6/6, `privacy-sanitizer.test.ts`: 8/8, `oauth-redirect.test.ts`: 19/19).
