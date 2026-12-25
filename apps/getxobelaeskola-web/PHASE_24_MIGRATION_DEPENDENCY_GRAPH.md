# PHASE 24 — MIGRATION DEPENDENCY GRAPH

**Mission:** Phase 24 — PostgreSQL Baseline Schema Forensic Analysis & Preparation

---

## 1. Execution Dependency Sequence

```
[Stage 0: PostgreSQL 15.20 Baseline Prerequisites]
  ├── Extensions: pgcrypto, uuid-ossp
  ├── Roles: anon, authenticated, service_role
  └── Auth Compatibility: auth schema, auth.users, auth.jwt(), auth.uid()
        │
        ▼
[Stage 1: Missing Pre-Migration Base Schema (BLOCKED)]
  └── reservas_alquiler, servicios_alquiler, early profiles/cursos/inscripciones
        │
        ▼
[Stage 2: Original Migrations (20240101000000 .. 20260326000000)]
  ├── Academy Core (00–25) -> requires pgcrypto, auth.users
  ├── Hardening & Gamification (26–35)
  ├── Stripe, Rentals & Fleet (36–61) -> requires uuid-ossp, Stage 1 tables
  ├── 2024 Feature Batch -> requires uuid-ossp
  ├── 2025 Atomic & Multitenancy
  └── 2026 Platform & GIS/AI -> BLOCKED on standard postgres:15 (postgis, vector)
        │
        ▼
[Stage 3: Phase 16 Security Remediation]
  ├── 20260401000000_security_remediation_rls.sql
  ├── 20260401000001_security_remediation_rpc_and_integrity.sql
  └── 20260402000000_mission13_db_remediation.sql
        │
        ▼
[Stage 4: Phase 17 Notion M2M]
  ├── 20260403000000_notion_m2m_idempotency.sql (requires service_role)
  └── 20260403000001_notion_m2m_trigger_candidate.sql (requires pgcrypto, pg_net stub)
        │
        ▼
[Stage 5: SQL Regression Tests]
  └── supabase/tests/mission08_rls_and_rpc_security.sql (wrapped in BEGIN ... ROLLBACK)
```

---

## 2. Identified Conflicts & Blockers

1. **Duplicate Timestamp Prefixes:** `20240101000003`, `20240101000004`, `20240101000032`, `20240101000050`, `20240523000000` (13 files), `20260219000000`, `20260222000000` (4 files).
2. **Missing Base DDL:** `reservas_alquiler`, `servicios_alquiler` (and early core tables) have no `CREATE TABLE` in `supabase/migrations/`.
3. **Unavailable Extensions in `postgres:15`:** `postgis`, `vector`, `pg_net`.
