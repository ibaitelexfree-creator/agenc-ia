# PHASE 24 — MIGRATION INVENTORY

**Mission:** Phase 24 — PostgreSQL Baseline Schema Forensic Analysis & Preparation  
**Date:** 2026-12-20  
**Git Branch:** `develop`  
**Git HEAD:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac`  
**Scope:** `supabase/migrations/*.sql` (118 files)

---

## 1. Executive Summary

The repository contains **118 SQL migration files** in `supabase/migrations/` spanning timestamps from `20240101000000` through `20260403000001`.

Key forensic findings:
1. **Non-Idempotent & Conflicting Timestamps:** Multiple files share identical timestamp prefixes (e.g., `20240101000003_*`, `20240101000004_*`, `20240101000032_*`, `20240101000050_*`, `20240523000000_*` [13 files], `20260219000000_*`, `20260222000000_*`).
2. **Missing Base Tables:** Core tables (`public.reservas_alquiler`, `public.servicios_alquiler`, and early `public.profiles` / `public.cursos` / `public.inscripciones` definitions) are altered/indexed/referenced in migrations without corresponding `CREATE TABLE` statements in `supabase/migrations/`, `supabase/schema.sql`, or `supabase/full_recreation.sql`.
3. **Supabase-Specific Extensions:** Migrations reference `pgcrypto`, `uuid-ossp` (`uuid_generate_v4()`), `postgis` (`WITH SCHEMA extensions`), `vector` (`pgvector`), and `pg_net` (`net.http_post`).

---

## 2. Chronological Migration Groups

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

---

## 3. Critical Migration Findings

1. **`20240101000016_motor_certificados.sql` (line 4):** Executes `CREATE EXTENSION IF NOT EXISTS pgcrypto;`.
2. **`20240101000047_create_boats.sql`, `20240101000048_create_maintenance_logs.sql`, `20240101000049_create_sessions.sql`, `20240101000054_financial_edit_history.sql`, `20240523000000_create_instructor_feedback.sql`:** Call `uuid_generate_v4()` without executing `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`.
3. **`20260222000000_create_bitacora_rutas.sql` & `20260222_gis_logbook.sql`:** Execute `CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;`. Fails on standard `postgres:15` without PostGIS installed and `extensions` schema created.
4. **`20260222_semantic_cache.sql`:** Executes `create extension if not exists vector;`. Fails on standard `postgres:15` without `pgvector` installed.
5. **`20260403000001_notion_m2m_trigger_candidate.sql`:** Calls `net.http_post(...)` (`pg_net`) and `hmac(...)` (`pgcrypto`).
