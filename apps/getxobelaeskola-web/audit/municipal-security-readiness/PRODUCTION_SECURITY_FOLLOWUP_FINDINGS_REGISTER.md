# PRODUCTION SECURITY FOLLOW-UP FINDINGS REGISTER

**Target Project:** `xbledhifomblirxurtyv`  
**Date:** 2026-12-24  

| ID | Finding | Severity | Status | Remediation Concept (Requires Separate Authorization) |
|---|---|---|---|---|
| `SEC-01` | `public.experiencias` has RLS disabled + full `anon`/`authenticated` `SELECT/INSERT/UPDATE/DELETE` | **HIGH** | **CONFIRMED** | Enable RLS + add least-privilege policies + revoke unnecessary `anon` writes. |
| `SEC-02` | `public.indexing_log` has RLS disabled + full `anon`/`authenticated` `SELECT/INSERT/UPDATE/DELETE` | **HIGH** | **CONFIRMED** | Enable RLS + restrict to `service_role` / staff. |
| `SEC-03` | `public.intentos_evaluacion` has RLS disabled + full `anon`/`authenticated` `SELECT/INSERT/UPDATE/DELETE` | **CRITICAL** | **CONFIRMED** | Enable RLS + restrict to owning student / staff. |
| `SEC-04` | 8 `SECURITY DEFINER` functions (owned by `postgres`) lack `SET search_path` and allow `anon` `EXECUTE` | **MEDIUM/HIGH** | **POTENTIAL** | Set `search_path = pg_catalog, public` (or `pg_temp`) and revoke `EXECUTE` from `anon`/`PUBLIC` where not needed. |
