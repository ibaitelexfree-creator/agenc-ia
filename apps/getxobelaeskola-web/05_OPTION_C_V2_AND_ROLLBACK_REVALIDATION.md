# 05 — OPTION C-v2 AND ROLLBACK REVALIDATION

**Phase:** 33M-8 (Technical Design Correction — STRICT READ-ONLY)

---

## 1. Option C-v2 Revalidation (CATALOG VERIFIED + INFERRED)
- **Installed Defect:** `current_user IN ('postgres', 'supabase_admin', 'service_role')` is always `TRUE` inside `postgres`-owned `SECURITY DEFINER` `prevent_profile_privilege_escalation()`.
- **Option C-v2:** `auth.role() = 'service_role' OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL)` is safe across PostgREST, Supavisor, and direct admin sessions (`INFERRED`; runtime tests `NOT EXECUTED — AUTHORIZATION REQUIRED`).
- **Tenant Dependency:** Option C-v2 references `OLD.tenant_id` and `NEW.tenant_id`, which requires `tenant_id` on `public.profiles` (Objective 3).

## 2. Least-Privilege Rollback Model (PROPOSED ONLY — NOT EXECUTED)
- `profiles_leaderboard_backup_33m8` with `PRIMARY KEY (id)`, `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, `REVOKE ALL FROM PUBLIC, anon, authenticated`.
- **Recovery Permissions:** Executed by `postgres` / `service_role` (which bypasses `FORCE ROW LEVEL SECURITY` only if `postgres` is table owner? Note: `FORCE ROW LEVEL SECURITY` applies even to table owner `postgres` unless `rolbypassrls = t`! Since `postgres` has `rolbypassrls = t` in `pg_roles` (`CATALOG VERIFIED`), `postgres` and `service_role` can still read/restore it, while `authenticated` and `anon` are completely blocked).
- **Final Decision:** **ACCEPTED — DESIGN ONLY**.
