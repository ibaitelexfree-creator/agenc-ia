# USER_JOURNEY_TEST_REPORT.md — Mission 14 (Agent B)

**Target:** `apps/getxobelaeskola-web`

## Summary

Live E2E form and user journey testing in a browser was **BLOCKED** because `npm run build` exited with code `1073807364` and Playwright CLI is unavailable (npm 403 Forbidden).

## Automated Unit/Integration Findings

- **Identity Document Validation (`validators.test.ts`)**: 5 tests failed (passport format validation, passport auto-detection, and DNI/NIE/unrecognized document error message mismatches).
- **API Base URL & Routing (`api.test.ts`)**: 7 tests failed (`getApiBaseUrl` and `apiUrl` production/URL handling).
- **Navbar Login Link (`Navbar.test.tsx`)**: Failed to verify login link when unauthenticated.
- **Payment / Booking / Contact / Newsletter / Cookie Consent**: Not executed in a live browser; requires `next build` + Playwright/browser environment.
