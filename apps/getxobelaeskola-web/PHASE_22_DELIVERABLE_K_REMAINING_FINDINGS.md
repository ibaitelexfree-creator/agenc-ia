# PHASE 22 — DELIVERABLE K: REMAINING FINDINGS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

1. **P22-01 (High / Environment Blocker):** No operator-provisioned PostgreSQL 15+ instance (`getxo_sec_test`); `docker_engine` / `.docker\config.json` access denied in sandbox; `psql` not on `PATH`.
   - **Remediation:** Operator executes `PHASE_21_DELIVERABLE_B_OPERATOR_ACTION_CHECKLIST.md` and `PHASE_21_DELIVERABLE_C_RUNTIME_TEST_COMMANDS.md`.
2. **P22-02 (High / HMAC Compatibility):** `trigger_notion_m2m_sync()` in `20260403000001_notion_m2m_trigger_candidate.sql` must be tested and updated to sign `v_body::jsonb::text` (or equivalent canonicalization) before cutover.
   - **Dependencies:** P22-01.
3. **P22-03 (Medium / External Integration):** No authorized non-production Notion test workspace or `NOTION_API_KEY` available.
   - **Remediation:** Operator provisions test workspace per Gate 5.
4. **P22-04 (Critical / Production Gate):** Production secret provisioning, legacy secret rotation, and trigger cutover remain **NOT AUTHORIZED**.
