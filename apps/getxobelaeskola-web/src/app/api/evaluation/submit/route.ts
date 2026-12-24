import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { NextResponse } from 'next/server';
import { calculateNextReview } from '@/lib/srs';

export async function POST(request: Request) {
    try {
        const supabase = await createClient();
        const supabaseAdmin = createAdminClient();

        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
        }

        const body = await request.json();
        const { intento_id, respuestas, tiempo_empleado_seg } = body;

        if (
            !intento_id ||
            typeof intento_id !== 'string' ||
            !respuestas ||
            typeof respuestas !== 'object' ||
            Array.isArray(respuestas)
        ) {
            return NextResponse.json({ error: 'Faltan datos requeridos o formato inválido' }, { status: 400 });
        }

        let validTiempo = 0;
        if (tiempo_empleado_seg !== undefined) {
            if (
                typeof tiempo_empleado_seg !== 'number' ||
                !Number.isFinite(tiempo_empleado_seg) ||
                !Number.isInteger(tiempo_empleado_seg) ||
                tiempo_empleado_seg < 0 ||
                tiempo_empleado_seg > 86400
            ) {
                return NextResponse.json({ error: 'tiempo_empleado_seg inválido' }, { status: 400 });
            }
            validTiempo = tiempo_empleado_seg;
        }

        // Transacción única server-only: lock FOR UPDATE, ownership, validación de claves, cálculo y completado
        const { data: rpcResult, error: submitRpcError } = await supabaseAdmin.rpc('submit_intento_evaluacion', {
            p_intento_id: intento_id,
            p_alumno_id: user.id,
            p_respuestas: respuestas,
            p_tiempo_empleado_seg: validTiempo
        });

        if (submitRpcError || !rpcResult || !rpcResult[0]) {
            return NextResponse.json({ error: submitRpcError?.message || 'Error al enviar evaluación' }, { status: 500 });
        }

        const tx = rpcResult[0];
        if (tx.status === 'NOT_FOUND') {
            return NextResponse.json({ error: 'Intento no encontrado' }, { status: 404 });
        }
        if (tx.status === 'FORBIDDEN') {
            return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
        }
        if (tx.status === 'NOT_IN_PROGRESS') {
            return NextResponse.json({ error: 'Este intento ya fue completado' }, { status: 409 });
        }
        if (tx.status === 'INVALID_RESPUESTAS' || tx.status === 'INVALID_TIEMPO' || tx.status === 'INVALID_PARAMS') {
            return NextResponse.json({ error: 'Datos de evaluación inválidos' }, { status: 400 });
        }
        if (tx.status === 'INVALID_EVALUACION' || tx.status === 'INVALID_PREGUNTAS') {
            return NextResponse.json({ error: 'Configuración de evaluación inválida' }, { status: 422 });
        }
        if (tx.status !== 'OK') {
            return NextResponse.json({ error: 'Error al completar intento' }, { status: 500 });
        }

        const puntuacion = {
            puntos_obtenidos: tx.puntos_obtenidos,
            puntos_totales: tx.puntos_totales,
            puntuacion: tx.puntuacion,
            aprobado: tx.aprobado
        };
        const respuestasMerged = tx.respuestas_finales || respuestas;

        // Obtener metadatos del intento para efectos secundarios post-commit
        const { data: intento } = await supabase
            .from('intentos_evaluacion')
            .select('preguntas_json, evaluacion:evaluacion_id(*)')
            .eq('id', intento_id)
            .eq('alumno_id', user.id)
            .single();

        interface EvaluacionMeta {
            entidad_id?: string | null;
            mostrar_respuestas?: boolean | null;
            nota_aprobado?: number | null;
        }

        const evaluacionRaw = intento?.evaluacion as EvaluacionMeta | EvaluacionMeta[] | null | undefined;
        const evaluacionMeta: EvaluacionMeta | null = Array.isArray(evaluacionRaw)
            ? (evaluacionRaw[0] ?? null)
            : (evaluacionRaw ?? null);
        const rawPreguntas = intento?.preguntas_json;
        const preguntasIds = Array.isArray(rawPreguntas) ? rawPreguntas : [];

        // 6. PROPAGAR PROGRESO (Cascada Unidad -> Módulo -> Curso -> Nivel)
        if (evaluacionMeta?.entidad_id) {
            try {
                const { error: rpcError } = await supabase.rpc('recalcular_progreso_alumno', {
                    p_alumno_id: user.id,
                    p_tipo_entidad: 'unidad',
                    p_entidad_id: evaluacionMeta.entidad_id
                });

                if (rpcError) {
                    console.error('Error en recalcular_progreso_alumno:', rpcError);
                }
            } catch (e) {
                console.error('Error en recalcular_progreso_alumno:', e);
            }
        }

        // 7. ACTUALIZAR RACHA (Fase 8 - Silencioso si falla)
        try {
            if (puntuacion.aprobado) {
                await supabase.rpc('incrementar_racha_quizzes', { p_alumno_id: user.id });
            } else {
                await supabase.rpc('resetear_racha_quizzes', { p_alumno_id: user.id });
            }
        } catch {
            // No bloqueamos por la racha
        }

        // 8. BUSCAR LOGROS Y HABILIDADES RECIENTES (Fase 13 - Integración)
        const secondsBuffer = 10;
        const bufferTime = new Date(Date.now() - secondsBuffer * 1000).toISOString();

        const { data: nLogros } = await supabase
            .from('logros_alumno')
            .select('*, logro:logro_id(*)')
            .eq('alumno_id', user.id)
            .gte('fecha_obtenido', bufferTime);

        const { data: nHabilidades } = await supabase
            .from('student_skills')
            .select('*, skill:skill_id(*)')
            .eq('student_id', user.id)
            .gte('unlocked_at', bufferTime);

        // --- SRS UPDATE LOGIC START ---
        try {
            // Obtener preguntas y respuestas correctas para calcular SRS
            // Usamos supabaseAdmin para ver respuestas correctas
            const { data: allQuestions } = await supabaseAdmin
                .from('preguntas')
                .select('id, respuesta_correcta')
                .in('id', preguntasIds);

            if (allQuestions && allQuestions.length > 0) {
                // Obtener estado SRS actual
                const { data: currentSrs } = await supabase
                    .from('srs_user_questions')
                    .select('*')
                    .eq('user_id', user.id)
                    .in('question_id', (allQuestions as any[]).map((q: any) => q.id));

                const srsMap = new Map();
                if (currentSrs) {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    currentSrs.forEach((s: any) => srsMap.set(s.question_id, s));
                }

                const updates: any[] = [];
                for (const q of (allQuestions as any[])) {
                    const userAnswer = respuestasMerged[q.id];
                    // Si no respondió, consideramos incorrecto
                    const isCorrect = userAnswer === q.respuesta_correcta;

                    const current = srsMap.get(q.id) || { interval: 0, ease_factor: 2.5 };

                    const next = calculateNextReview(current.interval, current.ease_factor, isCorrect);

                    updates.push({
                        user_id: user.id,
                        question_id: q.id,
                        interval: next.interval,
                        ease_factor: next.easeFactor,
                        next_review: next.nextReview.toISOString(),
                        last_answered: new Date().toISOString()
                    });
                }

                if (updates.length > 0) {
                    await supabase.from('srs_user_questions').upsert(updates as any);
                }
            }
        } catch (e) {
            console.error("Error updating SRS:", e);
        }
        // --- SRS UPDATE LOGIC END ---

        // Obtener las respuestas correctas si está configurado para el cliente
        let respuestasCorrectas: any = null;
        if (evaluacionMeta?.mostrar_respuestas) {
            // Ya las tenemos en allQuestions si hicimos SRS, pero necesitamos explanations y el formato correcto
            const { data: preguntas } = await supabaseAdmin
                .from('preguntas')
                .select('id, respuesta_correcta, explicacion_es, explicacion_eu')
                .in('id', preguntasIds);

            respuestasCorrectas = preguntas as any;
        }

        return NextResponse.json({
            puntuacion: puntuacion.puntuacion,
            puntos_obtenidos: puntuacion.puntos_obtenidos,
            puntos_totales: puntuacion.puntos_totales,
            aprobado: puntuacion.aprobado,
            respuestas_correctas: respuestasCorrectas,
            nota_aprobado: evaluacionMeta?.nota_aprobado ?? null,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            nuevos_logros: nLogros?.map((la: any) => la.logro) || [],
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            nuevas_habilidades: nHabilidades?.map((ha: any) => ha.skill) || []
        });
    } catch {
        return NextResponse.json(
            { error: 'Error al enviar evaluación' },
            { status: 500 }
        );
    }
}
