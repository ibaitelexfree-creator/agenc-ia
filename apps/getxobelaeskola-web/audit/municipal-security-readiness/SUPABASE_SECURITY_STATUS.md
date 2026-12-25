# SUPABASE SECURITY STATUS — GETXO BELA ESKOLA

## 1. Repository SQL Controls (Implemented in Git)
- **Migrations**: `supabase/migrations/20260404000000_phase33m_security_remediation.sql`, `20260404000001_phase33m27_multitenancy_and_leaderboard_closure.sql`, `20260404000002_phase33m29_horas_navegacion_grants.sql`.
- **Privilege Escalation (`prevent_profile_privilege_escalation()`)**: Defined in `20260404000000_phase33m_security_remediation.sql` with `SECURITY DEFINER` and `SET search_path TO 'public', 'pg_temp'`, paired with column-level `GRANT SELECT` / `GRANT UPDATE` restrictions on `profiles`.
- **Leaderboard UUID Exposure**: Remediated in SQL via privacy-preserving `get_leaderboard()` RPC (`SET search_path TO 'public', 'pg_temp'`, `REVOKE ALL` / `GRANT EXECUTE` to `authenticated`).
- **SECURITY DEFINER**: Hardened with explicit `search_path` in Phase 33M migrations.

## 2. Live DEVELOP Database State (`wdxdxwwnvaekpttvchpy`)
- **Verified State (Mission 11D, 2026-12-23)**: `getxobelaeskola-develop` (`wdxdxwwnvaekpttvchpy`) is `ACTIVE_HEALTHY` and linked, **but has 0 tables in `public` schema**.
- **Impact**: None of the RLS policies, triggers (`prevent_profile_privilege_escalation`), or RPCs (`get_leaderboard`) are active on DEVELOP yet.
- **Production (`xbledhifomblirxurtyv`)**: Untouched and isolated.
