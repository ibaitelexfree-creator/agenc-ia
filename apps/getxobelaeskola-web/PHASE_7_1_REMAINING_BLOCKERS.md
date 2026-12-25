# PHASE 7.1 REMAINING BLOCKERS

## 1. Missing Homepage `_r` WebP Assets
- **Severity:** Medium
- **Path:** `apps/getxobelaeskola-web/public/images/_r/`
- **Evidence:** `homepage-perf-regressions.test.ts` failed (`exit code 1`) reporting 15 missing WebPs (`logo-plan-recuperacion-400.webp` and 14 `collaborators/*-400.webp`).
- **Recommended Next Action:** Generate/restore the 15 responsive WebP assets via the asset pipeline.
- **Operator Intervention Required:** No.

## 2. Remaining Pre-Existing Vitest Failures (6 other files)
- **Severity:** High
- **Paths:** `explorer/route.test.ts`, `upload-track/route.test.ts`, `api.test.ts`, `Navbar.test.tsx`, `water-check.test.ts`, `env-validation.test.ts`.
- **Evidence:** Documented in `VITEST_FINAL_REMEDIATION_REPORT.md` (excluded from Phase 7.1 scope).
- **Recommended Next Action:** Complete Vitest remediation workstream.
- **Operator Intervention Required:** No.

## 3. Remote Linux CI & PostgreSQL/RLS Security
- **Severity:** Critical (Production Gate)
- **Evidence:** `.github/workflows/linux-ci-recovered.yml` is `NOT TESTED` remotely; PostgreSQL/RLS tests are `BLOCKED` pending authoritative schema.
- **Operator Intervention Required:** Yes (authoritative schema & GitHub Actions runner trigger).
