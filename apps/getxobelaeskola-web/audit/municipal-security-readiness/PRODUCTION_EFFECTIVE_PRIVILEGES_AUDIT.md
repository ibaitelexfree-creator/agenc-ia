# PRODUCTION EFFECTIVE PRIVILEGES AUDIT

**Target Project:** `xbledhifomblirxurtyv`  
**Date:** 2026-12-24  

## Schema Privileges (Q3 — VERIFIED, 6 rows)

- `public`: `anon`, `authenticated`, `service_role` all have `USAGE = True`, `CREATE = False`.
- `storage`: `anon`, `authenticated`, `service_role` all have `USAGE = True`, `CREATE = False`.

## Table & Function Privileges (Q2 & Q4 — VERIFIED)

- `Q2` (`177` rows): Evaluated `has_table_privilege` for `59` `public` tables × `3` roles (`anon`, `authenticated`, `service_role`).
- `Q4` (`15` rows): Evaluated `has_function_privilege(..., 'EXECUTE')` for all `15` `public` functions; `8` of `9` `SECURITY DEFINER` functions allow `anon` and `authenticated` `EXECUTE`.
