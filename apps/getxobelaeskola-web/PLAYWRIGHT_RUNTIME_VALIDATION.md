# PLAYWRIGHT RUNTIME VALIDATION

## Summary
- **Playwright Version:** `@playwright/test` installed in `apps/getxobelaeskola-web/package.json` and locked in root `package-lock.json`.
- **Browser:** Chromium `161.0.8219.4` (playwright chromium v1260) installed reproducibly via `npx playwright install chromium`.
- **Configuration:** [playwright.config.ts](file:///c:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/playwright.config.ts)
- **WebServer:** Isolated `http://localhost:3005` (`next dev` locally, `next start` in `CI=true`) with synthetic placeholder Supabase env vars.

## Execution Results
- **Command:** `npm run test:e2e` (with `NO_PROXY=localhost,127.0.0.1`)
- **Exit Code:** `1`
- **Duration:** `1.4m`
- **Total Tests:** `18`
- **Passed:** `14`
- **Failed:** `4`
- **Skipped:** `0`

### Public Routes (`e2e/public-routes.spec.ts`) — 9/9 PASSED
All 9 public routes (`/es`, `/eu`, `/es/courses`, `/es/experiences`, `/es/rental`, `/es/club`, `/es/contact`, `/es/auth/login`, `/es/auth/register`) returned `< 500`, rendered visible `body`, non-empty `<title>`, and `0` uncaught page errors.
