# 05 — PHASE 33M-18 INSTALLED SECURITY DEFINER INVENTORY

**Phase:** 33M-18 (STRICT READ-ONLY — CATALOG VERIFIED)

- `public.prevent_profile_privilege_escalation()`: Owner `postgres`, `prosecdef = true`, `proconfig = {"search_path=public, pg_temp"}`, `proacl = NULL` (PUBLIC execute).
- `auth.uid()`: Owner `postgres`, `prosecdef = false`, `SQL STABLE`.
- `auth.role()`: Owner `postgres`, `prosecdef = false`, `SQL STABLE`.
