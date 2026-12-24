import { requireInstructor } from '@/lib/auth-guard';
import { sanitizePostgrestFilter } from '@/lib/security/validation';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    try {
        const { supabaseAdmin, error: authError } = await requireInstructor();
        if (authError) return authError;

        const { searchParams } = new URL(request.url);
        const query = sanitizePostgrestFilter(searchParams.get('q'));
        if (!query) {
            return NextResponse.json({ students: [] });
        }
        const { data: students, error } = await supabaseAdmin
            .from('profiles')
            .select('id, nombre, apellidos, email, rol')
            .or(`nombre.ilike.%${query}%,apellidos.ilike.%${query}%`)
            .limit(10);

        if (error) throw error;

        return NextResponse.json({ students });
    } catch (err: unknown) {
        const error = err as Error;
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
