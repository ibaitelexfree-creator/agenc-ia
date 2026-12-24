import { requireAdmin, UserRole } from '@/lib/auth-guard';
import { isValidUuid } from '@/lib/security/validation';
import { NextResponse } from 'next/server';

const ALLOWED_ROLES: UserRole[] = ['admin', 'instructor', 'student', 'user'];

export async function POST(request: Request) {
    try {
        const { user, supabaseAdmin, error: authError } = await requireAdmin();
        if (authError) return authError;

        const body = await request.json();
        const { id, nombre, apellidos, rol, telefono } = body;

        if (!isValidUuid(id)) {
            return NextResponse.json({ error: 'ID de perfil inválido' }, { status: 400 });
        }

        const updatePayload: Record<string, unknown> = {};
        if (typeof nombre === 'string') updatePayload.nombre = nombre.trim().slice(0, 100);
        if (typeof apellidos === 'string') updatePayload.apellidos = apellidos.trim().slice(0, 100);
        if (typeof telefono === 'string') updatePayload.telefono = telefono.trim().slice(0, 30);

        if (rol !== undefined) {
            if (!ALLOWED_ROLES.includes(rol)) {
                return NextResponse.json({ error: 'Rol inválido' }, { status: 400 });
            }
            if (id === user.id && rol !== 'admin') {
                return NextResponse.json({ error: 'No puedes degradar tu propio rol de administrador' }, { status: 400 });
            }
            updatePayload.rol = rol;
        }

        if (Object.keys(updatePayload).length === 0) {
            return NextResponse.json({ error: 'No hay campos válidos para actualizar' }, { status: 400 });
        }

        const { data, error } = await supabaseAdmin
            .from('profiles')
            .update(updatePayload)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ profile: data });
    } catch (err: unknown) {
        console.error('[admin/update-profile] Error:', err);
        return NextResponse.json({ error: 'Error al actualizar el perfil' }, { status: 500 });
    }
}
