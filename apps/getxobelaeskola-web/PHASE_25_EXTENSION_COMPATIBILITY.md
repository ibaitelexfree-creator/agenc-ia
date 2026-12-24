# PHASE 25 — EXTENSION COMPATIBILITY

**Mission:** Phase 25 — Controlled PostgreSQL Baseline Construction & Schema Reconciliation

---

## 1. Security Baseline Extensions

| Extension | Status in `getxo-sec-test` | Required By | Plan |
|---|---|---|---|
| `plpgsql` | **Runtime Verified** (installed) | Core PostgreSQL / all PL/pgSQL functions | No action needed |
| `pgcrypto` | **Designed** (not yet installed) | `20240101000016`, `20260403000001` (`hmac`) | Verify in `pg_available_extensions`, then `CREATE EXTENSION IF NOT EXISTS pgcrypto;` |
| `uuid-ossp` | **Designed** (not yet installed) | 5 migrations using `uuid_generate_v4()` | Verify in `pg_available_extensions`, then `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";` |

---

## 2. Out-of-Scope / Unavailable Extensions in `postgres:15`

- `postgis` (`20260222000000_create_bitacora_rutas.sql`, `20260222_gis_logbook.sql`): Not in standard `postgres:15`. Excluded from security baseline.
- `vector` (`20260222_semantic_cache.sql`): Not in standard `postgres:15`. Excluded from security baseline.
- `pg_net` (`20260403000001_notion_m2m_trigger_candidate.sql`): Not in standard `postgres:15`. A local `net.http_post` stub can only validate SQL/HMAC payload construction, **not** async HTTP delivery.
