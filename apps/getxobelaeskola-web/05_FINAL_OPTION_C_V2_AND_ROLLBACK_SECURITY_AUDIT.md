# 05 — FINAL OPTION C-v2 AND ROLLBACK SECURITY AUDIT

**Phase:** 33M-9 (Final SQL Security Audit & Runtime Readiness Verification — STRICT READ-ONLY)

## 1. Option C-v2 Execution Contexts (`CATALOG VERIFIED` + `INFERRED`)
- Installed `prevent_profile_privilege_escalation()` (`SECURITY DEFINER`, owner `postgres`) has `current_user IN ('postgres', 'supabase_admin', 'service_role')` which is **always TRUE** (`CATALOG VERIFIED`).
- Option C-v2 (`auth.role() = 'service_role' OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL)`) evaluates `FALSE` for all PostgREST `authenticated`/`anon`/pooler/missing-JWT requests and `TRUE` only for `service_role` JWT or direct `postgres`/`supabase_admin` sessions without JWT.
- **Final Decision:** **APPROVED WITH CONDITIONS** (Runtime tests `NOT VERIFIED`).

## 2. Rollback Model (`profiles_leaderboard_backup_33m8`)
- `PRIMARY KEY (id)`, `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, `REVOKE ALL FROM PUBLIC, anon, authenticated`.
- `postgres` and `service_role` retain `rolbypassrls = t` (`CATALOG VERIFIED`), enabling least-privilege recovery without exposing backup data to `authenticated`/`anon`.
- Selective restoration preserves post-backup user preference changes.
- **Final Decision:** **APPROVED WITH CONDITIONS** (Dry-run `NOT VERIFIED`).
