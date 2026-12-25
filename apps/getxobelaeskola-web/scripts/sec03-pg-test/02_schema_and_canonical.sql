-- 02_schema_and_canonical.sql: Minimal integration schema derived from canonical migrations (20240101000003 + 20240101000011) + calcular_puntuacion_intento canónico
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

CREATE TABLE IF NOT EXISTS public.evaluaciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tipo TEXT NOT NULL CHECK (tipo IN ('quiz_unidad', 'examen_modulo', 'examen_final', 'caso_practico')) DEFAULT 'quiz_unidad',
    entidad_tipo TEXT NOT NULL CHECK (entidad_tipo IN ('unidad', 'modulo', 'curso')) DEFAULT 'unidad',
    entidad_id UUID NOT NULL DEFAULT gen_random_uuid(),
    titulo_es TEXT NOT NULL DEFAULT 'Evaluación Test',
    titulo_eu TEXT NOT NULL DEFAULT 'Test Ebaluazioa',
    num_preguntas INT NOT NULL DEFAULT 10,
    nota_aprobado DECIMAL(5, 2) DEFAULT 60.00,
    activa BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.preguntas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entidad_tipo TEXT NOT NULL CHECK (entidad_tipo IN ('unidad', 'modulo', 'curso')) DEFAULT 'unidad',
    entidad_id UUID NOT NULL DEFAULT gen_random_uuid(),
    tipo_pregunta TEXT NOT NULL CHECK (tipo_pregunta IN ('opcion_multiple', 'verdadero_falso', 'completar', 'ordenar', 'asociar')) DEFAULT 'opcion_multiple',
    enunciado_es TEXT NOT NULL DEFAULT 'Pregunta',
    enunciado_eu TEXT NOT NULL DEFAULT 'Galdera',
    respuesta_correcta TEXT NOT NULL,
    puntos INT DEFAULT 1,
    activa BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.intentos_evaluacion (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alumno_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    evaluacion_id UUID NOT NULL REFERENCES public.evaluaciones(id) ON DELETE CASCADE,
    tipo TEXT NOT NULL CHECK (tipo IN ('quiz_unidad', 'examen_modulo', 'examen_final', 'caso_practico')) DEFAULT 'quiz_unidad',
    estado TEXT NOT NULL CHECK (estado IN ('en_progreso', 'completado', 'abandonado')) DEFAULT 'en_progreso',
    preguntas_json JSONB NOT NULL,
    respuestas_json JSONB,
    puntuacion DECIMAL(5, 2),
    puntos_obtenidos INT,
    puntos_totales INT,
    tiempo_empleado_seg INT,
    fecha_inicio TIMESTAMPTZ DEFAULT NOW(),
    fecha_completado TIMESTAMPTZ,
    ultima_actividad TIMESTAMPTZ DEFAULT NOW(),
    aprobado BOOLEAN,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Privilegios mínimos para el propietario dedicado de las RPCs
GRANT SELECT ON public.evaluaciones, public.preguntas TO sec03_rpc_owner;
GRANT SELECT, UPDATE ON public.intentos_evaluacion TO sec03_rpc_owner;

-- Copia fiel de public.calcular_puntuacion_intento (20240101000003_academia_fase3_evaluacion.sql)
CREATE OR REPLACE FUNCTION public.calcular_puntuacion_intento(
    p_intento_id UUID
)
RETURNS TABLE(
    puntos_obtenidos INT,
    puntos_totales INT,
    puntuacion DECIMAL(5, 2),
    aprobado BOOLEAN
) AS $$
DECLARE
    v_intento RECORD;
    v_pregunta RECORD;
    v_puntos_obtenidos INT := 0;
    v_puntos_totales INT := 0;
    v_nota_aprobado DECIMAL(5, 2);
    v_pregunta_id UUID;
    v_respuesta_alumno TEXT;
BEGIN
    SELECT * INTO v_intento FROM public.intentos_evaluacion WHERE id = p_intento_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'Intento no encontrado'; END IF;

    SELECT nota_aprobado INTO v_nota_aprobado FROM public.evaluaciones WHERE id = v_intento.evaluacion_id;

    FOR v_pregunta_id IN SELECT jsonb_array_elements_text(v_intento.preguntas_json)::UUID
    LOOP
        SELECT * INTO v_pregunta FROM public.preguntas WHERE id = v_pregunta_id;
        v_puntos_totales := v_puntos_totales + v_pregunta.puntos;
        v_respuesta_alumno := v_intento.respuestas_json->>v_pregunta_id::TEXT;
        IF v_respuesta_alumno = v_pregunta.respuesta_correcta THEN
            v_puntos_obtenidos := v_puntos_obtenidos + v_pregunta.puntos;
        END IF;
    END LOOP;

    RETURN QUERY SELECT
        v_puntos_obtenidos,
        v_puntos_totales,
        CASE WHEN v_puntos_totales > 0 THEN ROUND((v_puntos_obtenidos::DECIMAL / v_puntos_totales::DECIMAL) * 100, 2) ELSE 0::DECIMAL END,
        CASE WHEN v_puntos_totales > 0 THEN ((v_puntos_obtenidos::DECIMAL / v_puntos_totales::DECIMAL) * 100) >= v_nota_aprobado ELSE FALSE END;
END;
$$ LANGUAGE plpgsql;
