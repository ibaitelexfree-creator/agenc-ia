# PHASE 10F-22: IMPLEMENTATION DESIGN

**Scope:** Proposed implementation plan for Option A (Consolidated Baseline outside `supabase/migrations/`).  
**Status:** **DESIGN ONLY — NOT IMPLEMENTED.**

## 1. Proposed Directory Structure
- `supabase/baselines/develop_baseline.sql` (new file, outside `supabase/migrations/`)
- `supabase/baselines/init_fresh_develop.ps1` (optional helper script for local fresh init)
- `supabase/migrations/` (118 historical files — **100% UNCHANGED**)

## 2. Implementation & Protection Procedure
1. **Baseline SQL Generation:** Derive `develop_baseline.sql` from `canonical_schema.sql` (excluding `CREATE SCHEMA public` if already present, ensuring idempotent extension checks).
2. **Non-Public Prerequisites:** Provided by `supabase start` (Docker local stack: `auth`, `extensions`, `supabase_functions`).
3. **Seed Data Separation:** Keep reference/seed data in `supabase/seed.sql`, never inside `develop_baseline.sql`.
4. **Migration History Initialization:** After applying `develop_baseline.sql` to a fresh local DB, run `supabase migration repair <version> --status applied --local` for historical versions.
5. **Accidental Execution Protection:** Because `develop_baseline.sql` lives in `supabase/baselines/` (not `supabase/migrations/`), `supabase db push` and `supabase migration up` will **never** execute it on existing DEVELOP or Production.
6. **Future Migrations:** New schema changes are added as forward migrations in `supabase/migrations/` with timestamps `> 20260403000001`.
7. **Security Findings Carry-Forward (Phase G):**
   - Preserve all 3 tables without RLS, 7 RLS-enabled tables with 0 policies, 27 broad policies, and 12 `SECURITY DEFINER` functions **as-is** in the baseline so it matches `canonical_schema.sql` 1:1.
   - Propose fixes (enabling RLS on `experiencias`, `indexing_log`, `intentos_evaluacion`, and adding `SET search_path = pg_catalog, public` to the 10 `SECURITY DEFINER` functions) as **separate, reviewable forward migrations** after baseline validation.

## 3. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase E & G: Implementation Design & Security Carry-Forward | 100% | 2.0–3.0h (Future implementation) |
