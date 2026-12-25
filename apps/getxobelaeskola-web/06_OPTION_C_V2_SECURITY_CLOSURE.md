# 06 — OPTION C-v2 SECURITY CLOSURE

**Phase:** 33M-14 (Schema-First SQL Validation & Privilege Closure — STRICT READ-ONLY)

- **Installed Defect (`CATALOG VERIFIED`):** `current_user = 'postgres'` bypasses all checks inside `postgres`-owned `SECURITY DEFINER` `prevent_profile_privilege_escalation()`.
- **Option C-v2 (`PROPOSED`):** `auth.role() = 'service_role' OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL)`.
- **Dependency:** Requires `profiles.tenant_id` from `01_SCHEMA_FIRST_COMPLETE_MIGRATION.md`.
- **Runtime Status:** `NOT VERIFIED` (`RT-01`–`RT-10` not executed).
