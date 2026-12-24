# PHASE 19 — DELIVERABLE B: POSTGRESQL RUNTIME READINESS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Status: BLOCKED
- No isolated PostgreSQL 15+ runtime is accessible from this environment due to Docker named-pipe permission denial and absence of local `psql`/`supabase` binaries.
- Production database connections are strictly prohibited.
- **Operator Action Required:** Provision a disposable PostgreSQL 15+ instance (with `pgcrypto` and `pg_net` for trigger testing) and execute the Phase 16 and Phase 17/19 migrations in isolation.
