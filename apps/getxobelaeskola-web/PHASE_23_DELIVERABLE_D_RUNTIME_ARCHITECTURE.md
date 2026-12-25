# PHASE 23 — DELIVERABLE D: RUNTIME ARCHITECTURE

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Target Specification
- **Engine:** PostgreSQL 15+ (`postgres:15` container `getxo-sec-test`)
- **Database:** `getxo_sec_test`
- **Network Binding:** `127.0.0.1:54322` (verified unoccupied in Deliverable A; no `0.0.0.0` exposure)
- **Data:** Synthetic test data only; zero production credentials or rows

## 2. Required Database Components & Supabase Compatibility Gaps
- **Extensions:** `pgcrypto` (required by `hmac(...)` in `20260403000001_notion_m2m_trigger_candidate.sql`), `uuid-ossp`.
- **`pg_net`:** Standard `postgres:15` does not include `pg_net`. An isolated `net.http_post(...)` SQL stub is sufficient to test trigger execution and HMAC signing without external network delivery, **but does not validate actual async HTTP delivery**.
- **Roles:** `anon`, `authenticated`, `service_role` (required by `20260403000000_notion_m2m_idempotency.sql` and `mission08_rls_and_rpc_security.sql`).
- **Baseline Schema:** `auth` schema (`auth.users`, `auth.uid()`), `public.profiles`, `public.subscriptions`, `public.cursos`, and other tables referenced by Phase 16 migrations.
- **JWT Claim Handling:** `current_setting('request.jwt.claims', true)` (used by `mission08_rls_and_rpc_security.sql`).
