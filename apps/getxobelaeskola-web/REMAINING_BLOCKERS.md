# REMAINING_BLOCKERS.md — Mission 14.1

1. **Production Build (`npm run build`)**: Did not complete within 180s in the local Windows sandbox.
2. **Browser & Accessibility Verification**: Blocked due to Playwright unavailability (`npm` 403 Forbidden) and lack of production access.
3. **21 Failing Vitest Tests**: Classified across 9 files (test-vs-implementation drift in `api.test.ts` and `validators.test.ts`, plus `Navbar.test.ts`, `homepage-perf-regressions.test.ts`, `water-check.test.ts`, `env-validation.test.ts`, `euskalmet.test.ts`, `admin/explorer/route.test.ts`, `logbook/upload-track/route.test.ts`).
