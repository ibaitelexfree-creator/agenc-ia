-- Phase 33M-29: Least-privilege table grants for horas_navegacion
-- Application routes (/api/student/dashboard-stats, /api/logbook/save-tracking, /api/logbook/upload-track, /api/progress)
-- query and insert horas_navegacion using the authenticated user's Supabase client, protected by tenant-scoped RLS.

BEGIN;

REVOKE ALL ON public.horas_navegacion FROM PUBLIC, anon;
GRANT SELECT, INSERT ON public.horas_navegacion TO authenticated;

COMMIT;
