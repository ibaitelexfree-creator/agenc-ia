# PHASE 33 — TRIGGER ROOT CAUSE ANALYSIS

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Date:** 2026-12-22

## 1. Confirmed Root Cause
- **F. Database and repository schema drift / A. Function references a column not present on the table:**
  - `public.profiles` in `getxo_sec_test` has columns: `id, nombre, apellidos, telefono, avatar_url, rol, created_at, updated_at, xp, total_xp`.
  - `public.prevent_profile_privilege_escalation()` (attached via `trg_prevent_profile_privilege_escalation` `BEFORE UPDATE ON public.profiles`) references `OLD.tenant_id` and `NEW.tenant_id`, which do not exist on `public.profiles`.
  - For `service_role` / `postgres`, the function returns `NEW` at the top bypass before reaching `tenant_id`. For non-service-role `authenticated` users, execution reaches `tenant_id` and will fail at runtime with `record "new" has no field "tenant_id"`.
