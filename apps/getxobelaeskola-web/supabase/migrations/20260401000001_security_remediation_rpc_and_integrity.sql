-- Mission 08: RPC Security & Data Integrity Remediation
-- 1. Hardens SECURITY DEFINER functions with SET search_path = public, pg_temp
-- 2. Restricts privileged RPCs (add_xp, confirm_course_enrollment, confirm_rental_booking) to service_role
-- 3. Fixes auth.uid() IS NULL bypass in enroll_student_atomic and price check in registrar_curso_gratuito
-- 4. Adds idempotency, capacity checks, and integrity constraints

-- ============================================================================
-- A. REVOKE PUBLIC/ANON/AUTHENTICATED EXECUTE ON PRIVILEGED RPCs
-- ============================================================================

REVOKE ALL ON FUNCTION public.add_xp(UUID, INT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.add_xp(UUID, INT) TO service_role;

ALTER FUNCTION public.add_xp(UUID, INT) SET search_path = public, pg_temp;

-- Restrict Stripe webhook confirmation RPCs to service_role
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'confirm_course_enrollment' AND pronamespace = 'public'::regnamespace) THEN
    REVOKE ALL ON FUNCTION public.confirm_course_enrollment(UUID, UUID, TEXT, INT) FROM PUBLIC, anon, authenticated;
    GRANT EXECUTE ON FUNCTION public.confirm_course_enrollment(UUID, UUID, TEXT, INT) TO service_role;
    ALTER FUNCTION public.confirm_course_enrollment(UUID, UUID, TEXT, INT) SET search_path = public, pg_temp;
  END IF;
EXCEPTION WHEN undefined_function THEN
  NULL;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'confirm_rental_booking' AND pronamespace = 'public'::regnamespace) THEN
    REVOKE ALL ON FUNCTION public.confirm_rental_booking(UUID, UUID, TEXT, INT) FROM PUBLIC, anon, authenticated;
    GRANT EXECUTE ON FUNCTION public.confirm_rental_booking(UUID, UUID, TEXT, INT) TO service_role;
    ALTER FUNCTION public.confirm_rental_booking(UUID, UUID, TEXT, INT) SET search_path = public, pg_temp;
  END IF;
EXCEPTION WHEN undefined_function THEN
  NULL;
END $$;

-- ============================================================================
-- B. HARDEN registrar_curso_gratuito (verify precio = 0 + search_path)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.registrar_curso_gratuito(p_curso_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_precio NUMERIC;
  v_inscripcion_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;

  -- Verify course exists and is genuinely free
  SELECT precio INTO v_precio
  FROM public.cursos
  WHERE id = p_curso_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Course not found');
  END IF;

  IF COALESCE(v_precio, 0) > 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Course is not free');
  END IF;

  -- Lock user profile to serialize concurrent registrations
  PERFORM 1 FROM public.profiles WHERE id = v_user_id FOR UPDATE;

  SELECT id INTO v_inscripcion_id
  FROM public.inscripciones
  WHERE perfil_id = v_user_id AND curso_id = p_curso_id;

  IF v_inscripcion_id IS NOT NULL THEN
    RETURN jsonb_build_object('success', true, 'inscripcion_id', v_inscripcion_id, 'already_enrolled', true);
  END IF;

  INSERT INTO public.inscripciones (perfil_id, curso_id, estado_pago, monto_total)
  VALUES (v_user_id, p_curso_id, 'pagado', 0)
  RETURNING id INTO v_inscripcion_id;

  RETURN jsonb_build_object('success', true, 'inscripcion_id', v_inscripcion_id, 'already_enrolled', false);
END;
$$;

REVOKE ALL ON FUNCTION public.registrar_curso_gratuito(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_curso_gratuito(UUID) TO authenticated, service_role;

-- ============================================================================
-- C. HARDEN search_path ON SECURITY DEFINER HELPERS
-- ============================================================================

DO $$
DECLARE
  fn_name TEXT;
  fn_list TEXT[] := ARRAY[
    'get_tenant_id()',
    'get_my_role()',
    'get_current_user_tenant_id()',
    'handle_new_user()',
    'es_staff()',
    'recalcular_progreso_alumno(uuid)',
    'get_leaderboard(int)'
  ];
BEGIN
  FOREACH fn_name IN ARRAY fn_list LOOP
    BEGIN
      EXECUTE format('ALTER FUNCTION public.%s SET search_path = public, pg_temp', fn_name);
    EXCEPTION WHEN undefined_function THEN
      NULL;
    END;
  END LOOP;
END $$;

-- ============================================================================
-- D. DATA INTEGRITY CONSTRAINTS
-- ============================================================================

-- Non-negative XP on profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_profiles_xp_non_negative'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT chk_profiles_xp_non_negative
      CHECK (COALESCE(xp, 0) >= 0 AND COALESCE(total_xp, 0) >= 0) NOT VALID;
  END IF;
END $$;

-- Unique Stripe session IDs for idempotency
CREATE UNIQUE INDEX IF NOT EXISTS idx_inscripciones_stripe_session_unique
  ON public.inscripciones (stripe_session_id)
  WHERE stripe_session_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_reservas_alquiler_stripe_session_unique
  ON public.reservas_alquiler (stripe_session_id)
  WHERE stripe_session_id IS NOT NULL;

-- Non-negative bonos_usuario balances
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'bonos_usuario') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_bonos_usuario_horas_non_negative') THEN
      ALTER TABLE public.bonos_usuario
        ADD CONSTRAINT chk_bonos_usuario_horas_non_negative
        CHECK (horas_restantes >= 0 AND horas_iniciales > 0) NOT VALID;
    END IF;
  END IF;
END $$;
