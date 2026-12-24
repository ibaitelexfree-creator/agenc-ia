# 04 — OPTION C-v2 SECURITY CONTEXT AUDIT

**Phase:** 33M-11 (Final Technical Defect Closure & Evidence Verification — STRICT READ-ONLY)

- **Installed Defect (`CATALOG VERIFIED`):** `current_user IN ('postgres', 'supabase_admin', 'service_role')` is always `TRUE` inside `postgres`-owned `SECURITY DEFINER` `prevent_profile_privilege_escalation()`.
- **Option C-v2 (`PROPOSED`):** `auth.role() = 'service_role' OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL)`.
- **Tenant Isolation:** Depends on `tenant_id` on `public.profiles` (Objective 5).
- **Final Decision:** **DESIGN READY** / **RUNTIME NOT VERIFIED**.
