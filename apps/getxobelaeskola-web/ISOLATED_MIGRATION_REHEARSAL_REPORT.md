# ISOLATED MIGRATION REHEARSAL REPORT

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  
**Target:** Local Supabase (`project_id = "getxobelaeskola"`, PostgreSQL 17.12, `desktop-linux` Docker context)

## 1. Rehearsal Summary

| Metric | Value |
|---|---|
| **Total Migrations in Range** | 121 (`20240101000000_fix_missing_cursos.sql` → `20260404000002_phase33m29_horas_navegacion_grants.sql`) |
| **Migrations Executed** | 1 |
| **Migrations Succeeded** | 0 |
| **Migrations Failed** | 1 (`20240101000000_fix_missing_cursos.sql`) |
| **Migrations Remaining (Unexecuted)** | 120 |

## 2. Execution Log

1. `supabase start` pulled local Supabase images (`postgrest:v17.2-middleware`, `gotrue:v2.200.0`, `storage-api:v1.112.1-node-26.15.1`, `postgres:17.12.0.012`), started PostgreSQL 17.12 locally, initialized the base schema, and seeded globals from `roles.sql`.
2. Applied migration `20240101000000_fix_missing_cursos.sql`:
   - **Result:** FAILED (`MigrationApplyError`)
   - **PostgreSQL Error:** `ERROR: relation "public.niveles_formacion" does not exist (SQLSTATE 42P01)` at statement `0`.
   - **Failing Statement:** `CREATE TABLE IF NOT EXISTS public.cursos (... nivel_formacion_id UUID REFERENCES public.niveles_formacion(id) ON DELETE SET NULL ...)`
3. `supabase start` aborted and stopped the local containers.

## 3. Root Cause & Dependency Analysis

- `20240101000000_fix_missing_cursos.sql` (timestamp `20240101000000`) references `public.niveles_formacion(id)` via a foreign key constraint.
- `public.niveles_formacion` is not created until `20240101000001_academia_fase1_niveles.sql` (timestamp `20240101000001`, line 6).
- Because `20240101000000` sorts before `20240101000001`, initializing an empty database from scratch fails immediately on the first migration.
