# Phase 33M-30 Migration Chain Audit

## Scope
Reviewed the three Phase 33M remediation migrations in `supabase/migrations/` and their canonical prerequisites (`20260222000000_multi_tenancy.sql`, `supabase/config.toml`):
1. `20260404000000_phase33m_security_remediation.sql`
2. `20260404000001_phase33m27_multitenancy_and_leaderboard_closure.sql`
3. `20260404000002_phase33m29_horas_navegacion_grants.sql`

## 1. `20260404000000_phase33m_security_remediation.sql`
- **Prerequisites**: `public.profiles` (with `id`, `rol`, `xp`, `total_xp`, `created_at`), `public.progreso_alumno`, `public.stripe_audit_logs`, `public.legal_consents`, `public.session_edits`, `public.inscripciones`, `auth.uid()`, `auth.role()`.
- **Objects Created/Altered**:
  - Adds `leaderboard_visibility`, `modules_completed`, `current_streak`, `tenant_id` (default `'e7f8e7f8-e7f8-e7f8-e7f8-e7f8e7f8e7f8'`) to `public.profiles` + `idx_profiles_tenant_id`.
  - Replaces `public.prevent_profile_privilege_escalation()` (`SECURITY DEFINER`, `SET search_path TO 'public', 'pg_temp'`), using `session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL` (never `current_user`).
  - Replaces `public.recalculate_modules_completed(uuid[])` and `public.trg_recalculate_modules_completed()`, and recreates `trigger_update_modules_completed` on `public.progreso_alumno`.
  - Creates `public.get_leaderboard(integer)` (`SECURITY DEFINER`, `SET search_path TO 'public', 'pg_temp'`).
- **Grants/Revokes**:
  - `REVOKE ALL ON public.stripe_audit_logs FROM anon, authenticated;`
  - `REVOKE SELECT, UPDATE ON public.profiles FROM authenticated;`
  - Column-level `GRANT SELECT (...) ON public.profiles TO authenticated;` and `GRANT UPDATE (nombre, apellidos, avatar_url, leaderboard_visibility) ON public.profiles TO authenticated;`
  - `GRANT INSERT ON public.legal_consents TO authenticated;`
  - `GRANT INSERT ON public.session_edits TO authenticated;`
  - `GRANT SELECT ON public.inscripciones TO authenticated;`
  - `REVOKE ALL ON FUNCTION public.get_leaderboard(integer) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.get_leaderboard(integer) TO authenticated;`
- **Idempotency & Ordering**: Wrapped in `BEGIN; ... COMMIT;`. Uses `ADD COLUMN IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP TRIGGER IF EXISTS`. Safe to rerun. Must run **before** `20260404000001`.

## 2. `20260404000001_phase33m27_multitenancy_and_leaderboard_closure.sql`
- **Prerequisites**: `20260404000000` (ensures `profiles.tenant_id` exists) and `auth.uid()`.
- **Objects Created/Altered**:
  - Ensures `public.tenants` exists, enables RLS, and seeds default tenant `'e7f8e7f8-e7f8-e7f8-e7f8-e7f8e7f8e7f8'` (`ON CONFLICT (slug) DO NOTHING`).
  - Adds `profiles_tenant_id_fkey` FK to `public.tenants(id)` if missing.
  - Creates `public.get_current_user_tenant_id()` (`STABLE SECURITY DEFINER`, `SET search_path TO 'public', 'pg_temp'`).
  - Adds `tenant_id` (NOT NULL, default `'e7f8e7f8-e7f8-e7f8-e7f8-e7f8e7f8e7f8'`, FK to `tenants(id)`), index, and `ENABLE ROW LEVEL SECURITY` on 16 core tables if they exist.
  - Updates `public.get_leaderboard(integer)` to filter by `p.tenant_id = public.get_current_user_tenant_id()`.
- **RLS Policies**:
  - `tenants`: `Users can view their own tenant` (`SELECT`, `id = get_current_user_tenant_id()`).
  - `profiles`: `View own profile` (`SELECT`), `Update own profile` (`UPDATE` with `USING` and `WITH CHECK`).
  - `inscripciones`: `Inscripciones propias` (`SELECT`).
  - `progreso_alumno`: `Ver progreso propio` (`SELECT`), `Actualizar progreso propio` (`UPDATE` with `USING` and `WITH CHECK`).
  - `horas_navegacion`: `Ver horas propias` (`SELECT`), `Insertar horas propias` (`INSERT` with `WITH CHECK`).
- **Idempotency & Ordering**: Wrapped in `BEGIN; ... COMMIT;`. Uses `IF NOT EXISTS`, `DROP POLICY IF EXISTS`, `CREATE OR REPLACE FUNCTION`. Safe to rerun.

## 3. `20260404000002_phase33m29_horas_navegacion_grants.sql`
- **Prerequisites**: `public.horas_navegacion` and `20260404000001` (RLS policies on `horas_navegacion`).
- **Grants/Revokes**: `REVOKE ALL ON public.horas_navegacion FROM PUBLIC, anon; GRANT SELECT, INSERT ON public.horas_navegacion TO authenticated;`
- **Idempotency & Ordering**: Wrapped in `BEGIN; ... COMMIT;`. Safe to rerun.
- **Finding**: Application call-site audit (Stage D) shows `/api/logbook/upload-track` (when `sessionId` is provided) and `FeedbackRecorder.tsx` (`entityType === 'logbook'`) also call `.update(...)` on `horas_navegacion`. Without `UPDATE` grant and `UPDATE` RLS policy, those two update paths will fail with permission denied.

## Clean-Install Replay Status
- **NOT VERIFIED**: No disposable clean Supabase-initialized database exists in `getxo-sec-test`, and creating new databases/containers is prohibited in this environment.
