# HANDOFF.md — Mission 14.1

**Status:** **FAIL** (ESLint and Public Routes remediated; Build and Browser/A11y remain blocked)

## Next Steps

1. Run `npm run build` and Playwright E2E/accessibility suite in CI (Linux) where Windows file-locking and npm 403 restrictions do not apply.
2. Reconcile the 9 failing Vitest files in CI with full environment variables (`EUSKALMET_PRIVATE_KEY`, etc.) and updated test expectations where implementation intentionally changed.
3. Obtain authoritative municipal/legal copy for `src/app/[locale]/legal/page.tsx`.
