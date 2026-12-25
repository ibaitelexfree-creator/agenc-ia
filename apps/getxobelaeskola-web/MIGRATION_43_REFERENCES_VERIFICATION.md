# MIGRATION 43 REFERENCES VERIFICATION

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  

## Summary

All **43** `REFERENCES <table>` occurrences that precede `CREATE TABLE` in `supabase/migrations/` resolve to **3** distinct `public` tables:

| Target Table | Occurrences | Earliest Reference | Earliest `CREATE TABLE` in Migrations | Classification |
|---|---|---|---|---|
| `public.niveles_formacion` | **1** | `[0] 20240101000000_fix_missing_cursos.sql:7` | `[1] 20240101000001_academia_fase1_niveles.sql:6` | **CONFIRMED ORDERING DEFECT** |
| `public.profiles` | **41** | `[2] 20240101000002_academia_fase2_progreso.sql:8` | `[112] 20260326000000_photo_voting_system.sql` | **CONFIRMED ORDERING DEFECT** |
| `public.reservas_alquiler` | **1** | `[58] 20240101000054_financial_edit_history.sql:5` | **None** (never created in 121 migrations) | **CONFIRMED ORDERING DEFECT** |

Every single one of the 43 occurrences is a **CONFIRMED ORDERING DEFECT** on a clean database (0 false positives, 0 existing bootstrap dependencies).
