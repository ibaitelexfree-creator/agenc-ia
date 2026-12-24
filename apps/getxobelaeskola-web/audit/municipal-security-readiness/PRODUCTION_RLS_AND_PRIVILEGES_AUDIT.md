# PRODUCTION RLS AND PRIVILEGES AUDIT

**Target Project:** `xbledhifomblirxurtyv` (`getxobelaeskola-production`)  
**Date:** 2026-12-24  

## 1. RLS State in `public` (Q6 — VERIFIED, 59 rows)

- **RLS Enabled (`rowsecurity = true`):** **56** tables.
- **RLS Disabled (`rowsecurity = false`):** **3** tables:
  - `public.experiencias`
  - `public.indexing_log`
  - `public.intentos_evaluacion`

## 2. Policies (Q7 — VERIFIED, 81 rows)

- **`public` schema:** **75** policies.
- **`storage` schema:** **6** policies.

## 3. Table Privileges (Q9 — 0 rows)

- `information_schema.role_table_grants` returned **0 rows** under the Management API query role. Table-level grants (`anon`, `authenticated`, `service_role`) remain **UNKNOWN** from this query.
