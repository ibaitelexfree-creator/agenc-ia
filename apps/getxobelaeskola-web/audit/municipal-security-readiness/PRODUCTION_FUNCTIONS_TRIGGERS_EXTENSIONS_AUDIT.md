# PRODUCTION FUNCTIONS, TRIGGERS & EXTENSIONS AUDIT

**Target Project:** `xbledhifomblirxurtyv` (`getxobelaeskola-production`)  
**Date:** 2026-12-24  

## 1. Public Functions (Q4 — VERIFIED, 15 rows, no bodies inspected)

- **Total `public` functions:** `15`
- **`SECURITY DEFINER` functions:** `9`
- **`SECURITY DEFINER` without `function_settings` (`search_path` not set):** `8`:
  - `add_xp`, `completar_desafio_diario`, `es_staff`, `evaluar_habilidades`, `handle_new_user`, `merge_respuestas_autosave`, `registrar_actividad_alumno`, `verificar_desbloqueos_dependencias`

## 2. Non-Internal Triggers (Q5 — VERIFIED, 16 rows)

- `16` non-internal triggers in `public`.

## 3. Extensions (Q8 — VERIFIED, 7 rows)

- `pg_graphql` (`1.5.11`), `pg_net` (`0.19.5`), `pg_stat_statements` (`1.11`), `pgcrypto` (`1.3`), `plpgsql` (`1.0`), `supabase_vault` (`0.3.1`), `uuid-ossp` (`1.1`).
