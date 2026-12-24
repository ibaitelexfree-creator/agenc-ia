# PHASE 33 — OPTION C COMPLETE SQL EVIDENCE

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Date:** 2026-12-22

- **Current Function:** `public.prevent_profile_privilege_escalation()` (`SECURITY DEFINER`, `SET search_path TO 'public', 'pg_temp'`), attached via `trg_prevent_profile_privilege_escalation` (`BEFORE UPDATE ON public.profiles`).
- **Proposed Option C:** Removes `OLD.tenant_id` / `NEW.tenant_id` checks while preserving `rol`, `xp`, and `total_xp` checks using `IS DISTINCT FROM`.
- **Decision:** **APPROVE FOR OPERATOR AUTHORIZATION** (NOT executed).
