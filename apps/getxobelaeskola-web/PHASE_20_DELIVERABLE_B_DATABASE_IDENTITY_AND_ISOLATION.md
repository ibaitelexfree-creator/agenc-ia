# PHASE 20 — DELIVERABLE B: DATABASE IDENTITY AND ISOLATION

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Isolation Gate
Before executing any SQL, the operator must verify:
1. Host/instance is local or an explicitly designated non-production staging instance.
2. Database name and project identity are non-production (never `cerebro` or production unless explicitly authorized).
3. PostgreSQL version >= 15 (`SELECT version();`).
4. Roles (`anon`, `authenticated`, `service_role`) exist and no production customer data is present.
- **Status:** **BLOCKED** — No operator-provisioned PostgreSQL instance is currently connected.
