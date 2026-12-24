# Phase 33M-29 `horas_navegacion` Access Decision

- **Application Call Paths**: `/api/student/dashboard-stats`, `/api/logbook/save-tracking`, `/api/logbook/upload-track`, `/api/progress`, and `FeedbackRecorder.tsx` query/insert `horas_navegacion` using the authenticated user's Supabase client.
- **Decision**: Grant least-privilege `SELECT, INSERT` on `public.horas_navegacion` to `authenticated` (`REVOKE ALL FROM PUBLIC, anon`), relying on tenant-scoped RLS (`Ver horas propias`, `Insertar horas propias`).
- **Migration**: `supabase/migrations/20260404000002_phase33m29_horas_navegacion_grants.sql` (applied to `getxo_sec_test`, exit code 0).
- **Test Result**: `a_own_horas = 1`, `a_cross_horas = 0`, cross-tenant `INSERT` denied by RLS, own-tenant `INSERT` succeeded (`INSERT 0 1`), invalid context returned `0` rows (exit code 0).
