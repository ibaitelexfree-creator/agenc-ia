# PHASE 21 — DELIVERABLE B: OPERATOR ACTION CHECKLIST

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Security Rule:** Do **NOT** paste passwords, tokens, or connection strings into ChatGPT or Antigravity.

---

## A. PostgreSQL Provisioning

1. **Start isolated PostgreSQL 15+ container (or local instance)**
   - **Exact requirement:** Run a disposable PostgreSQL 15+ instance bound only to loopback (`127.0.0.1:54322`).
   - **Why necessary:** Antigravity sandbox receives `permission denied` on `npipe:////./pipe/docker_engine` and has no `psql`/`supabase` on `PATH`.
   - **Expected result:** Container `getxo-sec-test` running and accepting local connections on `127.0.0.1:54322`.
   - **Acceptance criteria:** `SELECT version();` returns PostgreSQL 15.x or higher.
   - **Security precautions:** Use synthetic local-only password (`test_only_local`); bind to `127.0.0.1` only; never expose on `0.0.0.0`.

2. **Create disposable database `getxo_sec_test`**
   - **Exact requirement:** Create database `getxo_sec_test` inside the isolated instance.
   - **Why necessary:** Isolates test execution from default `postgres` database.
   - **Expected result:** `getxo_sec_test` exists and accepts connections.
   - **Acceptance criteria:** `SELECT current_database();` returns `getxo_sec_test`.
   - **Security precautions:** Synthetic data only; no production dumps or PII.

---

## B. Database Isolation Verification

3. **Verify database identity and local-only binding**
   - **Exact requirement:** Run identity query (`current_database()`, `inet_server_addr()`, `inet_server_port()`) before any migration or test.
   - **Why necessary:** Prevents accidental execution against staging or production.
   - **Expected result:** `current_database() = 'getxo_sec_test'`, `inet_server_addr()` is loopback/container IP, port is `5432` (mapped to `127.0.0.1:54322`).
   - **Acceptance criteria:** Output saved to evidence log; zero production hostnames or IPs.
   - **Security precautions:** Abort immediately if `current_database()` or host does not match local disposable instance.

---

## C. Schema and Migration Preparation

4. **Provision required extensions and Supabase roles**
   - **Exact requirement:** Enable `pgcrypto` (and `pg_net` if available, or stub `net.http_post` for isolated testing) and create roles `anon`, `authenticated`, `service_role` if not already present.
   - **Why necessary:** `20260403000000_notion_m2m_idempotency.sql` grants/revokes on `anon`, `authenticated`, `service_role`; `20260403000001_notion_m2m_trigger_candidate.sql` uses `hmac(...)` (`pgcrypto`) and `net.http_post(...)` (`pg_net`).
   - **Expected result:** Extensions and roles exist without error.
   - **Acceptance criteria:** `SELECT extname FROM pg_extension;` includes `pgcrypto`; `SELECT rolname FROM pg_roles;` includes `anon`, `authenticated`, `service_role`.
   - **Security precautions:** Do not grant `SUPERUSER` to `anon`, `authenticated`, or `service_role`.

5. **Apply baseline schema and security/M2M migrations**
   - **Exact requirement:** Load baseline `auth` + `public` tables, then apply `20260401000000_security_remediation_rls.sql`, `20260401000001_security_remediation_rpc_and_integrity.sql`, `20260402000000_mission13_db_remediation.sql`, `20260403000000_notion_m2m_idempotency.sql`, and `20260403000001_notion_m2m_trigger_candidate.sql`.
   - **Why necessary:** Required before `supabase/tests/mission08_rls_and_rpc_security.sql` and M2M runtime tests can execute.
   - **Expected result:** All migrations apply with `ON_ERROR_STOP=1` and zero errors.
   - **Acceptance criteria:** `public.notion_m2m_events` table and `public.trigger_notion_m2m_sync()` function exist.
   - **Security precautions:** **DO NOT** execute against production; **DO NOT** modify original migration files.

---

## D. Notion Test Workspace Provisioning

6. **Create an isolated Notion test workspace and integration**
   - **Exact requirement:** Provision a non-production Notion workspace with a dedicated test integration token and test database IDs.
   - **Why necessary:** Required to validate live Notion API sync without touching production Notion data.
   - **Expected result:** Test workspace ready with synthetic records only.
   - **Acceptance criteria:** Operator confirms test workspace ID and integration readiness (without pasting the token into chat).
   - **Security precautions:** Never use production Notion tokens or production workspace IDs.

---

## E. Test Credential Configuration

7. **Configure local environment variables for runtime testing**
   - **Exact requirement:** Set `DATABASE_URL` (pointing to `127.0.0.1:54322/getxo_sec_test`), `NOTION_M2M_ENABLED=true`, `NOTION_M2M_SECRET` (>= 32 chars, synthetic), and `NOTION_API_KEY` (test workspace) in a local, gitignored `.env.test.local` or shell session.
   - **Why necessary:** Allows automated test runners and verification scripts to connect without hardcoding secrets.
   - **Expected result:** Local test environment configured.
   - **Acceptance criteria:** Variables present in local shell/env file; `git status` shows no tracked secret files.
   - **Security precautions:** **NEVER** commit `.env.test.local` and **NEVER** paste credentials into chat.

---

## F. Evidence Handoff

8. **Capture and share sanitized execution logs**
   - **Exact requirement:** Save `psql` outputs (version, isolation check, migration apply, `mission08_rls_and_rpc_security.sql`, grant/idempotency/HMAC checks) to a local log file and share only sanitized outputs (no passwords/tokens).
   - **Why necessary:** Provides the evidence required to clear Gates 1–5 in `PHASE_21_DELIVERABLE_F_RUNTIME_RESUMPTION_GATE.md`.
   - **Expected result:** Complete, sanitized runtime evidence available for Phase 22 certification.
   - **Acceptance criteria:** All 5 gates have verifiable PASS/FAIL evidence.
   - **Security precautions:** Redact any connection strings or tokens before sharing.
