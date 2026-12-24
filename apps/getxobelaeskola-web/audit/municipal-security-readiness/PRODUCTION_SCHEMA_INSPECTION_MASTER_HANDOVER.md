# PRODUCTION SCHEMA INSPECTION MASTER HANDOVER

**Target Project:** `xbledhifomblirxurtyv` (`getxobelaeskola-production`)  
**Date:** 2026-12-24  
**Final Decision:** **PASS** (9/9 queries executed; `Q1`–`Q8` returned full metadata, `Q9` returned 0 rows)

---

## 1. Query Execution Summary

| Query | Status | UTC Timestamp | Row Count |
|---|---|---|---|
| Q1 (`information_schema.columns`) | OK | 2026-12-24T06:23:04Z | 727 |
| Q2 (`pg_constraint`) | OK | 2026-12-24T06:23:08Z | 172 |
| Q3 (`pg_indexes`) | OK | 2026-12-24T06:23:10Z | 114 |
| Q4 (`pg_proc` metadata) | OK | 2026-12-24T06:23:13Z | 15 |
| Q5 (`pg_trigger`) | OK | 2026-12-24T06:23:15Z | 16 |
| Q6 (`pg_tables` RLS state) | OK | 2026-12-24T06:23:18Z | 59 |
| Q7 (`pg_policies`) | OK | 2026-12-24T06:23:20Z | 81 |
| Q8 (`pg_extension`) | OK | 2026-12-24T06:23:23Z | 7 |
| Q9 (`role_table_grants`) | OK (0 rows) | 2026-12-24T06:23:25Z | 0 |

## 2. Key Findings

- **Schema:** `59` `public` tables (including `profiles`, `niveles_formacion`, `cursos`, `reservas_alquiler`) and `10` `storage` tables.
- **RLS:** `56` `public` tables have RLS enabled; `3` have RLS disabled (`experiencias`, `indexing_log`, `intentos_evaluacion`).
- **Functions:** `9` `SECURITY DEFINER` functions, `8` without `function_settings` (`search_path`).
- **Baseline Readiness:** **READY FOR DESIGN** (separate authorization required to generate/apply baseline).
- **State Confirmation:** No remote or local state was modified.
