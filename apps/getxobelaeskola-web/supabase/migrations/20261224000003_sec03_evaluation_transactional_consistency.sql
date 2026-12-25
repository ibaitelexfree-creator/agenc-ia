-- SEC-03: Consistencia transaccional y concurrencia real en intentos_evaluacion
-- 1. RPC transaccional server-only para submit_intento_evaluacion
-- 2. Hardening fail-closed de merge_respuestas_autosave (identidad, JSONB object, claves válidas, timestamp servidor)

CREATE OR REPLACE FUNCTION public.submit_intento_evaluacion(
    p_intento_id UUID,
    p_alumno_id UUID,
    p_respuestas JSONB,
    p_tiempo_empleado_seg INT DEFAULT 0
)
RETURNS TABLE(
    status TEXT,
    puntos_obtenidos INT,
    puntos_totales INT,
    puntuacion DECIMAL(5, 2),
    aprobado BOOLEAN,
    respuestas_finales JSONB
) AS $$
DECLARE
    v_intento RECORD;
    v_pregunta RECORD;
    v_nota_aprobado DECIMAL(5, 2);
    v_pregunta_id UUID;
    v_respuestas_finales JSONB;
    v_respuesta_alumno TEXT;
    v_puntos_obtenidos INT := 0;
    v_puntos_totales INT := 0;
    v_puntuacion DECIMAL(5, 2);
    v_aprobado BOOLEAN;
    v_key TEXT;
    v_elem JSONB;
    v_elem_text TEXT;
    v_valid_ids TEXT[] := ARRAY[]::TEXT[];
    v_pregunta_ids UUID[] := ARRAY[]::UUID[];
BEGIN
    IF p_intento_id IS NULL OR p_alumno_id IS NULL THEN
        RETURN QUERY SELECT 'INVALID_PARAMS'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
        RETURN;
    END IF;

    IF p_respuestas IS NULL OR jsonb_typeof(p_respuestas) <> 'object' THEN
        RETURN QUERY SELECT 'INVALID_RESPUESTAS'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
        RETURN;
    END IF;

    IF p_tiempo_empleado_seg IS NULL OR p_tiempo_empleado_seg < 0 OR p_tiempo_empleado_seg > 86400 THEN
        RETURN QUERY SELECT 'INVALID_TIEMPO'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
        RETURN;
    END IF;

    -- Bloqueo exclusivo de la fila del intento para evitar race conditions
    SELECT * INTO v_intento
    FROM public.intentos_evaluacion
    WHERE id = p_intento_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN QUERY SELECT 'NOT_FOUND'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
        RETURN;
    END IF;

    IF v_intento.alumno_id <> p_alumno_id THEN
        RETURN QUERY SELECT 'FORBIDDEN'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
        RETURN;
    END IF;

    IF v_intento.estado <> 'en_progreso' THEN
        RETURN QUERY SELECT 'NOT_IN_PROGRESS'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
        RETURN;
    END IF;

    IF v_intento.preguntas_json IS NULL
       OR jsonb_typeof(v_intento.preguntas_json) <> 'array'
       OR jsonb_array_length(v_intento.preguntas_json) = 0 THEN
        RETURN QUERY SELECT 'INVALID_PREGUNTAS'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
        RETURN;
    END IF;

    -- Validar estructura de preguntas_json (strings UUID válidos, sin nulls/objetos/duplicados)
    FOR v_elem IN SELECT elem FROM jsonb_array_elements(v_intento.preguntas_json) AS elem
    LOOP
        IF jsonb_typeof(v_elem) <> 'string' THEN
            RETURN QUERY SELECT 'INVALID_PREGUNTAS'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
            RETURN;
        END IF;

        v_elem_text := lower(v_elem #>> '{}');
        IF v_elem_text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
            RETURN QUERY SELECT 'INVALID_PREGUNTAS'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
            RETURN;
        END IF;

        IF COALESCE(v_elem_text = ANY(v_valid_ids), FALSE) THEN
            RETURN QUERY SELECT 'INVALID_PREGUNTAS'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
            RETURN;
        END IF;

        v_valid_ids := array_append(v_valid_ids, v_elem_text);
        v_pregunta_ids := array_append(v_pregunta_ids, v_elem_text::UUID);
    END LOOP;

    -- Validar que todas las claves de p_respuestas pertenecen a preguntas_json del intento (sin bypass por NULL)
    FOR v_key IN SELECT jsonb_object_keys(p_respuestas)
    LOOP
        IF v_key IS NULL OR NOT COALESCE(lower(v_key) = ANY(v_valid_ids), FALSE) THEN
            RETURN QUERY SELECT 'INVALID_RESPUESTAS'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
            RETURN;
        END IF;
    END LOOP;

    v_respuestas_finales := COALESCE(v_intento.respuestas_json, '{}'::jsonb) || p_respuestas;

    SELECT nota_aprobado INTO v_nota_aprobado
    FROM public.evaluaciones
    WHERE id = v_intento.evaluacion_id;

    IF NOT FOUND OR v_nota_aprobado IS NULL OR v_nota_aprobado < 0 OR v_nota_aprobado > 100 THEN
        RETURN QUERY SELECT 'INVALID_EVALUACION'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
        RETURN;
    END IF;

    -- Algoritmo canónico de puntuación sobre preguntas validadas
    FOREACH v_pregunta_id IN ARRAY v_pregunta_ids
    LOOP
        SELECT * INTO v_pregunta
        FROM public.preguntas
        WHERE id = v_pregunta_id;

        IF NOT FOUND OR v_pregunta.puntos IS NULL OR v_pregunta.puntos <= 0 THEN
            RETURN QUERY SELECT 'INVALID_PREGUNTAS'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
            RETURN;
        END IF;

        v_puntos_totales := v_puntos_totales + v_pregunta.puntos;
        v_respuesta_alumno := v_respuestas_finales->>v_pregunta_id::TEXT;
        IF v_respuesta_alumno = v_pregunta.respuesta_correcta THEN
            v_puntos_obtenidos := v_puntos_obtenidos + v_pregunta.puntos;
        END IF;
    END LOOP;

    IF v_puntos_totales <= 0 THEN
        RETURN QUERY SELECT 'INVALID_PREGUNTAS'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
        RETURN;
    END IF;

    v_puntuacion := CASE
        WHEN v_puntos_totales > 0 THEN ROUND((v_puntos_obtenidos::DECIMAL / v_puntos_totales::DECIMAL) * 100, 2)
        ELSE 0::DECIMAL
    END;

    v_aprobado := CASE
        WHEN v_puntos_totales > 0 THEN ((v_puntos_obtenidos::DECIMAL / v_puntos_totales::DECIMAL) * 100) >= v_nota_aprobado
        ELSE FALSE
    END;

    UPDATE public.intentos_evaluacion
    SET
        respuestas_json = v_respuestas_finales,
        estado = 'completado',
        fecha_completado = NOW(),
        tiempo_empleado_seg = p_tiempo_empleado_seg,
        puntos_obtenidos = v_puntos_obtenidos,
        puntos_totales = v_puntos_totales,
        puntuacion = v_puntuacion,
        aprobado = v_aprobado
    WHERE id = p_intento_id
      AND alumno_id = p_alumno_id
      AND estado = 'en_progreso';

    IF NOT FOUND THEN
        RETURN QUERY SELECT 'NOT_IN_PROGRESS'::TEXT, NULL::INT, NULL::INT, NULL::DECIMAL(5,2), NULL::BOOLEAN, NULL::JSONB;
        RETURN;
    END IF;

    RETURN QUERY SELECT 'OK'::TEXT, v_puntos_obtenidos, v_puntos_totales, v_puntuacion, v_aprobado, v_respuestas_finales;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp;

REVOKE ALL ON FUNCTION public.submit_intento_evaluacion(UUID, UUID, JSONB, INT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_intento_evaluacion(UUID, UUID, JSONB, INT) TO service_role;

-- Actualizar merge_respuestas_autosave: fail-closed en identidad, validación de JSONB object y claves, timestamp servidor
DROP FUNCTION IF EXISTS public.merge_respuestas_autosave(UUID, UUID, JSONB, TIMESTAMPTZ);

CREATE OR REPLACE FUNCTION public.merge_respuestas_autosave(
    p_intento_id UUID,
    p_alumno_id UUID,
    p_respuestas JSONB,
    p_timestamp TIMESTAMPTZ DEFAULT NOW()
)
RETURNS BOOLEAN AS $$
DECLARE
    v_intento RECORD;
    v_key TEXT;
    v_elem JSONB;
    v_elem_text TEXT;
    v_valid_ids TEXT[] := ARRAY[]::TEXT[];
BEGIN
    IF p_intento_id IS NULL OR p_alumno_id IS NULL THEN
        RETURN FALSE;
    END IF;

    IF p_respuestas IS NULL OR jsonb_typeof(p_respuestas) <> 'object' THEN
        RETURN FALSE;
    END IF;

    -- Fail-closed: solo authenticated con auth.uid() coincidente
    IF auth.uid() IS NULL OR auth.uid() <> p_alumno_id THEN
        RETURN FALSE;
    END IF;

    SELECT * INTO v_intento
    FROM public.intentos_evaluacion
    WHERE id = p_intento_id
      AND alumno_id = p_alumno_id
      AND estado = 'en_progreso'
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;

    IF v_intento.preguntas_json IS NULL
       OR jsonb_typeof(v_intento.preguntas_json) <> 'array'
       OR jsonb_array_length(v_intento.preguntas_json) = 0 THEN
        RETURN FALSE;
    END IF;

    FOR v_elem IN SELECT elem FROM jsonb_array_elements(v_intento.preguntas_json) AS elem
    LOOP
        IF jsonb_typeof(v_elem) <> 'string' THEN
            RETURN FALSE;
        END IF;

        v_elem_text := lower(v_elem #>> '{}');
        IF v_elem_text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
            RETURN FALSE;
        END IF;

        IF COALESCE(v_elem_text = ANY(v_valid_ids), FALSE) THEN
            RETURN FALSE;
        END IF;

        v_valid_ids := array_append(v_valid_ids, v_elem_text);
    END LOOP;

    FOR v_key IN SELECT jsonb_object_keys(p_respuestas)
    LOOP
        IF v_key IS NULL OR NOT COALESCE(lower(v_key) = ANY(v_valid_ids), FALSE) THEN
            RETURN FALSE;
        END IF;
    END LOOP;

    UPDATE public.intentos_evaluacion
    SET
        respuestas_json = COALESCE(respuestas_json, '{}'::jsonb) || p_respuestas,
        ultima_actividad = GREATEST(COALESCE(ultima_actividad, created_at), NOW())
    WHERE id = p_intento_id
      AND alumno_id = p_alumno_id
      AND estado = 'en_progreso';

    RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp;

REVOKE ALL ON FUNCTION public.merge_respuestas_autosave(UUID, UUID, JSONB, TIMESTAMPTZ) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.merge_respuestas_autosave(UUID, UUID, JSONB, TIMESTAMPTZ) TO authenticated;
