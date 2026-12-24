# MIGRATION SAFE REMEDIATION MASTER HANDOVER

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  
**Final Decision:** **FAIL** — Additional critical migration defects discovered (43 unresolved `REFERENCES` before `CREATE TABLE`, including `public.profiles` in migration #3, plus 8 duplicate timestamp groups).

---

## 1. Executive Summary

- **Primary Blocker:** `20240101000000_fix_missing_cursos.sql` references `public.niveles_formacion(id)` before `20240101000001_academia_fase1_niveles.sql` creates `public.niveles_formacion`.
- **Additional Critical Defects:** Static analysis of all 121 migrations revealed **43** `REFERENCES <table>` occurrences before `CREATE TABLE` (notably `public.profiles` starting at `20240101000002_academia_fase2_progreso.sql` and `public.reservas_alquiler` at `20240101000054_financial_edit_history.sql`), plus **8 duplicate timestamp groups**.
- **Remote History Status:** `UNKNOWN` for both Production (`xbledhifomblirxurtyv`) and DEVELOP (`wdxdxwwnvaekpttvchpy`) under read-only local boundaries.

## 2. Recommended Strategy

- **Recommended Option:** **Option D (8.5 / 10.0)** — Reconcile Production `supabase_migrations.schema_migrations` (read-only), then generate a clean-slate baseline migration (or ordered pre-baseline for `profiles` + `cursos` FK split) so all 121 migrations initialize cleanly.

## 3. Exact Next Steps

1. Authorize a read-only query of `supabase_migrations.schema_migrations` on `xbledhifomblirxurtyv` and `public` schema check on `wdxdxwwnvaekpttvchpy`.
2. Authorize and apply the selected remediation (Option D) in a dedicated mission.
3. Re-run `supabase start` locally to verify all 121 migrations and execute the 13 post-migration security tests.
