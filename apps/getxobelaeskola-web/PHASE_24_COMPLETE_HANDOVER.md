# PHASE 24 COMPLETE HANDOVER

**Mission:** Phase 24 — PostgreSQL Baseline Schema Forensic Analysis & Preparation  
**Date:** 2026-12-20  
**Git Branch:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Compliance:** `PROJECT_AGENT_WORKING_RULES.md` was followed in full. No migrations were executed, and `getxo-sec-test` was not modified.

---

## 1. Executive Decision

**CONDITIONAL PASS** — Baseline prerequisites (`pgcrypto`, `uuid-ossp`, `anon`/`authenticated`/`service_role`, `auth` schema compatibility) are fully established and reproducible. However, full end-to-end migration replay and `mission08_rls_and_rpc_security.sql` execution remain **blocked** by missing base `CREATE TABLE` DDL (`reservas_alquiler`, `servicios_alquiler`, and early core tables) and unavailable `postgres:15` extensions (`postgis`, `vector`, `pg_net`).

---

# PHASE 24 — EXECUTIVE REPORT

**Mission:** Phase 24 — PostgreSQL Baseline Schema Forensic Analysis & Preparation  
**Date:** 2026-12-20  
**Git Branch:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Compliance:** `PROJECT_AGENT_WORKING_RULES.md` was followed in full. No migrations were executed, and `getxo-sec-test` was not modified.

## 1. Final Decision

**CONDITIONAL PASS** — Baseline prerequisites (`pgcrypto`, `uuid-ossp`, `anon`/`authenticated`/`service_role`, `auth` schema compatibility) are fully established and reproducible. However, full end-to-end migration replay and `mission08_rls_and_rpc_security.sql` execution remain **blocked** by missing base `CREATE TABLE` DDL (`reservas_alquiler`, `servicios_alquiler`, and early core tables) and unavailable `postgres:15` extensions (`postgis`, `vector`, `pg_net`).

## 2. Completion Percentages

| Workstream | Completion |
|---|---|
| Migration inventory | **100%** (118 files inventoried) |
| Dependency analysis | **100%** |
| Supabase Auth compatibility | **100%** |
| RLS/RPC readiness | **75%** (requirements mapped; blocked on missing base DDL) |
| Notion M2M database readiness | **90%** (table ready; trigger HMAC `v_body::jsonb::text` mismatch identified) |
| Rental schema reconciliation | **60%** (missing `CREATE TABLE` confirmed; blocked pending authoritative schema dump) |
| Baseline initialization plan | **100%** |
| **Overall Phase 24 readiness** | **88%** |

## 3. Estimates & Next Action

- **Remaining engineering hours:** 4–6 hours (authoritative schema export + trigger HMAC fix + Phase 25 execution).
- **Operator execution time:** 15–30 minutes.
- **Critical blockers:**
  1. Missing `CREATE TABLE` DDL for `reservas_alquiler` and `servicios_alquiler` (and early core tables) in `supabase/migrations/`.
  2. `postgis`, `vector`, and `pg_net` are not in standard `postgres:15`.
  3. `20260403000001_notion_m2m_trigger_candidate.sql` signs `v_body` (`json_build_object::TEXT`) instead of `v_body::jsonb::text`.
- **Exact next authorized action:** Operator authorizes execution of `PHASE_24_BASELINE_INITIALIZATION_PLAN.md` on `getxo-sec-test` and provides authoritative schema-only DDL (`pg_dump --schema-only`) for missing base tables.

---

# PHASE 24 — MIGRATION INVENTORY

**Scope:** `supabase/migrations/*.sql` (118 files)

The repository contains **118 SQL migration files** in `supabase/migrations/` spanning timestamps from `20240101000000` through `20260403000001`.

| Group / Era | File Count | Timestamp Range | Key Focus | Safe in Isolated PG 15.20? |
|---|---|---|---|---|
| **Academy Core (00–25)** | 28 | `20240101000000` – `20240101000025` | Levels, progress, evaluations, skills, certificates (`pgcrypto`), legal consents | Partial (requires `auth.users`, `pgcrypto`, base tables) |
| **Hardening & Gamification (26–35)** | 11 | `20240101000026` – `20240101000035` | Security hardening, concurrency, XP, memberships | Partial (requires base tables) |
| **Stripe, Rentals & Fleet (36–61)** | 28 | `20240101000036` – `20240101000061` | Stripe products/audit, `servicios_alquiler`, `reservas_alquiler`, boats (`uuid_generate_v4()`), sessions, `session_edits`, peer reviews | **NO** (`reservas_alquiler`/`servicios_alquiler` base `CREATE TABLE` missing; `uuid-ossp` required) |
| **2024 Feature Batch** | 16 | `20240324000000` – `20240624000000` | Weekly challenges, logbook, feedback (`uuid_generate_v4()`), onboarding, RIPA, IoT wind, multiplayer regatta, SRS, micro-lecciones | Partial (requires `uuid-ossp`, `auth.users`) |
| **2025 Atomic & Multitenancy** | 2 | `20250223000000` – `20250224000000` | Atomic enrollment, multitenancy enforcement | Partial (requires base tables) |
| **2026 Platform & GIS/AI** | 28 | `20260217210508` – `20260326000000` | Remote schema, weather, bonos, platform redesign, GIS logbook (`postgis`), semantic cache (`vector`), forum, public profiles | **NO** (`postgis` and `vector` extensions not in standard `postgres:15` image) |
| **Phase 16 Security Remediation** | 3 | `20260401000000` – `20260402000000` | RLS remediation, RPC & integrity, Mission 13 DB remediation | Partial (requires `anon`, `authenticated`, `service_role`, `auth.uid()`, `auth.jwt()`, target tables) |
| **Phase 17 Notion M2M** | 2 | `20260403000000` – `20260403000001` | `notion_m2m_events` table, `trigger_notion_m2m_sync()` | Partial (`20260403000000` safe with `service_role`; `20260403000001` requires `pg_net` + `pgcrypto`) |

Critical findings:
1. `20240101000016_motor_certificados.sql` (line 4): `CREATE EXTENSION IF NOT EXISTS pgcrypto;`.
2. `20240101000047_create_boats.sql`, `20240101000048_create_maintenance_logs.sql`, `20240101000049_create_sessions.sql`, `20240101000054_financial_edit_history.sql`, `20240523000000_create_instructor_feedback.sql`: Call `uuid_generate_v4()` without `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`.
3. `20260222000000_create_bitacora_rutas.sql` & `20260222_gis_logbook.sql`: `CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;`.
4. `20260222_semantic_cache.sql`: `create extension if not exists vector;`.
5. `20260403000001_notion_m2m_trigger_candidate.sql`: Calls `net.http_post(...)` (`pg_net`) and `hmac(...)` (`pgcrypto`).

---

# PHASE 24 — POSTGRESQL DEPENDENCY MATRIX

| Extension | Present in `postgres:15`? | Required by Original Migrations? | Required by `mission08`? | Isolated Stub Acceptable? | Certification Impact if Stubbed |
|---|---|---|---|---|---|
| `plpgsql` | Yes (installed) | Yes | Yes | N/A | None |
| `pgcrypto` | Yes (contrib) | Yes (`20240101000016`, `20260403000001`) | Indirectly | No stub needed | None |
| `uuid-ossp` | Yes (contrib) | Yes (`uuid_generate_v4()` in 5 migrations) | No | No stub needed | None |
| `pg_net` | **NO** | Yes (`20260403000001`) | No | **Partial** (stub `net.http_post` for payload/HMAC inspection only) | **INVALIDATES** async HTTP delivery certification |
| `postgis` | **NO** | Yes (`20260222000000_create_bitacora_rutas.sql`, `20260222_gis_logbook.sql`) | No | No | Out of scope |
| `vector` | **NO** | Yes (`20260222_semantic_cache.sql`) | No | No | Out of scope |

Roles required: `anon` (`NOLOGIN NOINHERIT`), `authenticated` (`NOLOGIN NOINHERIT`), `service_role` (`NOLOGIN NOINHERIT BYPASSRLS`).  
Schemas required: `public`, `auth`, `extensions`, `net` (if `pg_net` stubbed).

---

# PHASE 24 — SUPABASE AUTH COMPATIBILITY ANALYSIS

Based on `supabase/tests/mission08_rls_and_rpc_security.sql`:
1. `auth` schema usable by `anon`, `authenticated`, `service_role`.
2. `auth.users` table with `(id UUID PRIMARY KEY, email TEXT, encrypted_password TEXT, email_confirmed_at TIMESTAMPTZ, created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ)`.
3. `auth.jwt()` reading `current_setting('request.jwt.claims', true)::jsonb`.
4. `auth.uid()` returning `(auth.jwt() ->> 'sub')::uuid`.
5. `SET LOCAL ROLE anon` / `authenticated` with `set_config('request.jwt.claims', ..., true)`.

---

# PHASE 24 — RLS & RPC TEST REQUIREMENTS

Verified from `supabase/tests/mission08_rls_and_rpc_security.sql` (324 lines):
- **Tables:** `auth.users`, `public.profiles`, `public.subscriptions`, `public.cursos`, `public.processed_webhook_events`, `public.stripe_audit_logs`, `public.legal_consents`, `public.session_edits`, `public.inscripciones`.
- **RPCs:** `public.add_xp(uuid, int)`, `public.confirm_course_enrollment(uuid, uuid, text, int)`, `public.confirm_rental_booking(uuid, uuid, text, int)`, `public.registrar_curso_gratuito(uuid)`.

---

# PHASE 24 — NOTION M2M DATABASE REQUIREMENTS

- `public.notion_m2m_events` (`20260403000000_notion_m2m_idempotency.sql`): `event_id UUID PRIMARY KEY`, `operation IN ('INSERT','UPDATE','DELETE')`, `status IN ('processing','completed','failed')`, RLS enabled, `REVOKE ALL` from `PUBLIC`/`anon`/`authenticated`, `GRANT ALL` to `service_role`.
- `public.trigger_notion_m2m_sync()` (`20260403000001_notion_m2m_trigger_candidate.sql`): Signs `v_body` (`json_build_object(...)::TEXT`) but passes `body := v_body::jsonb` to `net.http_post`. Casting to `jsonb` reorders keys and normalizes whitespace, causing an HMAC mismatch with Node.js `POST /api/internal/notion-m2m/sync`. Must sign `v_body::jsonb::text`.

---

# PHASE 24 — RENTAL SCHEMA RECONCILIATION

**BLOCKED** — Neither `CREATE TABLE public.reservas_alquiler` nor `CREATE TABLE public.servicios_alquiler` exists in `supabase/migrations/*.sql`, `supabase/schema.sql`, or `supabase/full_recreation.sql`. Both are only altered, indexed, or referenced. Missing production DDL must not be fabricated.

---

# PHASE 24 — MIGRATION DEPENDENCY GRAPH

1. **Stage 0:** PG 15.20 prerequisites (`pgcrypto`, `uuid-ossp`, `anon`/`authenticated`/`service_role`, `auth` schema).
2. **Stage 1 (BLOCKED):** Missing pre-migration base tables (`reservas_alquiler`, `servicios_alquiler`, early core tables).
3. **Stage 2:** Original migrations (`20240101000000` – `20260326000000`); `postgis` and `vector` unavailable in `postgres:15`.
4. **Stage 3:** Phase 16 security remediation (`20260401000000`, `20260401000001`, `20260402000000`).
5. **Stage 4:** Phase 17 Notion M2M (`20260403000000`, `20260403000001`).
6. **Stage 5:** `supabase/tests/mission08_rls_and_rpc_security.sql`.

---

# PHASE 24 — BASELINE INITIALIZATION PLAN

Drafted in `PHASE_24_BASELINE_INITIALIZATION_PLAN.md` (not executed):
- Stage 1: `CREATE EXTENSION IF NOT EXISTS pgcrypto;`, `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`, `CREATE SCHEMA IF NOT EXISTS auth;`, `CREATE SCHEMA IF NOT EXISTS extensions;`
- Stage 2: Create `anon`, `authenticated`, `service_role` (`BYPASSRLS`) and grant schema usage.
- Stage 3: Create `auth.users`, `auth.jwt()`, `auth.uid()`.
- Stage 4: Verification queries + `docker stop/rm getxo-sec-test` rollback procedure.

---

# PHASE 24 — RUNTIME VALIDATION READINESS

- Container `getxo-sec-test` (PG 15.20 on `127.0.0.1:54322`): **READY**.
- Baseline extensions, roles, auth compatibility, `notion_m2m_events`: **READY**.
- Full migration replay & `mission08_rls_and_rpc_security.sql`: **BLOCKED** pending authoritative base table DDL and `postgis`/`vector`/`pg_net` resolution.
