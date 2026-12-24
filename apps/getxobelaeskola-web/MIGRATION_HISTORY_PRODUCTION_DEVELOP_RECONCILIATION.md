# MIGRATION HISTORY PRODUCTION & DEVELOP RECONCILIATION

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-24  

## 1. Duplicate Timestamp Reconciliation (Production `xbledhifomblirxurtyv`)

- `20240101000003`: Applied = `academia_fase3_evaluacion` (Unapplied: `fix_phase2_rls`)
- `20240101000004`: Applied = `progreso_academico_recalculo` (Unapplied: `update_evaluaciones_schema`)
- `20240101000032`: Applied = `support_specific_level_badges` (Unapplied: `refactor_progress_calculation`)
- `20240101000050`: Applied = `fix_boats_schema` (Unapplied: `premium_stripe_audit`)
- `20240523000000`, `20260219000000`, `20260222000000`, `20260222`: **0** applied in Production.

## 2. Production-Only Migrations (No Local File)

- `20260217210508` — `remote_schema`
- `20260315153235` — `create_mana_congelados_schema`
- `20260315170000` — `missing_mana_tables`
- `20260315170001` — `fix_reviews_schema`

## 3. Local-Only Migrations (Not Applied in Production)

- **62** local files from `20240523000000_*` through `20260404000002_*`, plus the 4 unapplied `202401010000xx` duplicate-pair files (**66** local files total not recorded in Production `schema_migrations`).
