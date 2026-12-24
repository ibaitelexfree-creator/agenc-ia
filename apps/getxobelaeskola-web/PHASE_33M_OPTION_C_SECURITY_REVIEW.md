# PHASE 33M — OPTION C SECURITY REVIEW

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Date:** 2026-12-22

- **Decision:** **APPROVE FOR OPERATOR AUTHORIZATION**
- Option C removes `OLD.tenant_id` and `NEW.tenant_id` (absent on `public.profiles`) while preserving `IS DISTINCT FROM` checks on `rol`, `xp`, and `total_xp`, `SECURITY DEFINER`, and `SET search_path = public, pg_temp`.
