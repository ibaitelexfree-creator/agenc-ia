import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth-guard';
import { isValidUuid } from '@/lib/security/validation';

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

export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { supabaseAdmin, error: authError } = await requireAdmin();
        if (authError) return authError;

        if (!isValidUuid(params.id)) {
            return NextResponse.json({ error: 'ID de campaña inválido' }, { status: 400 });
        }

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
            .update(payload)
            .eq('id', params.id)
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ campaign: data });
    } catch (error: any) {
        console.error('[marketing/campaigns PATCH]', error);
        return NextResponse.json({ error: 'Error al actualizar campaña' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { supabaseAdmin, error: authError } = await requireAdmin();
        if (authError) return authError;

        if (!isValidUuid(params.id)) {
            return NextResponse.json({ error: 'ID de campaña inválido' }, { status: 400 });
        }

        const { error } = await (supabaseAdmin as any)
            .from('marketing_campaigns')
            .delete()
            .eq('id', params.id);

        if (error) throw error;
        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('[marketing/campaigns DELETE]', error);
        return NextResponse.json({ error: 'Error al eliminar campaña' }, { status: 500 });
    }
}
