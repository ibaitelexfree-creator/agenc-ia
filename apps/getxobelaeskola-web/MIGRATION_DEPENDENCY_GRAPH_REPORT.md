# MIGRATION DEPENDENCY GRAPH REPORT

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  

## 1. Summary of Static Scan (121 Migrations)

- **Total `.sql` files:** 121
- **Foreign key references (`REFERENCES <table>`) before `CREATE TABLE` in `public`:** **43** occurrences
- **Duplicate timestamp groups:** **8** groups
- **Files containing `DROP`:** 25
- **Files containing `TRUNCATE`:** 1
- **`SECURITY DEFINER` occurrences:** 79

## 2. Critical Ordering Defects Identified

1. **Defect #1 (Immediate Blocker):**
   - `[0] 20240101000000_fix_missing_cursos.sql` → `REFERENCES public.niveles_formacion(id)`
   - `public.niveles_formacion` is created in `[1] 20240101000001_academia_fase1_niveles.sql`.
2. **Defect #2 (Secondary Blocker — `public.profiles` missing from early migrations):**
   - `[2] 20240101000002_academia_fase2_progreso.sql` (6x), `[3] 20240101000003_academia_fase3_evaluacion.sql` (2x), `[14] 20240101000012_student_skills_system.sql`, `[20] 20240101000018_tracking_accesos_logros.sql`, `[21] 20240101000019_bitacora_personal.sql`, `[40] 20240101000037_robust_stripe_system.sql`, `[43] 20240101000040_marketing_automation.sql`, `[44] 20240101000041_daily_challenges.sql`, `[51] 20240101000048_create_maintenance_logs.sql`, `[52] 20240101000049_create_sessions.sql` (2x), `[58] 20240101000054_financial_edit_history.sql` all reference `public.profiles(id)` before any `CREATE TABLE public.profiles` appears in the migration sequence.
3. **Defect #3 (`reservas_alquiler`):**
   - `[58] 20240101000054_financial_edit_history.sql` references `public.reservas_alquiler` before it is created in the scanned sequence.
4. **Duplicate Timestamp Groups (8 groups):**
   - `20240101000003` (2 files), `20240101000004` (2 files), `20240101000032` (2 files), `20240101000050` (2 files), `20240523000000` (13 files), `20260219000000` (2 files), `20260222000000` (4 files), `20260222` (14 files).
