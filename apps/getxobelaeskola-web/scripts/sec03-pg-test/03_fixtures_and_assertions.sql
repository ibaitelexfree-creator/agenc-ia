-- 03_fixtures_and_assertions.sql: Fixtures deterministas, snapshots completos (10 campos submit / 5 campos autosave), pruebas negativas/positivas independientes, ACL, propietario y search_path
CREATE OR REPLACE FUNCTION pg_temp.assert_submit_unchanged(
    p_id UUID,
    p_before public.intentos_evaluacion,
    p_label TEXT
) RETURNS VOID AS $$
DECLARE
    v_after public.intentos_evaluacion;
BEGIN
    SELECT * INTO v_after FROM public.intentos_evaluacion WHERE id = p_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Snapshot check failed (%): row % not found', p_label, p_id;
    END IF;
    IF v_after.estado IS DISTINCT FROM p_before.estado
       OR v_after.preguntas_json IS DISTINCT FROM p_before.preguntas_json
       OR v_after.respuestas_json IS DISTINCT FROM p_before.respuestas_json
       OR v_after.puntuacion IS DISTINCT FROM p_before.puntuacion
       OR v_after.puntos_obtenidos IS DISTINCT FROM p_before.puntos_obtenidos
       OR v_after.puntos_totales IS DISTINCT FROM p_before.puntos_totales
       OR v_after.aprobado IS DISTINCT FROM p_before.aprobado
       OR v_after.fecha_completado IS DISTINCT FROM p_before.fecha_completado
       OR v_after.tiempo_empleado_seg IS DISTINCT FROM p_before.tiempo_empleado_seg
       OR v_after.ultima_actividad IS DISTINCT FROM p_before.ultima_actividad THEN
        RAISE EXCEPTION 'Partial mutation detected on %', p_label;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION pg_temp.assert_autosave_unchanged(
    p_id UUID,
    p_before public.intentos_evaluacion,
    p_label TEXT
) RETURNS VOID AS $$
DECLARE
    v_after public.intentos_evaluacion;
BEGIN
    SELECT * INTO v_after FROM public.intentos_evaluacion WHERE id = p_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Snapshot check failed (%): row % not found', p_label, p_id;
    END IF;
    IF v_after.respuestas_json IS DISTINCT FROM p_before.respuestas_json
       OR v_after.ultima_actividad IS DISTINCT FROM p_before.ultima_actividad
       OR v_after.estado IS DISTINCT FROM p_before.estado
       OR v_after.alumno_id IS DISTINCT FROM p_before.alumno_id
       OR v_after.preguntas_json IS DISTINCT FROM p_before.preguntas_json THEN
        RAISE EXCEPTION 'Autosave mutated row on %', p_label;
    END IF;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
    v_eval_id UUID := '11111111-1111-1111-1111-111111111111';
    v_eval_null_nota UUID := '11111111-1111-1111-1111-111111111112';
    v_q1 UUID := '22222222-2222-2222-2222-222222222201';
    v_q2 UUID := '22222222-2222-2222-2222-222222222202';
    v_q3 UUID := '22222222-2222-2222-2222-222222222203';
    v_q_null_pts UUID := '22222222-2222-2222-2222-222222222204';
    v_q_zero_pts UUID := '22222222-2222-2222-2222-222222222205';
    v_q_neg_pts UUID := '22222222-2222-2222-2222-222222222206';
    v_q_missing UUID := '22222222-2222-2222-2222-222222222299';
    v_alumno_a UUID := '33333333-3333-3333-3333-33333333330a';
    v_alumno_b UUID := '33333333-3333-3333-3333-33333333330b';
    v_int_test UUID := '44444444-4444-4444-4444-444444444401';
    v_int_done UUID := '44444444-4444-4444-4444-444444444402';
    v_int_missing UUID := '44444444-4444-4444-4444-444444444499';
    v_res RECORD;
    v_snap public.intentos_evaluacion;
    v_after RECORD;
    v_auto_ok BOOLEAN;
    v_bad_jsonb JSONB;
    v_bad_q UUID;
    v_t0 TIMESTAMPTZ;
BEGIN
    -- Reset determinista de fixtures (solo IDs propios del harness, orden por FK)
    DELETE FROM public.intentos_evaluacion WHERE evaluacion_id IN (v_eval_id, v_eval_null_nota) OR id IN (v_int_test, v_int_done, v_int_missing);
    DELETE FROM public.preguntas WHERE id IN (v_q1, v_q2, v_q3, v_q_null_pts, v_q_zero_pts, v_q_neg_pts);
    DELETE FROM public.evaluaciones WHERE id IN (v_eval_id, v_eval_null_nota);
    DELETE FROM public.profiles WHERE id IN (v_alumno_a, v_alumno_b);

    INSERT INTO public.profiles (id) VALUES (v_alumno_a), (v_alumno_b);
    INSERT INTO public.evaluaciones (id, nota_aprobado) VALUES (v_eval_id, 70.00), (v_eval_null_nota, NULL);
    INSERT INTO public.preguntas (id, puntos, respuesta_correcta) VALUES
        (v_q1, 2, 'a'),
        (v_q2, 3, 'b'),
        (v_q3, 5, 'c'),
        (v_q_null_pts, NULL, 'a'),
        (v_q_zero_pts, 0, 'a'),
        (v_q_neg_pts, -1, 'a');

    -- 1. Verificar rol propietario no-privilegiado (5 propiedades) y ausencia de CREATE en public
    IF NOT EXISTS (
        SELECT 1 FROM pg_roles
        WHERE rolname = 'sec03_rpc_owner'
          AND rolsuper = FALSE
          AND rolbypassrls = FALSE
          AND rolcanlogin = FALSE
          AND rolcreatedb = FALSE
          AND rolcreaterole = FALSE
    ) THEN
        RAISE EXCEPTION 'Owner role FAIL: sec03_rpc_owner must be NOLOGIN, NOSUPERUSER, NOCREATEDB, NOCREATEROLE, NOBYPASSRLS';
    END IF;

    IF has_schema_privilege('sec03_rpc_owner', 'public', 'CREATE') THEN
        RAISE EXCEPTION 'Owner schema privilege FAIL: sec03_rpc_owner must not retain CREATE on public';
    END IF;

    -- 2. Verificar propietario efectivo, SECURITY DEFINER y search_path en ambas RPC
    IF NOT EXISTS (
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        JOIN pg_roles r ON r.oid = p.proowner
        WHERE n.nspname = 'public' AND p.proname = 'submit_intento_evaluacion'
          AND r.rolname = 'sec03_rpc_owner'
          AND p.prosecdef = TRUE
          AND 'search_path=pg_catalog, public, pg_temp' = ANY(p.proconfig)
    ) THEN
        RAISE EXCEPTION 'ACL/Config/Owner FAIL: submit_intento_evaluacion';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        JOIN pg_roles r ON r.oid = p.proowner
        WHERE n.nspname = 'public' AND p.proname = 'merge_respuestas_autosave'
          AND r.rolname = 'sec03_rpc_owner'
          AND p.prosecdef = TRUE
          AND 'search_path=pg_catalog, public, pg_temp' = ANY(p.proconfig)
    ) THEN
        RAISE EXCEPTION 'ACL/Config/Owner FAIL: merge_respuestas_autosave';
    END IF;

    -- 3. Verificar ACL efectivos
    IF has_function_privilege('anon', 'public.submit_intento_evaluacion(uuid, uuid, jsonb, integer)', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.submit_intento_evaluacion(uuid, uuid, jsonb, integer)', 'EXECUTE')
       OR NOT has_function_privilege('service_role', 'public.submit_intento_evaluacion(uuid, uuid, jsonb, integer)', 'EXECUTE') THEN
        RAISE EXCEPTION 'ACL FAIL: submit_intento_evaluacion grants';
    END IF;

    IF has_function_privilege('anon', 'public.merge_respuestas_autosave(uuid, uuid, jsonb, timestamp with time zone)', 'EXECUTE')
       OR has_function_privilege('service_role', 'public.merge_respuestas_autosave(uuid, uuid, jsonb, timestamp with time zone)', 'EXECUTE')
       OR NOT has_function_privilege('authenticated', 'public.merge_respuestas_autosave(uuid, uuid, jsonb, timestamp with time zone)', 'EXECUTE') THEN
        RAISE EXCEPTION 'ACL FAIL: merge_respuestas_autosave grants';
    END IF;

    -- 4. Pruebas negativas de submit_intento_evaluacion con snapshot completo de la fila
    -- 4a. Intento inexistente -> NOT_FOUND
    SELECT * INTO v_res FROM public.submit_intento_evaluacion(v_int_missing, v_alumno_a, '{}'::jsonb, 10);
    IF v_res.status <> 'NOT_FOUND' THEN
        RAISE EXCEPTION 'Expected NOT_FOUND, got %', v_res.status;
    END IF;

    -- Insertar intento base para pruebas negativas de submit
    INSERT INTO public.intentos_evaluacion (id, alumno_id, evaluacion_id, preguntas_json, respuestas_json)
    VALUES (v_int_test, v_alumno_a, v_eval_id, jsonb_build_array(v_q1, v_q_missing), '{}'::jsonb);

    -- 4b. Pregunta inexistente -> INVALID_PREGUNTAS y snapshot intacto (10 campos)
    SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;
    SELECT * INTO v_res FROM public.submit_intento_evaluacion(v_int_test, v_alumno_a, jsonb_build_object(v_q1::text, 'a'), 10);
    IF v_res.status <> 'INVALID_PREGUNTAS' THEN
        RAISE EXCEPTION 'Expected INVALID_PREGUNTAS, got %', v_res.status;
    END IF;
    PERFORM pg_temp.assert_submit_unchanged(v_int_test, v_snap, 'INVALID_PREGUNTAS (missing question)');

    -- 4c. Array vacío, raíz no-array, UUID malformado, null, número, objeto, array anidado, booleano, string vacío, duplicado -> INVALID_PREGUNTAS (10 campos)
    FOREACH v_bad_jsonb IN ARRAY ARRAY[
        '[]'::jsonb,
        '{}'::jsonb,
        '["not-a-uuid"]'::jsonb,
        '[null]'::jsonb,
        '[123]'::jsonb,
        '[{}]'::jsonb,
        '[[]]'::jsonb,
        '[true]'::jsonb,
        '[""]'::jsonb,
        jsonb_build_array(v_q1, v_q1)
    ]
    LOOP
        UPDATE public.intentos_evaluacion SET preguntas_json = v_bad_jsonb, respuestas_json = '{}'::jsonb WHERE id = v_int_test;
        SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;

        SELECT * INTO v_res FROM public.submit_intento_evaluacion(v_int_test, v_alumno_a, '{}'::jsonb, 10);
        IF v_res.status <> 'INVALID_PREGUNTAS' THEN
            RAISE EXCEPTION 'Expected INVALID_PREGUNTAS for %, got %', v_bad_jsonb, v_res.status;
        END IF;

        PERFORM pg_temp.assert_submit_unchanged(v_int_test, v_snap, 'INVALID_PREGUNTAS for ' || v_bad_jsonb::text);
    END LOOP;

    -- 4d-1. Clave extra -> INVALID_RESPUESTAS y snapshot intacto (10 campos)
    UPDATE public.intentos_evaluacion SET preguntas_json = jsonb_build_array(v_q1), respuestas_json = '{}'::jsonb WHERE id = v_int_test;
    SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;
    SELECT * INTO v_res FROM public.submit_intento_evaluacion(v_int_test, v_alumno_a, jsonb_build_object(v_q2::text, 'b'), 10);
    IF v_res.status <> 'INVALID_RESPUESTAS' THEN RAISE EXCEPTION 'Expected INVALID_RESPUESTAS on extra key, got %', v_res.status; END IF;
    PERFORM pg_temp.assert_submit_unchanged(v_int_test, v_snap, 'INVALID_RESPUESTAS (extra key)');

    -- 4d-2. p_respuestas no-objeto -> INVALID_RESPUESTAS y snapshot intacto (10 campos)
    SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;
    SELECT * INTO v_res FROM public.submit_intento_evaluacion(v_int_test, v_alumno_a, '[]'::jsonb, 10);
    IF v_res.status <> 'INVALID_RESPUESTAS' THEN RAISE EXCEPTION 'Expected INVALID_RESPUESTAS on non-object, got %', v_res.status; END IF;
    PERFORM pg_temp.assert_submit_unchanged(v_int_test, v_snap, 'INVALID_RESPUESTAS (non-object)');

    -- 4d-3. Alumno ajeno -> FORBIDDEN y snapshot intacto (10 campos)
    SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;
    SELECT * INTO v_res FROM public.submit_intento_evaluacion(v_int_test, v_alumno_b, jsonb_build_object(v_q1::text, 'a'), 10);
    IF v_res.status <> 'FORBIDDEN' THEN RAISE EXCEPTION 'Expected FORBIDDEN, got %', v_res.status; END IF;
    PERFORM pg_temp.assert_submit_unchanged(v_int_test, v_snap, 'FORBIDDEN (other alumno)');

    -- 4e. Preguntas con puntos NULL, 0 o negativos -> INVALID_PREGUNTAS y snapshot intacto (10 campos)
    FOREACH v_bad_q IN ARRAY ARRAY[v_q_null_pts, v_q_zero_pts, v_q_neg_pts]
    LOOP
        UPDATE public.intentos_evaluacion SET preguntas_json = jsonb_build_array(v_bad_q) WHERE id = v_int_test;
        SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;

        SELECT * INTO v_res FROM public.submit_intento_evaluacion(v_int_test, v_alumno_a, '{}'::jsonb, 10);
        IF v_res.status <> 'INVALID_PREGUNTAS' THEN
            RAISE EXCEPTION 'Expected INVALID_PREGUNTAS for invalid puntos %, got %', v_bad_q, v_res.status;
        END IF;

        PERFORM pg_temp.assert_submit_unchanged(v_int_test, v_snap, 'INVALID_PREGUNTAS (invalid puntos ' || v_bad_q::text || ')');
    END LOOP;

    -- 4f. Evaluación con nota_aprobado IS NULL -> INVALID_EVALUACION y snapshot intacto (10 campos)
    -- Nota: evaluacion_id inexistente está prevenido por la FK de intentos_evaluacion.evaluacion_id -> evaluaciones(id)
    UPDATE public.intentos_evaluacion SET evaluacion_id = v_eval_null_nota, preguntas_json = jsonb_build_array(v_q1) WHERE id = v_int_test;
    SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;

    SELECT * INTO v_res FROM public.submit_intento_evaluacion(v_int_test, v_alumno_a, jsonb_build_object(v_q1::text, 'a'), 10);
    IF v_res.status <> 'INVALID_EVALUACION' THEN
        RAISE EXCEPTION 'Expected INVALID_EVALUACION for NULL nota_aprobado, got %', v_res.status;
    END IF;
    PERFORM pg_temp.assert_submit_unchanged(v_int_test, v_snap, 'INVALID_EVALUACION (NULL nota_aprobado)');

    -- 5. Pruebas negativas de merge_respuestas_autosave con snapshot completo de 5 campos e independencia por llamada
    PERFORM set_config('test.auth_uid', v_alumno_a::text, true);
    FOREACH v_bad_jsonb IN ARRAY ARRAY[
        '[]'::jsonb,
        '{}'::jsonb,
        '["not-a-uuid"]'::jsonb,
        '[null]'::jsonb,
        '[123]'::jsonb,
        '[{}]'::jsonb,
        '[[]]'::jsonb,
        '[true]'::jsonb,
        '[""]'::jsonb,
        jsonb_build_array(v_q1, v_q1)
    ]
    LOOP
        UPDATE public.intentos_evaluacion SET evaluacion_id = v_eval_id, preguntas_json = v_bad_jsonb, respuestas_json = '{}'::jsonb WHERE id = v_int_test;
        SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;
        SELECT public.merge_respuestas_autosave(v_int_test, v_alumno_a, '{}'::jsonb, NOW()) INTO v_auto_ok;
        IF v_auto_ok IS NOT FALSE THEN RAISE EXCEPTION 'Expected FALSE on autosave with bad preguntas %', v_bad_jsonb; END IF;
        PERFORM pg_temp.assert_autosave_unchanged(v_int_test, v_snap, 'autosave bad preguntas ' || v_bad_jsonb::text);
    END LOOP;

    -- 5b. Autosave: p_respuestas no-objeto (comprobación independiente, 5 campos)
    UPDATE public.intentos_evaluacion SET preguntas_json = jsonb_build_array(v_q1, v_q2), respuestas_json = '{}'::jsonb WHERE id = v_int_test;
    PERFORM set_config('test.auth_uid', v_alumno_a::text, true);
    SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;
    IF public.merge_respuestas_autosave(v_int_test, v_alumno_a, '[]'::jsonb, NOW()) IS NOT FALSE THEN RAISE EXCEPTION 'Expected FALSE on non-object p_respuestas'; END IF;
    PERFORM pg_temp.assert_autosave_unchanged(v_int_test, v_snap, 'autosave non-object p_respuestas');

    -- 5c. Autosave: clave extra (comprobación independiente, 5 campos)
    PERFORM set_config('test.auth_uid', v_alumno_a::text, true);
    SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;
    IF public.merge_respuestas_autosave(v_int_test, v_alumno_a, jsonb_build_object(v_q3::text, 'c'), NOW()) IS NOT FALSE THEN RAISE EXCEPTION 'Expected FALSE on extra key in autosave'; END IF;
    PERFORM pg_temp.assert_autosave_unchanged(v_int_test, v_snap, 'autosave extra key');

    -- 5d. Autosave: auth.uid() NULL (comprobación independiente, 5 campos)
    PERFORM set_config('test.auth_uid', '', true);
    SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;
    IF public.merge_respuestas_autosave(v_int_test, v_alumno_a, jsonb_build_object(v_q1::text, 'a'), NOW()) IS NOT FALSE THEN RAISE EXCEPTION 'Expected FALSE on NULL auth.uid()'; END IF;
    PERFORM pg_temp.assert_autosave_unchanged(v_int_test, v_snap, 'autosave NULL auth.uid()');

    -- 5e. Autosave: auth.uid() ajeno (comprobación independiente, 5 campos)
    PERFORM set_config('test.auth_uid', v_alumno_b::text, true);
    SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;
    IF public.merge_respuestas_autosave(v_int_test, v_alumno_a, jsonb_build_object(v_q1::text, 'a'), NOW()) IS NOT FALSE THEN RAISE EXCEPTION 'Expected FALSE on other auth.uid()'; END IF;
    PERFORM pg_temp.assert_autosave_unchanged(v_int_test, v_snap, 'autosave other auth.uid()');

    -- 5f. Autosave: intento inexistente (comprobación independiente + control row intacta, 5 campos)
    PERFORM set_config('test.auth_uid', v_alumno_a::text, true);
    SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_test;
    IF public.merge_respuestas_autosave(v_int_missing, v_alumno_a, jsonb_build_object(v_q1::text, 'a'), NOW()) IS NOT FALSE THEN RAISE EXCEPTION 'Expected FALSE on missing intento'; END IF;
    PERFORM pg_temp.assert_autosave_unchanged(v_int_test, v_snap, 'autosave missing intento (control row)');

    -- 5g. Autosave: intento completado (snapshot propio de 5 campos antes y después)
    PERFORM set_config('test.auth_uid', v_alumno_a::text, true);
    INSERT INTO public.intentos_evaluacion (id, alumno_id, evaluacion_id, estado, preguntas_json, respuestas_json)
    VALUES (v_int_done, v_alumno_a, v_eval_id, 'completado', jsonb_build_array(v_q1), '{}'::jsonb);
    SELECT * INTO v_snap FROM public.intentos_evaluacion WHERE id = v_int_done;
    IF public.merge_respuestas_autosave(v_int_done, v_alumno_a, jsonb_build_object(v_q1::text, 'a'), NOW()) IS NOT FALSE THEN
        RAISE EXCEPTION 'Expected FALSE on completed intento';
    END IF;
    PERFORM pg_temp.assert_autosave_unchanged(v_int_done, v_snap, 'autosave completed intento');

    -- 6. Prueba positiva secuencial de merge: conserva Q3 = 'c' previa no afectada y combina Q1 = 'a' + Q2 = 'b'
    PERFORM set_config('test.auth_uid', v_alumno_a::text, true);
    UPDATE public.intentos_evaluacion
    SET preguntas_json = jsonb_build_array(v_q1, v_q2, v_q3),
        respuestas_json = jsonb_build_object(v_q3::text, 'c')
    WHERE id = v_int_test;
    SELECT ultima_actividad INTO v_t0 FROM public.intentos_evaluacion WHERE id = v_int_test;

    IF public.merge_respuestas_autosave(v_int_test, v_alumno_a, jsonb_build_object(v_q1::text, 'a'), NOW()) IS NOT TRUE THEN
        RAISE EXCEPTION 'Expected TRUE on autosave Q1';
    END IF;
    IF public.merge_respuestas_autosave(v_int_test, v_alumno_a, jsonb_build_object(v_q2::text, 'b'), NOW()) IS NOT TRUE THEN
        RAISE EXCEPTION 'Expected TRUE on autosave Q2';
    END IF;

    SELECT respuestas_json, estado, ultima_actividad INTO v_after FROM public.intentos_evaluacion WHERE id = v_int_test;
    IF v_after.estado <> 'en_progreso'
       OR v_after.respuestas_json IS DISTINCT FROM jsonb_build_object(v_q1::text, 'a', v_q2::text, 'b', v_q3::text, 'c')
       OR v_after.ultima_actividad < v_t0 THEN
        RAISE EXCEPTION 'Positive autosave merge assertion failed: %', v_after.respuestas_json;
    END IF;

    -- Limpieza determinista de fixtures propias del harness (orden por FK)
    DELETE FROM public.intentos_evaluacion WHERE id IN (v_int_test, v_int_done);
    DELETE FROM public.preguntas WHERE id IN (v_q1, v_q2, v_q3, v_q_null_pts, v_q_zero_pts, v_q_neg_pts);
    DELETE FROM public.evaluaciones WHERE id IN (v_eval_id, v_eval_null_nota);
    DELETE FROM public.profiles WHERE id IN (v_alumno_a, v_alumno_b);
END $$;