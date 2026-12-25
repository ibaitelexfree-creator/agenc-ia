-- ============================================================================
-- URGENT PRODUCTION SECURITY REMEDIATION — PHASE A: TABLE RLS (SEC-01 to SEC-03)
-- Separated from SECURITY DEFINER function hardening so any function-level
-- block (e.g. es_staff) cannot roll back table RLS remediations.
-- Idempotent, fail-closed, no explicit BEGIN/COMMIT.
-- ============================================================================

-- 1. SEC-01: public.experiencias (Public catalog read, staff-only write)
DO $$
BEGIN
  IF to_regclass('public.experiencias') IS NULL THEN
    RAISE EXCEPTION 'Fail-closed: expected table public.experiencias not found.';
  END IF;
END $$;

ALTER TABLE public.experiencias ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.experiencias FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.experiencias TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.experiencias TO authenticated;

DROP POLICY IF EXISTS "experiencias_public_read" ON public.experiencias;
DROP POLICY IF EXISTS "experiencias_admin_all" ON public.experiencias;
DROP POLICY IF EXISTS "Tenant Read experiencias" ON public.experiencias;
CREATE POLICY "experiencias_public_read" ON public.experiencias
  FOR SELECT
  TO anon, authenticated
  USING (activo = true AND visible = true);

DROP POLICY IF EXISTS "experiencias_staff_all" ON public.experiencias;
CREATE POLICY "experiencias_staff_all" ON public.experiencias
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND rol IN ('admin', 'instructor')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND rol IN ('admin', 'instructor')
    )
  );

-- 2. SEC-02: public.indexing_log (Internal operational table, no client access)
-- Note: No callers found in src/ or supabase/functions/; therefore no routine
-- GRANT SELECT/INSERT is added for service_role (service_role bypasses RLS).
DO $$
BEGIN
  IF to_regclass('public.indexing_log') IS NULL THEN
    RAISE EXCEPTION 'Fail-closed: expected table public.indexing_log not found.';
  END IF;
END $$;

ALTER TABLE public.indexing_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.indexing_log FROM PUBLIC, anon, authenticated;

-- 3. SEC-03: public.intentos_evaluacion (Student-owned assessment attempts + staff read)
DO $$
BEGIN
  IF to_regclass('public.intentos_evaluacion') IS NULL THEN
    RAISE EXCEPTION 'Fail-closed: expected table public.intentos_evaluacion not found.';
  END IF;
END $$;

ALTER TABLE public.intentos_evaluacion ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.intentos_evaluacion FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.intentos_evaluacion TO authenticated;
-- Least-privilege column-level INSERT: students may only provide attempt creation fields.
-- estado defaults to 'en_progreso'; authoritative score/completion fields are excluded.
GRANT INSERT (alumno_id, evaluacion_id, tipo, preguntas_json, respuestas_json) ON public.intentos_evaluacion TO authenticated;
-- Least-privilege column-level UPDATE: students may only update in-progress answers and activity timestamp.
-- Sensitive fields (alumno_id, puntuacion, puntos_obtenidos, puntos_totales, aprobado, estado, fecha_completado)
-- are excluded from authenticated UPDATE.
GRANT UPDATE (respuestas_json, ultima_actividad) ON public.intentos_evaluacion TO authenticated;

DROP POLICY IF EXISTS "Ver intentos propios evaluacion" ON public.intentos_evaluacion;
CREATE POLICY "Ver intentos propios evaluacion" ON public.intentos_evaluacion
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = alumno_id
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND rol IN ('admin', 'instructor')
    )
  );

DROP POLICY IF EXISTS "Crear intentos propios evaluacion" ON public.intentos_evaluacion;
CREATE POLICY "Crear intentos propios evaluacion" ON public.intentos_evaluacion
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = alumno_id);

DROP POLICY IF EXISTS "Actualizar intentos propios evaluacion" ON public.intentos_evaluacion;
CREATE POLICY "Actualizar intentos propios evaluacion" ON public.intentos_evaluacion
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = alumno_id)
  WITH CHECK (auth.uid() = alumno_id);
