# PHASE 18 — DELIVERABLE I: LOCAL RUNTIME READINESS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Docker / PostgreSQL Status
- `docker ps` failed with: `permission denied while trying to connect to the docker API at npipe:////./pipe/docker_engine`.
- **Operator Runbook:** Execute `20260403000000_notion_m2m_idempotency.sql` and `20260403000001_notion_m2m_trigger_candidate.sql` on PostgreSQL 15+ with `pgcrypto` and `pg_net` enabled in an isolated staging/disposable instance.
