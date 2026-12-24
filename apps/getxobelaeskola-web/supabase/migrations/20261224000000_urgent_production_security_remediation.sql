-- ============================================================================
-- URGENT PRODUCTION SECURITY REMEDIATION (SEC-01 to SEC-04)
-- Reconciled local migration. Idempotent, non-destructive, no BEGIN/COMMIT
-- (Supabase CLI wraps each migration in a transaction).
-- ============================================================================

-- 1. SEC-01: public.experiencias (Public catalog read, staff-only write)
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

-- 2. SEC-02: public.indexing_log (Internal operational table, service_role only)
DO $$
BEGIN
  IF to_regclass('public.indexing_log') IS NULL THEN
    RAISE EXCEPTION 'Fail-closed: expected table public.indexing_log not found.';
  END IF;
END $$;

ALTER TABLE public.indexing_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.indexing_log FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON public.indexing_log TO service_role;

-- Table grants do not grant sequence privileges; grant minimal USAGE on id sequence to service_role
DO $$
DECLARE
  v_seq_reg regclass;
  v_seq_schema text;
  v_seq_name text;
BEGIN
  v_seq_reg := pg_catalog.pg_get_serial_sequence('public.indexing_log', 'id')::regclass;
  IF v_seq_reg IS NULL THEN
    RAISE EXCEPTION 'Fail-closed: expected serial/identity sequence for public.indexing_log(id) not found.';
  END IF;

  SELECT n.nspname, c.relname
  INTO v_seq_schema, v_seq_name
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE c.oid = v_seq_reg;

  EXECUTE format('REVOKE ALL ON SEQUENCE %I.%I FROM PUBLIC, anon, authenticated', v_seq_schema, v_seq_name);
  EXECUTE format('GRANT USAGE ON SEQUENCE %I.%I TO service_role', v_seq_schema, v_seq_name);
END $$;

-- 3. SEC-03: public.intentos_evaluacion (Student-owned assessment attempts + staff)
ALTER TABLE public.intentos_evaluacion ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.intentos_evaluacion FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.intentos_evaluacion TO authenticated;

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

-- 4. SEC-04: Fail-closed canonical hardening of the 8 SECURITY DEFINER functions
DO $$
DECLARE
  fn_rec RECORD;
  fn_count INTEGER;
  actual_identity_args TEXT;
  actual_argtypes TEXT[];
  actual_rettype TEXT;
  expected_manifest RECORD;
BEGIN
  FOR expected_manifest IN
    SELECT * FROM (VALUES
      ('add_xp', true, 2::smallint, ARRAY['uuid', 'integer']::text[], ARRAY['p_user_id', 'p_amount']::text[], 'void'),
      ('completar_desafio_diario', true, 2::smallint, ARRAY['uuid', 'integer']::text[], ARRAY['p_desafio_id', 'p_respuesta']::text[], 'jsonb'),
      ('es_staff', false, NULL::smallint, NULL::text[], NULL::text[], NULL::text),
      ('evaluar_habilidades', true, 1::smallint, ARRAY['uuid']::text[], ARRAY['p_alumno_id']::text[], 'record'),
      ('handle_new_user', true, 0::smallint, ARRAY[]::text[], NULL::text[], 'trigger'),
      ('merge_respuestas_autosave', true, 4::smallint, ARRAY['uuid', 'uuid', 'jsonb', 'timestamp with time zone']::text[], ARRAY['p_intento_id', 'p_alumno_id', 'p_respuestas', 'p_timestamp']::text[], 'void'),
      ('registrar_actividad_alumno', true, 1::smallint, ARRAY['uuid']::text[], ARRAY['p_alumno_id']::text[], 'void'),
      ('verificar_desbloqueos_dependencias', true, 1::smallint, ARRAY['uuid']::text[], ARRAY['p_alumno_id']::text[], 'void')
    ) AS t(fn_name, verified, expected_pronargs, expected_argtypes, expected_argnames, expected_rettype)
  LOOP
    -- Fail-closed: check for missing function or any additional overload (DEFINER or INVOKER)
    SELECT count(*) INTO fn_count
    FROM pg_catalog.pg_proc p
    JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = expected_manifest.fn_name;

    IF fn_count <> 1 THEN
      RAISE EXCEPTION 'Fail-closed: expected exactly 1 function named public.%, found % (missing or overloaded)', expected_manifest.fn_name, fn_count;
    END IF;

    -- Fail-closed: do not harden unverified functions
    IF NOT expected_manifest.verified THEN
      RAISE EXCEPTION 'Fail-closed: public.% signature is NOT VERIFIED in local repository; cannot harden without verified signature', expected_manifest.fn_name;
    END IF;

    SELECT
      p.oid,
      p.pronargs,
      p.prosecdef,
      p.prorettype::regtype::text AS actual_rettype,
      p.proargnames,
      COALESCE(ARRAY(
        SELECT t::regtype::text
        FROM unnest(p.proargtypes) AS t
      ), ARRAY[]::text[]) AS actual_argtypes,
      pg_catalog.pg_get_function_identity_arguments(p.oid) AS actual_identity_args
    INTO fn_rec
    FROM pg_catalog.pg_proc p
    JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = expected_manifest.fn_name;

    IF NOT fn_rec.prosecdef THEN
      RAISE EXCEPTION 'Fail-closed: public.%(%) is not SECURITY DEFINER', expected_manifest.fn_name, fn_rec.actual_identity_args;
    END IF;

    IF fn_rec.pronargs <> expected_manifest.expected_pronargs
       OR fn_rec.actual_argtypes IS DISTINCT FROM expected_manifest.expected_argtypes
       OR fn_rec.actual_rettype IS DISTINCT FROM expected_manifest.expected_rettype
       OR (expected_manifest.expected_argnames IS NOT NULL AND fn_rec.proargnames[1:expected_manifest.expected_pronargs] IS DISTINCT FROM expected_manifest.expected_argnames) THEN
      RAISE EXCEPTION 'Fail-closed: canonical signature mismatch for public.% (oid=%): pronargs=%, argtypes=%, rettype=%, argnames=%',
        expected_manifest.fn_name, fn_rec.oid, fn_rec.pronargs, fn_rec.actual_argtypes, fn_rec.actual_rettype, fn_rec.proargnames;
    END IF;

    RAISE NOTICE 'Hardening public.%(%) [oid=%]', expected_manifest.fn_name, fn_rec.actual_identity_args, fn_rec.oid;

    EXECUTE format(
      'ALTER FUNCTION public.%I(%s) SET search_path = pg_catalog, public',
      expected_manifest.fn_name, fn_rec.actual_identity_args
    );
    EXECUTE format(
      'REVOKE EXECUTE ON FUNCTION public.%I(%s) FROM PUBLIC, anon, authenticated',
      expected_manifest.fn_name, fn_rec.actual_identity_args
    );

    IF expected_manifest.fn_name = 'add_xp' THEN
      EXECUTE format(
        'GRANT EXECUTE ON FUNCTION public.%I(%s) TO service_role',
        expected_manifest.fn_name, fn_rec.actual_identity_args
      );
    ELSIF expected_manifest.fn_name IN (
      'completar_desafio_diario',
      'evaluar_habilidades',
      'merge_respuestas_autosave',
      'registrar_actividad_alumno',
      'verificar_desbloqueos_dependencias'
    ) THEN
      EXECUTE format(
        'GRANT EXECUTE ON FUNCTION public.%I(%s) TO authenticated, service_role',
        expected_manifest.fn_name, fn_rec.actual_identity_args
      );
    END IF;
  END LOOP;
END $$;
