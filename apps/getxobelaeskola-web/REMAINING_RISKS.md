# REMAINING RISKS

1. **Live Database Verification (`NOT TESTED`):** `20260402000000_mission13_db_remediation.sql` has not been executed against an isolated PostgreSQL instance.
2. **ESLint (`BLOCKED` in sandbox):** `next lint` hit `EPERM` on `.next/cache/eslint`; must be run by operator outside sandbox.
3. **Pre-existing Vitest Failures (21 tests across 9 files):** Non-security regressions in `validators.test.ts`, `water-check.test.ts`, `homepage-perf-regressions.test.ts`, and `env-validation.test.ts`.
4. **SQLite & `staging_bundle.tar.gz` Hygiene:** Operator must untrack SQLite files and quarantine `staging_bundle.tar.gz` with credential rotation.
