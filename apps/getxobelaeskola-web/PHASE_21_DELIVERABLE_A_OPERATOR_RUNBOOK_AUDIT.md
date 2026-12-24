# PHASE 21 — DELIVERABLE A: OPERATOR RUNBOOK AUDIT

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch / HEAD:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`  
**Date:** 2026-12-20  
**Audited Document:** `PHASE_20_DELIVERABLE_C_OPERATOR_EXECUTION_RUNBOOK.md`

---

## 1. Audit Summary

`PHASE_20_DELIVERABLE_C_OPERATOR_EXECUTION_RUNBOOK.md` is a 15-line high-level outline. While its core container command (`docker run --name getxo-sec-test -e POSTGRES_PASSWORD=test_only_local -p 127.0.0.1:54322:5432 -d postgres:15`) is valid for starting a disposable container, **it is insufficient as a standalone provisioning runbook** because it omits required Supabase roles, baseline `auth` schema prerequisites, `pg_net` extension handling, isolation verification, evidence collection, and explicit production exclusions.

---

## 2. 12-Point Verification Matrix

| # | Required Element | Status in Phase 20 Runbook | Gap / Deficiency |
|---|------------------|----------------------------|------------------|
| 1 | Environment prerequisites | **MISSING** | Does not state Docker Desktop / `psql` / `supabase` CLI requirements or Windows named-pipe permissions. |
| 2 | PostgreSQL version | **PARTIAL** | Specifies `postgres:15` image, but lacks a verification command (`SELECT version();`). |
| 3 | Database creation | **PARTIAL** | Mentions creating `getxo_sec_test`, but provides no `CREATE DATABASE` or `psql` command. |
| 4 | Required extensions | **PARTIAL** | Mentions `pgcrypto`, but omits `pg_net` (required by `trigger_notion_m2m_sync()` in `20260403000001_notion_m2m_trigger_candidate.sql`). |
| 5 | Required roles | **MISSING** | Omits `anon`, `authenticated`, `service_role`, and `supabase_admin` roles required by `20260403000000_notion_m2m_idempotency.sql` and `supabase/tests/mission08_rls_and_rpc_security.sql`. |
| 6 | Baseline schema requirements | **MISSING** | Omits `auth.users` / `auth.uid()` / `public.profiles` / `public.subscriptions` / `public.cursos` baseline expectations before running `mission08_rls_and_rpc_security.sql`. |
| 7 | Migration execution order | **PARTIAL** | Lists Phase 16 (`20260401*`, `20260402*`) and Phase 17/18 (`20260403*`), but omits how baseline schema is loaded first. |
| 8 | Security test execution | **PARTIAL** | Names `supabase/tests/mission08_rls_and_rpc_security.sql`, but omits `psql -v ON_ERROR_STOP=1` and omits idempotency/concurrency/HMAC runtime checks. |
| 9 | Evidence collection | **MISSING** | Says "capture outputs" with no log filenames, format, or handoff instructions. |
| 10 | Cleanup and reset procedure | **PARTIAL** | Includes `docker rm -f getxo-sec-test`, but omits volume/network cleanup or DB reset without container recreation. |
| 11 | Isolation verification | **MISSING** | No check confirming `current_database() = 'getxo_sec_test'`, `inet_server_addr()` is local, and no production host/env is targeted. |
| 12 | Explicit production exclusions | **MISSING** | Does not explicitly prohibit production connection strings, production `.env`, or production migration execution. |

---

## 3. Conclusion

The Phase 20 runbook must be **superseded** by Deliverables B and C of Phase 21 before the operator provisions the environment. Existing valid commands (such as `docker run ... postgres:15` bound to `127.0.0.1:54322` and `docker rm -f getxo-sec-test`) are preserved.
