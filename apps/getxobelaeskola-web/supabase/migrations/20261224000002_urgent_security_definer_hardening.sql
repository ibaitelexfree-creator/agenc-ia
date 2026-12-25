-- ============================================================================
-- URGENT PRODUCTION SECURITY REMEDIATION — PHASE B: SECURITY DEFINER HARDENING
-- Hardens the 7 locally verified SECURITY DEFINER functions in public schema.
--
-- IMPORTANT — es_staff STATUS:
--   public.es_staff is PENDING / BLOCKED (exact signature and dependencies
--   not verified in local repository). No ALTER FUNCTION, REVOKE, GRANT, or
--   RAISE EXCEPTION is executed for es_staff in this migration.
--
-- Idempotent, fail-closed, no explicit BEGIN/COMMIT.
-- ============================================================================

DO $$
DECLARE
  v_oid oid;
  v_pronargs smallint;
  v_prosecdef boolean;
  v_rettype text;
  v_proargnames text[];
  v_proargtypes text[];
  v_proargmodes text[];
  v_proallargtypes text[];
  v_identity_args text;
  v_fn_count integer;
  v_expected_allargtypes text[];
  v_expected_argmodes text[];
  expected_manifest RECORD;
BEGIN
  FOR expected_manifest IN
    SELECT * FROM (VALUES
      ('add_xp', 2::smallint, ARRAY['uuid', 'integer']::text[], NULL::text[], NULL::text[], ARRAY['p_user_id', 'p_amount']::text[], 'void'),
      ('completar_desafio_diario', 2::smallint, ARRAY['uuid', 'integer']::text[], NULL::text[], NULL::text[], ARRAY['p_desafio_id', 'p_respuesta']::text[], 'jsonb'),
      ('evaluar_habilidades', 1::smallint, ARRAY['uuid']::text[], NULL::text[], NULL::text[], ARRAY['p_alumno_id']::text[], 'record'),
      ('handle_new_user', 0::smallint, ARRAY[]::text[], NULL::text[], NULL::text[], NULL::text[], 'trigger'),
      ('merge_respuestas_autosave', 4::smallint, ARRAY['uuid', 'uuid', 'jsonb', 'timestamp with time zone']::text[], NULL::text[], NULL::text[], ARRAY['p_intento_id', 'p_alumno_id', 'p_respuestas', 'p_timestamp']::text[], 'void'),
      ('registrar_actividad_alumno', 1::smallint, ARRAY['uuid']::text[], NULL::text[], NULL::text[], ARRAY['p_alumno_id']::text[], 'void'),
      ('verificar_desbloqueos_dependencias', 1::smallint, ARRAY['uuid']::text[], NULL::text[], NULL::text[], ARRAY['p_alumno_id']::text[], 'void')
    ) AS t(fn_name, expected_pronargs, expected_argtypes, expected_argmodes, expected_allargtypes, expected_argnames, expected_rettype)
  LOOP
    -- Fail-closed: check for missing function or any additional overload (DEFINER or INVOKER)
    SELECT count(*) INTO v_fn_count
    FROM pg_catalog.pg_proc p
    JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = expected_manifest.fn_name;

    IF v_fn_count <> 1 THEN
      RAISE EXCEPTION 'Fail-closed: expected exactly 1 function named public.%, found % (missing or overloaded)', expected_manifest.fn_name, v_fn_count;
    END IF;

    -- Fetch canonical catalog metadata into explicitly typed scalar variables
    SELECT
      p.oid,
      p.pronargs,
      p.prosecdef,
      p.prorettype::regtype::text,
      p.proargnames,
      COALESCE(ARRAY(
        SELECT t::regtype::text
        FROM unnest(p.proargtypes::oid[]) AS t
      ), ARRAY[]::text[]),
      CASE
        WHEN p.proargmodes IS NULL THEN NULL::text[]
        ELSE ARRAY(SELECT m::text FROM unnest(p.proargmodes) AS m)
      END,
      CASE
        WHEN p.proallargtypes IS NULL THEN NULL::text[]
        ELSE ARRAY(SELECT t::regtype::text FROM unnest(p.proallargtypes) AS t)
      END,
      pg_catalog.pg_get_function_identity_arguments(p.oid)
    INTO
      v_oid,
      v_pronargs,
      v_prosecdef,
      v_rettype,
      v_proargnames,
      v_proargtypes,
      v_proargmodes,
      v_proallargtypes,
      v_identity_args
    FROM pg_catalog.pg_proc p
    JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = expected_manifest.fn_name;

    IF NOT v_prosecdef THEN
      RAISE EXCEPTION 'Fail-closed: public.%(%) is not SECURITY DEFINER', expected_manifest.fn_name, v_identity_args;
    END IF;

    -- Normalize proargmodes: NULL is equivalent to all-'i' (IN) modes
    IF v_proargmodes IS NOT NULL AND v_proargmodes = array_fill('i'::text, ARRAY[v_pronargs::integer]) THEN
      v_proargmodes := NULL;
    END IF;
    v_expected_argmodes := expected_manifest.expected_argmodes;

    -- Normalize proallargtypes: NULL is equivalent to proargtypes when all args are IN
    IF v_proallargtypes IS NOT NULL AND v_proargmodes IS NULL AND v_proallargtypes = v_proargtypes THEN
      v_proallargtypes := NULL;
    END IF;
    v_expected_allargtypes := expected_manifest.expected_allargtypes;

    IF v_pronargs <> expected_manifest.expected_pronargs
       OR v_proargtypes IS DISTINCT FROM expected_manifest.expected_argtypes
       OR v_proargmodes IS DISTINCT FROM v_expected_argmodes
       OR v_proallargtypes IS DISTINCT FROM v_expected_allargtypes
       OR v_rettype IS DISTINCT FROM expected_manifest.expected_rettype
       OR (expected_manifest.expected_argnames IS NOT NULL AND v_proargnames IS DISTINCT FROM expected_manifest.expected_argnames) THEN
      RAISE EXCEPTION 'Fail-closed: canonical signature mismatch for public.% (oid=%): pronargs=%, argtypes=%, argmodes=%, allargtypes=%, rettype=%, argnames=%',
        expected_manifest.fn_name, v_oid, v_pronargs, v_proargtypes, v_proargmodes, v_proallargtypes, v_rettype, v_proargnames;
    END IF;

    RAISE NOTICE 'Hardening public.%(%) [oid=%]', expected_manifest.fn_name, v_identity_args, v_oid;

    -- search_path order: pg_catalog first (prevent shadowing built-ins), public second, pg_temp last
    EXECUTE format(
      'ALTER FUNCTION public.%I(%s) SET search_path = pg_catalog, public, pg_temp',
      expected_manifest.fn_name, v_identity_args
    );
    EXECUTE format(
      'REVOKE EXECUTE ON FUNCTION public.%I(%s) FROM PUBLIC, anon, authenticated',
      expected_manifest.fn_name, v_identity_args
    );

    -- Per-function least-privilege EXECUTE grants based on verified local callers:
    --   - add_xp: called only by adminClient (service_role) in src/app/api/peer-review/route.ts
    --   - completar_desafio_diario, evaluar_habilidades, merge_respuestas_autosave, registrar_actividad_alumno:
    --     called by authenticated client/API routes
    --   - handle_new_user: trigger on auth.users (no client/service_role EXECUTE)
    --   - verificar_desbloqueos_dependencias: no callers in src/ or supabase/functions/ (no routine GRANT)
    IF expected_manifest.fn_name = 'add_xp' THEN
      EXECUTE format(
        'GRANT EXECUTE ON FUNCTION public.%I(%s) TO service_role',
        expected_manifest.fn_name, v_identity_args
      );
    ELSIF expected_manifest.fn_name IN (
      'completar_desafio_diario',
      'evaluar_habilidades',
      'merge_respuestas_autosave',
      'registrar_actividad_alumno'
    ) THEN
      EXECUTE format(
        'GRANT EXECUTE ON FUNCTION public.%I(%s) TO authenticated',
        expected_manifest.fn_name, v_identity_args
      );
    END IF;
  END LOOP;
END $$;
