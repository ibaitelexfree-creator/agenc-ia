# PHASE 21 — DELIVERABLE F: RUNTIME RESUMPTION GATE

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Rule:** No gate may be marked **PASS** without sanitized, verifiable evidence.

---

| Gate | Requirement | Minimum Required Evidence | Current Status |
|------|-------------|---------------------------|----------------|
| **GATE 1** | An isolated PostgreSQL 15+ environment is available | `SELECT version();` output showing PostgreSQL 15+ on `127.0.0.1:54322` (or local socket) | **BLOCKED** |
| **GATE 2** | Database identity and isolation are verified | `SELECT current_database(), inet_server_addr(), inet_server_port();` showing `getxo_sec_test` and local-only binding | **BLOCKED** |
| **GATE 3** | Required schema and extensions are available | `pg_extension` showing `pgcrypto` (and `pg_net` or approved stub) + `pg_roles` showing `anon`, `authenticated`, `service_role` + baseline `auth`/`public` tables | **BLOCKED** |
| **GATE 4** | Migration execution is authorized in the isolated environment | `psql -v ON_ERROR_STOP=1` logs for Phase 16 (`20260401*`, `20260402*`) and Phase 17/18 (`20260403*`) migrations | **BLOCKED** |
| **GATE 5** | An authorized Notion test workspace is available for external API testing | Operator confirmation of non-production Notion test workspace + local `NOTION_API_KEY` configured | **BLOCKED** |
