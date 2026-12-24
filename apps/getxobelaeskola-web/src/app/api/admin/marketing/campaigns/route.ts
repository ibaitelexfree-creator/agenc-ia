import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth-guard';

const ALLOWED_CAMPAIGN_FIELDS = [
    'nombre',
    'descripcion',
    'curso_trigger_id',
    'curso_objetivo_id',
    'dias_espera',
    'descuento_porcentaje',
    'codigo_cupon',
    'asunto_email',
    'cuerpo_email',
    'activo',
] as const;

function pickCampaignFields(body: Record<string, unknown>) {
    const out: Record<string, unknown> = {};
    for (const key of ALLOWED_CAMPAIGN_FIELDS) {
        if (body[key] !== undefined) out[key] = body[key];
    }
    return out;
}

export async function GET() {
    try {
        const { supabaseAdmin, error: authError } = await requireAdmin();
        if (authError) return authError;

        const { data, error } = await (supabaseAdmin as any)
            .from('marketing_campaigns')
            .select(`
                *,
                trigger_course:curso_trigger_id(nombre_es),
                target_course:curso_objetivo_id(nombre_es)
            `)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return NextResponse.json({ campaigns: data });
    } catch (error: any) {
        console.error('[marketing/campaigns GET]', error);
        return NextResponse.json({ error: 'Error al obtener campañas' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { supabaseAdmin, error: authError } = await requireAdmin();
        if (authError) return authError;

        const body = await request.json();
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
            return NextResponse.json({ error: 'Cuerpo de solicitud inválido' }, { status: 400 });
        }

        const payload = pickCampaignFields(body as Record<string, unknown>);
        if (Object.keys(payload).length === 0) {
            return NextResponse.json({ error: 'No hay campos válidos' }, { status: 400 });
        }

        const { data, error } = await (supabaseAdmin as any)
            .from('marketing_campaigns')
            .insert([payload])
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ campaign: data });
    } catch (error: any) {
        console.error('[marketing/campaigns POST]', error);
        return NextResponse.json({ error: 'Error al crear campaña' }, { status: 500 });
    }
}
