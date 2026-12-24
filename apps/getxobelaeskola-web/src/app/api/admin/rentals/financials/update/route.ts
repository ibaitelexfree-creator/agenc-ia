
import { requireAdmin } from '@/lib/auth-guard';
import { isValidUuid } from '@/lib/security/validation';
import { NextResponse } from 'next/server';

const ALLOWED_FINANCIAL_FIELDS = [
    'precio_total',
    'estado_pago',
    'descuento',
    'notas_financieras',
    'metodo_pago',
] as const;

export async function POST(request: Request) {
    try {
        const { supabaseAdmin, user, error: authError } = await requireAdmin();
        if (authError) return authError;

        const { id, field, newValue, oldValue } = await request.json();

        if (!isValidUuid(id) || typeof field !== 'string') {
            return NextResponse.json({ error: 'Invalid ID or field' }, { status: 400 });
        }

        if (!ALLOWED_FINANCIAL_FIELDS.includes(field as any)) {
            return NextResponse.json({ error: 'Field not allowed' }, { status: 400 });
        }

        // 1. Update the record
        const { error: updateError } = await supabaseAdmin
            .from('reservas_alquiler')
            .update({ [field]: newValue })
            .eq('id', id);

        if (updateError) throw updateError;

        // 2. Log to history
        const { error: historyError } = await supabaseAdmin
            .from('financial_edits')
            .insert({
                reserva_id: id,
                staff_id: user?.id,
                field_name: field,
                old_value: String(oldValue),
                new_value: String(newValue)
            });

        if (historyError) {
            console.error('History logging error:', historyError);
            // We don't fail the whole request if history logging fails
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Update financial record error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
