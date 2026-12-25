# PHASE 20 — DELIVERABLE C: OPERATOR EXECUTION RUNBOOK

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Operator-Only Steps (Outside Sandbox)
1. Start an isolated PostgreSQL 15+ container or local instance:
   `docker run --name getxo-sec-test -e POSTGRES_PASSWORD=test_only_local -p 127.0.0.1:54322:5432 -d postgres:15`
2. Create disposable database `getxo_sec_test` and enable `pgcrypto`.
3. Apply baseline schema and Phase 16 migrations (`20260401000000_*`, `20260401000001_*`, `20260402000000_*`).
4. Apply Phase 17/18 migrations (`20260403000000_notion_m2m_idempotency.sql`, `20260403000001_notion_m2m_trigger_candidate.sql`).
5. Execute `supabase/tests/mission08_rls_and_rpc_security.sql` and capture outputs.
6. Tear down disposable container: `docker rm -f getxo-sec-test`.
