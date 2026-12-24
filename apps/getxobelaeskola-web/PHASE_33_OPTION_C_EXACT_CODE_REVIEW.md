# PHASE 33 — OPTION C EXACT CODE REVIEW

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Date:** 2026-12-22

- **Line-by-line comparison:** Option C removes `AND tenant_id IS NOT DISTINCT FROM OLD.tenant_id` and `IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id` while preserving `rol`, `xp`, `total_xp` checks using `IS DISTINCT FROM`, `SECURITY DEFINER`, and `SET search_path = public, pg_temp`.
- **Security invariants:** All existing protections on `rol`, `xp`, and `total_xp` are preserved; no invariant is weakened.
