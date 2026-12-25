# PHASE 20 — DELIVERABLE E: NOTION M2M MIGRATION RUNTIME

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Status: BLOCKED (Runtime) / PASS (Static)
- `20260403000000_notion_m2m_idempotency.sql`: Statically verified (UUID PK, `CHECK` constraints, RLS enabled, `service_role` only).
- `20260403000001_notion_m2m_trigger_candidate.sql`: Statically verified; requires `pgcrypto` + `pg_net`.
- **Runtime Execution:** **BLOCKED** (no PostgreSQL instance).
