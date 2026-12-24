import { requireAdmin } from '@/lib/auth-guard';
import { isValidUuid } from '@/lib/security/validation';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const { supabaseAdmin, error: authError } = await requireAdmin();
        if (authError) return authError;

        const body = await request.json();
        const { id } = body;

        if (!isValidUuid(id)) return NextResponse.json({ error: 'ID de inscripción inválido' }, { status: 400 });

        const { error } = await supabaseAdmin
            .from('inscripciones')
            .delete()
            .eq('id', id);

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (err: unknown) {
        return NextResponse.json({ error: (err as Error).message }, { status: 500 });
    }
}
