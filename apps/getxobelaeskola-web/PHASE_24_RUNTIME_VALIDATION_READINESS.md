# PHASE 24 — RUNTIME VALIDATION READINESS

**Mission:** Phase 24 — PostgreSQL Baseline Schema Forensic Analysis & Preparation

---

## 1. Readiness Assessment

| Domain | Readiness | Notes |
|---|---|---|
| **Docker / PG 15.20 Container** | **READY** | `getxo-sec-test` running on `127.0.0.1:54322` |
| **Extensions (`pgcrypto`, `uuid-ossp`)** | **READY** | Available in `postgres:15` contrib |
| **Roles (`anon`, `authenticated`, `service_role`)** | **READY** | Exact SQL defined in Initialization Plan |
| **Auth Compatibility (`auth.users`, `auth.uid()`, `auth.jwt()`)** | **READY** | Exact SQL defined in Initialization Plan |
| **Notion M2M Table (`20260403000000`)** | **READY** | Can run once `service_role` exists |
| **Notion M2M Trigger (`20260403000001`)** | **PARTIAL** | Requires `pg_net` stub; HMAC mismatch (`v_body::jsonb::text`) identified |
| **Full Migration Replay (118 files)** | **BLOCKED** | Missing `reservas_alquiler`/`servicios_alquiler` base `CREATE TABLE` + `postgis`/`vector` |
| **Mission 08 RLS/RPC Test Suite** | **BLOCKED** | Depends on base tables (`profiles`, `subscriptions`, `cursos`, `inscripciones`, etc.) |
