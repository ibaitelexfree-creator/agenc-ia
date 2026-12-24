# REGRESSION VERIFICATION REPORT

| Check | Command | Exit Code | Result |
| --- | --- | --- | --- |
| Playwright E2E + A11y | `npm run test:e2e` | `0` | **PASS** (18/18, `1.1m`) |
| TypeScript | `npx tsc --noEmit --incremental false` | `0` | **PASS** |
| ESLint | `npm run lint` (outside sandbox) | `0` | **PASS** (0 errors, warnings only) |
| Secret Scanner | `node ../../scripts/secret-scan.mjs` | `0` | **PASS** (4,545 files, 0 findings) |
| Git Diff Check | `git diff --check` | `0` | **PASS** |
| Vitest (targeted) | `npx vitest run src/lib/euskalmet.test.ts src/lib/utils/validators.test.ts` | `0` | **PASS** (16/16) |
| Vitest (full suite) | `npm test` | `1` | **FAIL** (7 remaining files, 14 tests) |
| Remote Linux CI | `.github/workflows/linux-ci-recovered.yml` | N/A | **NOT TESTED** |
| PostgreSQL / RLS | — | N/A | **BLOCKED** |
