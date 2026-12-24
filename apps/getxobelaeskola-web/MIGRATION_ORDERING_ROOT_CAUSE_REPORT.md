# MIGRATION ORDERING ROOT-CAUSE REPORT

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  

## 1. Inspected Migrations

1. `supabase/migrations/20240101000000_fix_missing_cursos.sql` (38 lines)
   - Creates `public.cursos` (`CREATE TABLE IF NOT EXISTS`) with `nivel_formacion_id UUID REFERENCES public.niveles_formacion(id) ON DELETE SET NULL`.
   - Enables RLS on `public.cursos` and creates policy `"Lectura pública cursos"`.
   - Attempts to create trigger `update_cursos_updated_at` calling `public.update_updated_at_column()` inside a `DO $$ ... EXCEPTION WHEN duplicate_object THEN null; WHEN undefined_function THEN null; END $$;` block.
2. `supabase/migrations/20240101000001_academia_fase1_niveles.sql` (174 lines)
   - Creates `public.niveles_formacion` (`CREATE TABLE IF NOT EXISTS`).
   - Alters `public.cursos` (`ADD COLUMN IF NOT EXISTS nivel_formacion_id UUID REFERENCES public.niveles_formacion(id)` and 4 other columns).
   - Creates `public.modulos` (FK → `public.cursos`) and `public.unidades_didacticas` (FK → `public.modulos`).
   - Creates 3 indexes, enables RLS, creates 3 public `SELECT` policies, seeds 7 `niveles_formacion` rows (`ON CONFLICT (slug) DO NOTHING`), defines `public.update_updated_at_column()`, and creates `updated_at` triggers on all 4 tables.

## 2. Root Cause

`20240101000000_fix_missing_cursos.sql` was added as a backfill (`-- 000_fix_missing_cursos.sql`) with timestamp `20240101000000` to ensure `public.cursos` exists before `20240101000001_academia_fase1_niveles.sql` alters it. However, it included `nivel_formacion_id UUID REFERENCES public.niveles_formacion(id) ON DELETE SET NULL` inline, which requires `public.niveles_formacion` to already exist. Because `20240101000000` executes before `20240101000001`, clean-slate initialization fails immediately with `SQLSTATE 42P01: relation "public.niveles_formacion" does not exist`.

## 3. Duplicate-Object Risks

- `public.cursos` already uses `CREATE TABLE IF NOT EXISTS`.
- `update_cursos_updated_at` already uses `EXCEPTION WHEN duplicate_object THEN null`.
- `"Lectura pública cursos"` policy in `20240101000000` does **not** have `DROP POLICY IF EXISTS` or an exception handler; if re-run on a DB where the policy already exists, it would fail with `duplicate_object`.
