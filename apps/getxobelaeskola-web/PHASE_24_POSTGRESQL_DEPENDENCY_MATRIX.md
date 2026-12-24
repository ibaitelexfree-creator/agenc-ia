# PHASE 24 — POSTGRESQL DEPENDENCY MATRIX

**Mission:** Phase 24 — PostgreSQL Baseline Schema Forensic Analysis & Preparation  
**Target Container:** `getxo-sec-test` (`postgres:15`, PostgreSQL 15.20)

---

## 1. Extensions Matrix

| Extension | Present in `postgres:15`? | Required by Original Migrations? | Required by SQL Test Suite (`mission08`)? | Isolated Stub Acceptable? | Certification Impact if Stubbed |
|---|---|---|---|---|---|
| `plpgsql` | Yes (installed) | Yes | Yes | N/A (native) | None |
| `pgcrypto` | Yes (available in contrib) | Yes (`20240101000016`, `20260403000001`) | Indirectly (`gen_random_uuid()` is built-in PG13+, `hmac()` requires `pgcrypto`) | No stub needed; install real `pgcrypto` | None (real extension) |
| `uuid-ossp` | Yes (available in contrib) | Yes (`uuid_generate_v4()` in 5 migrations) | No | No stub needed; install real `uuid-ossp` | None (real extension) |
| `pg_net` | **NO** | Yes (`20260403000001_notion_m2m_trigger_candidate.sql`) | No | **Partial** (stub `net.http_post` for payload/HMAC inspection only) | **INVALIDATES** async HTTP delivery certification; only validates trigger SQL/HMAC construction |
| `postgis` | **NO** | Yes (`20260222000000_create_bitacora_rutas.sql`, `20260222_gis_logbook.sql`) | No | No | Out of scope for security baseline |
| `vector` (`pgvector`) | **NO** | Yes (`20260222_semantic_cache.sql`) | No | No | Out of scope for security baseline |

---

## 2. Roles Matrix

| Role | Present in `getxo-sec-test`? | Required Attributes | Required Privileges | Notes |
|---|---|---|---|---|
| `postgres` | Yes | `SUPERUSER` | Full | Existing container superuser |
| `anon` | **NO** | `NOLOGIN NOINHERIT` (or `NOCREATEDB NOCREATEROLE`) | `USAGE` on `public` (and `auth` if needed); **NO** access to PII/audit/webhook tables | Used via `SET LOCAL ROLE anon` in `mission08` |
| `authenticated` | **NO** | `NOLOGIN NOINHERIT` | `USAGE` on `public`, `auth`; subject to RLS policies | Used via `SET LOCAL ROLE authenticated` in `mission08` |
| `service_role` | **NO** | `NOLOGIN NOINHERIT BYPASSRLS` | `USAGE` on `public`, `auth`; `ALL` on `public.notion_m2m_events` | Supabase `service_role` bypasses RLS |

---

## 3. Schemas Matrix

| Schema | Present in `getxo-sec-test`? | Required By |
|---|---|---|
| `public` | Yes | All application tables & functions |
| `auth` | **NO** | `auth.users`, `auth.uid()`, `auth.jwt()` |
| `extensions` | **NO** | `20260222000000_create_bitacora_rutas.sql`, `20260222_gis_logbook.sql` |
| `net` | **NO** | `pg_net` (`net.http_post`) in `20260403000001_notion_m2m_trigger_candidate.sql` |
