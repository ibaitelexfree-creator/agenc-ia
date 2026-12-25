# PHASE 23 — DELIVERABLE B: DOCKER AND POSTGRESQL ROOT CAUSE

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Classification:** **CONFIRMED ROOT CAUSE**

---

## 1. Root Cause 1 — Sandbox Isolation of Host IPC, Filesystem, and WSL2
- **Evidence:** `C:\Users\User\.docker\config.json: Access is denied`, `\\.\pipe\docker_engine: Access is denied`, `Wsl/E_ACCESSDENIED`, `Get-Service` SCM access denied, `Get-CimInstance` CIM access denied.
- **Impact:** Antigravity cannot communicate with Docker Desktop, WSL2, or Windows Services from inside the sandbox.
- **Required Remediation:** Operator must execute Docker/PostgreSQL provisioning outside the sandbox (or run `psql` / Docker commands in a normal user/admin terminal).
- **Administrator Privileges Required:** No (for standard Docker Desktop user in `docker-users` group outside sandbox); Yes (only if Docker Desktop or native PostgreSQL is not yet installed).
- **Reversible:** Yes.
- **Operator Authorization Required:** Yes.

## 2. Root Cause 2 — No Native PostgreSQL CLI (`psql`) on `PATH`
- **Evidence:** `Get-Command psql, pg_ctl, postgres, initdb` returned nothing.
- **Impact:** Even if a PostgreSQL server were running on `127.0.0.1:54322`, Antigravity has no local `psql` client on `PATH` to execute `.sql` migrations or `mission08_rls_and_rpc_security.sql`.
- **Required Remediation:** Operator executes `docker exec -i getxo-sec-test psql ...` outside the sandbox, or installs PostgreSQL client tools.
- **Administrator Privileges Required:** No (for `docker exec`); Yes (for native PostgreSQL installation).
- **Reversible:** Yes.
- **Operator Authorization Required:** Yes.
