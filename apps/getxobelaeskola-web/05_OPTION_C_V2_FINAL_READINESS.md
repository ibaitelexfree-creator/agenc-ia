# 05 — OPTION C-v2 FINAL READINESS

**Phase:** 33M-10 (Implementation Readiness Gate — STRICT READ-ONLY)

- **Installed Defect (`CATALOG VERIFIED`):** `current_user IN ('postgres', 'supabase_admin', 'service_role')` is always `TRUE` inside `postgres`-owned `SECURITY DEFINER` `prevent_profile_privilege_escalation()`.
- **Option C-v2 (`PROPOSED`):** `auth.role() = 'service_role' OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL)`.
- **Tenant Isolation:** Depends on `tenant_id` on `public.profiles` (Objective 3).
- **Readiness Decision:** **DESIGN READY** / **RUNTIME NOT VERIFIED** (Blocked pending `RT-01`–`RT-10`).
