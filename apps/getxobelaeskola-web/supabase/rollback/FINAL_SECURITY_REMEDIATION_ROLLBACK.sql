-- ============================================================================
-- FINAL SECURITY REMEDIATION ROLLBACK (TEMPLATE — REQUIRES PRE-CHANGE SNAPSHOT)
-- Status: BLOCKED / PARTIAL until pre-change Production snapshot is captured.
-- Do NOT disable RLS as default rollback.
-- ============================================================================

BEGIN;

-- 1. Restore table grants/policies from pre-change snapshot (replace with exact captured ACLs)
-- DROP POLICY IF EXISTS "experiencias_public_read" ON public.experiencias;
-- DROP POLICY IF EXISTS "experiencias_staff_all" ON public.experiencias;
-- DROP POLICY IF EXISTS "Ver intentos propios evaluacion" ON public.intentos_evaluacion;
-- DROP POLICY IF EXISTS "Crear intentos propios evaluacion" ON public.intentos_evaluacion;
-- DROP POLICY IF EXISTS "Actualizar intentos propios evaluacion" ON public.intentos_evaluacion;

-- 2. Restore function search_path and EXECUTE grants from pre-change snapshot
-- ALTER FUNCTION public.add_xp(...) RESET search_path;

COMMIT;
