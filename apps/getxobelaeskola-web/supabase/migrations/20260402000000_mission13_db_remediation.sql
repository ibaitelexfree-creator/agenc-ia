-- Mission 13: 48-Hour Emergency Database Security Remediation
-- Addresses:
--   CRIT-01: profiles self-service role/privilege escalation
--   CRIT-02: Incorrect REVOKE signatures for confirm_course_enrollment & confirm_rental_booking
--   CRIT-03: enroll_student_atomic anonymous bypass & paid-course enrollment bypass
--   CRIT-04: Permissive client-write RLS on certificados, logros_alumno, habilidades_alumno, progreso_alumno, reservas_experiencia
--   HIGH-02: "View tenant profiles" cross-user PII exposure
--   HIGH-06: Cross-tenant administrative access
--   HIGH-07: Unrevoked SECURITY DEFINER RPCs & search_path hardening

-- ============================================================================
-- 1. CRIT-01: Prevent profiles self-service role & privilege escalation
-- ============================================================================

CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_is_admin BOOLEAN := FALSE;
BEGIN
  -- Allow service_role and internal postgres/supabase_admin roles
  IF auth.role() = 'service_role' OR current_user IN ('postgres', 'supabase_admin', 'service_role') THEN
    RETURN NEW;
  END IF;

  -- Check if caller is a tenant-scoped admin
  IF auth.uid() IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
        AND rol = 'admin'
        AND tenant_id IS NOT DISTINCT FROM OLD.tenant_id
    ) INTO v_is_admin;
  END IF;

  -- Non-admins (including users updating their own profile) cannot alter protected columns
  IF NOT v_is_admin THEN
    IF NEW.rol IS DISTINCT FROM OLD.rol THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile role' USING ERRCODE = '42501';
    END IF;
    IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile tenant_id' USING ERRCODE = '42501';
    END IF;
    IF NEW.xp IS DISTINCT FROM OLD.xp OR NEW.total_xp IS DISTINCT FROM OLD.total_xp THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile XP' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_profile_privilege_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_profile_privilege_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- ============================================================================
-- 2. CRIT-02: Fix exact REVOKE/GRANT signatures for Stripe confirmation RPCs
-- ============================================================================

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public' AND p.proname = 'confirm_course_enrollment'
  ) THEN
    REVOKE ALL ON FUNCTION public.confirm_course_enrollment(UUID, UUID, UUID, DECIMAL, TEXT, JSONB, TEXT) FROM PUBLIC, anon, authenticated;
    GRANT EXECUTE ON FUNCTION public.confirm_course_enrollment(UUID, UUID, UUID, DECIMAL, TEXT, JSONB, TEXT) TO service_role;
    ALTER FUNCTION public.confirm_course_enrollment(UUID, UUID, UUID, DECIMAL, TEXT, JSONB, TEXT) SET search_path = public, pg_temp;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public' AND p.proname = 'confirm_rental_booking'
  ) THEN
    REVOKE ALL ON FUNCTION public.confirm_rental_booking(UUID, UUID, DATE, TIME, TEXT, DECIMAL, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
    GRANT EXECUTE ON FUNCTION public.confirm_rental_booking(UUID, UUID, DATE, TIME, TEXT, DECIMAL, TEXT, TEXT) TO service_role;
    ALTER FUNCTION public.confirm_rental_booking(UUID, UUID, DATE, TIME, TEXT, DECIMAL, TEXT, TEXT) SET search_path = public, pg_temp;
  END IF;
END $$;

-- ============================================================================
-- 3. CRIT-03: Harden enroll_student_atomic (no anon bypass, no paid bypass)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.enroll_student_atomic(
    p_user_id UUID,
    p_course_slug TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_curso_id UUID;
    v_precio NUMERIC;
    v_inscripcion_id UUID;
    v_progreso_id UUID;
    v_requesting_user_id UUID;
    v_requesting_user_role TEXT;
    v_is_service BOOLEAN;
BEGIN
    v_requesting_user_id := auth.uid();
    v_is_service := (auth.role() = 'service_role' OR current_user IN ('postgres', 'supabase_admin', 'service_role'));

    -- Reject anonymous callers
    IF v_requesting_user_id IS NULL AND NOT v_is_service THEN
        RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: authentication required');
    END IF;

    IF v_requesting_user_id IS NOT NULL THEN
        SELECT rol INTO v_requesting_user_role FROM public.profiles WHERE id = v_requesting_user_id;
    END IF;

    -- Only self-enrollment, admin/instructor, or service_role
    IF NOT v_is_service AND v_requesting_user_id != p_user_id AND (v_requesting_user_role IS NULL OR v_requesting_user_role NOT IN ('admin', 'instructor')) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: You can only enroll yourself or must be an admin.');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user_id) THEN
        RETURN jsonb_build_object('success', false, 'error', 'User not found');
    END IF;

    SELECT id, COALESCE(precio, 0) INTO v_curso_id, v_precio
    FROM public.cursos
    WHERE slug = p_course_slug;

    IF v_curso_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Course not found');
    END IF;

    -- Prevent paid-course bypass by non-staff/non-service callers
    IF v_precio > 0 AND NOT v_is_service AND (v_requesting_user_role IS NULL OR v_requesting_user_role NOT IN ('admin', 'instructor')) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Payment required for this course');
    END IF;

    PERFORM 1 FROM public.profiles WHERE id = p_user_id FOR UPDATE;

    IF EXISTS (SELECT 1 FROM public.progreso_alumno WHERE alumno_id = p_user_id AND tipo_entidad = 'curso' AND entidad_id = v_curso_id) THEN
        RETURN jsonb_build_object('success', true, 'message', 'Already enrolled');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM public.inscripciones WHERE perfil_id = p_user_id AND curso_id = v_curso_id) THEN
        INSERT INTO public.inscripciones (
            perfil_id,
            curso_id,
            estado_pago,
            monto_total,
            created_at
        ) VALUES (
            p_user_id,
            v_curso_id,
            'pagado',
            0,
            NOW()
        ) RETURNING id INTO v_inscripcion_id;
    ELSE
        SELECT id INTO v_inscripcion_id FROM public.inscripciones WHERE perfil_id = p_user_id AND curso_id = v_curso_id LIMIT 1;
    END IF;

    INSERT INTO public.progreso_alumno (
        alumno_id,
        tipo_entidad,
        entidad_id,
        estado,
        porcentaje,
        fecha_inicio
    ) VALUES (
        p_user_id,
        'curso',
        v_curso_id,
        'en_progreso',
        0,
        NOW()
    )
    ON CONFLICT (alumno_id, tipo_entidad, entidad_id) DO NOTHING
    RETURNING id INTO v_progreso_id;

    RETURN jsonb_build_object(
        'success', true,
        'inscripcion_id', v_inscripcion_id,
        'progreso_id', v_progreso_id
    );
END;
$$;

REVOKE ALL ON FUNCTION public.enroll_student_atomic(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.enroll_student_atomic(UUID, TEXT) TO authenticated, service_role;

-- ============================================================================
-- 4. CRIT-04: Revoke permissive client-write RLS on academy & booking tables
-- ============================================================================

-- certificados
DROP POLICY IF EXISTS "Emitir certificado propio" ON public.certificados;
CREATE POLICY "Service role full access to certificados"
  ON public.certificados FOR ALL TO service_role USING (true) WITH CHECK (true);

-- logros_alumno
DROP POLICY IF EXISTS "Desbloquear logro propio" ON public.logros_alumno;
CREATE POLICY "Service role full access to logros_alumno"
  ON public.logros_alumno FOR ALL TO service_role USING (true) WITH CHECK (true);

-- habilidades_alumno
DROP POLICY IF EXISTS "Desbloquear habilidad propia" ON public.habilidades_alumno;
CREATE POLICY "Service role full access to habilidades_alumno"
  ON public.habilidades_alumno FOR ALL TO service_role USING (true) WITH CHECK (true);

-- progreso_alumno
DROP POLICY IF EXISTS "Crear progreso propio" ON public.progreso_alumno;
DROP POLICY IF EXISTS "Actualizar progreso propio" ON public.progreso_alumno;
CREATE POLICY "Service role full access to progreso_alumno"
  ON public.progreso_alumno FOR ALL TO service_role USING (true) WITH CHECK (true);

-- reservas_experiencia
DROP POLICY IF EXISTS "reservas_exp_own_insert" ON public.reservas_experiencia;
CREATE POLICY "Service role full access to reservas_experiencia"
  ON public.reservas_experiencia FOR ALL TO service_role USING (true) WITH CHECK (true);

-- ============================================================================
-- 5. HIGH-02 & HIGH-06: Fix "View tenant profiles" PII exposure & cross-tenant admin
-- ============================================================================

DROP POLICY IF EXISTS "View tenant profiles" ON public.profiles;

CREATE POLICY "Staff can view tenant profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    tenant_id = public.get_current_user_tenant_id()
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.rol IN ('admin', 'instructor')
        AND p.tenant_id = profiles.tenant_id
    )
  );

-- ============================================================================
-- 6. HIGH-07: Harden search_path on ALL remaining SECURITY DEFINER functions
-- ============================================================================

DO $$
DECLARE
  fn_record RECORD;
BEGIN
  FOR fn_record IN
    SELECT n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) AS args
    FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public'
      AND p.prosecdef = true
  LOOP
    BEGIN
      EXECUTE format(
        'ALTER FUNCTION %I.%I(%s) SET search_path = public, pg_temp',
        fn_record.nspname,
        fn_record.proname,
        fn_record.args
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE NOTICE 'Could not alter function %.%(%): %', fn_record.nspname, fn_record.proname, fn_record.args, SQLERRM;
    END;
  END LOOP;
END $$;
