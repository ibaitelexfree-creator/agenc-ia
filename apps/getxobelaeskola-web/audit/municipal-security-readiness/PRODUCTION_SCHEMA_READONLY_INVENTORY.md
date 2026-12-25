# PRODUCTION SCHEMA READ-ONLY INVENTORY

**Target Project:** `xbledhifomblirxurtyv` (`getxobelaeskola-production`)  
**Date:** 2026-12-24  

## Summary (VERIFIED)

- **Q1 (`information_schema.columns`):** `727` rows — **59** `public` tables, **10** `storage` tables.
  - `public.profiles`: **EXISTS**
  - `public.niveles_formacion`: **EXISTS**
  - `public.cursos`: **EXISTS**
  - `public.reservas_alquiler`: **EXISTS**
- **Q2 (`pg_constraint` in `public`):** `172` constraints.
- **Q3 (`pg_indexes` in `public`):** `114` indexes.
- **Redactions:** None required (no secrets or credentials observed in `column_default` values).
