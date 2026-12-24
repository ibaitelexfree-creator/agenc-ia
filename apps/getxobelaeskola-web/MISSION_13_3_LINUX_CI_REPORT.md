# MISSION 13.3 — LINUX CI REPORT (AGENT D)

- **Status:** **BLOCKED / NOT TESTED** (No GitHub Actions / Linux CI runner available from sandbox).
- **Operator Runbook (execute on `integration/mission-12-recovery` @ `799739e1a0dba8763a7236a11613b52edc54f93d`):**
  1. `npm ci`
  2. `npx tsc --noEmit --incremental false`
  3. `npm run lint`
  4. `npm test -- --run`
  5. `npm run build`
