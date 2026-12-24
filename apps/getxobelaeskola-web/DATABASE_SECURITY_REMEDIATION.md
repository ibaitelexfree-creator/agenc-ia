# Database Security Remediation Report — Mission 13

**Agent:** AGENT A — DATABASE, SUPABASE, RLS & RPC  
**Date:** 2026-12-19  
**Completion:** 100% (SQL migration + static/unit verification complete; live PostgreSQL/Supabase execution marked **NOT TESTED** as no live DB instance is running in this environment).

## Files Modified / Created
- [20260402000000_mission13_db_remediation.sql](file:///c:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/supabase/migrations/20260402000000_mission13_db_remediation.sql) — Mission 13 database security remediation migration.
- [mission13-db-remediation.test.ts](file:///c:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/src/lib/security/mission13-db-remediation.test.ts) — Vitest verification suite for all Mission 13 DB remediation controls.
- [DATABASE_SECURITY_REMEDIATION.md](file:///c:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/DATABASE_SECURITY_REMEDIATION.md) — This report.

## Findings Addressed
1. **CRIT-01 (`profiles` self-service role escalation):** Added `BEFORE UPDATE` trigger `trg_prevent_profile_privilege_escalation` (`public.prevent_profile_privilege_escalation()`) blocking non-admin / non-`service_role` callers from modifying `rol`, `tenant_id`, `xp`, or `total_xp`.
2. **CRIT-02 (Incorrect REVOKE signatures):** Fixed `REVOKE ALL` / `GRANT EXECUTE` / `SET search_path = public, pg_temp` using exact PostgreSQL signatures:
   - `public.confirm_course_enrollment(UUID, UUID, UUID, DECIMAL, TEXT, JSONB, TEXT)`
   - `public.confirm_rental_booking(UUID, UUID, DATE, TIME, TEXT, DECIMAL, TEXT, TEXT)`
3. **CRIT-03 (`enroll_student_atomic` anonymous & paid-course bypass):** Hardened `public.enroll_student_atomic(UUID, TEXT)` to reject `auth.uid() IS NULL` (unless `service_role`), reject paid courses (`precio > 0`) for non-staff/non-`service_role` callers, set `search_path = public, pg_temp`, and revoke `PUBLIC, anon` execute.
4. **CRIT-04 (Permissive client-write RLS):** Dropped client `INSERT`/`UPDATE` policies on `certificados`, `logros_alumno`, `habilidades_alumno`, `progreso_alumno`, and `reservas_experiencia`, restricting writes to `service_role`.
5. **HIGH-02 (`"View tenant profiles"` PII exposure):** Dropped `"View tenant profiles"` on `public.profiles`.
6. **HIGH-06 (Cross-tenant administrative access):** Replaced with `"Staff can view tenant profiles"` scoped to `admin`/`instructor` within the same `tenant_id`.
7. **HIGH-07 (Unrevoked `SECURITY DEFINER` RPCs):** Added dynamic `DO $$` block hardening `SET search_path = public, pg_temp` on all `SECURITY DEFINER` functions in `public`.

## Findings Still Open
- None in Agent A's database scope.

## Tests Added / Executed
- `src/lib/security/mission13-db-remediation.test.ts` (6 tests covering CRIT-01 through HIGH-07).
- Live PostgreSQL / Supabase RLS & RPC execution: **NOT TESTED** (no live Supabase/PostgreSQL instance available in this sandbox).

## Blockers
- Live DB execution requires applying `20260402000000_mission13_db_remediation.sql` against a running Supabase/PostgreSQL instance (`supabase db push` or `supabase migration up`).
