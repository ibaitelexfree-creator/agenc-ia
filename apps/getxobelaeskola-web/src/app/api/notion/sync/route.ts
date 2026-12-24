import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth-guard';
import { NotionSyncService } from '@/lib/services/notion-sync';

const ALLOWED_MODES = ['pull', 'push'] as const;
const ALLOWED_TABLES = [
    'profiles',
    'cursos',
    'ediciones_curso',
    'inscripciones',
    'embarcaciones',
    'reservas_alquiler',
    'mantenimiento_logs',
] as const;

export async function POST(req: Request) {
    try {
        const { error: authError } = await requireAdmin();
        if (authError) return authError;

        const { searchParams } = new URL(req.url);
        let mode = searchParams.get('mode') || 'pull';
        let table = searchParams.get('table');

        if (req.headers.get('content-type')?.includes('application/json')) {
            try {
                const body = await req.json();
                if (typeof body?.mode === 'string') mode = body.mode;
                if (typeof body?.table === 'string') table = body.table;
            } catch {
                return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
            }
        }

        if (!ALLOWED_MODES.includes(mode as (typeof ALLOWED_MODES)[number])) {
            return NextResponse.json({ error: 'Invalid sync mode' }, { status: 400 });
        }

        if (!table || !ALLOWED_TABLES.includes(table as (typeof ALLOWED_TABLES)[number])) {
            return NextResponse.json({ error: 'Invalid or missing table' }, { status: 400 });
        }

        const syncService = new NotionSyncService();
        const result = await syncService.syncTable(table, mode as 'pull' | 'push');

        return NextResponse.json({ message: 'Sync completed successfully', mode, table, result });
    } catch (err: unknown) {
        console.error('[notion/sync] Error:', err);
        return NextResponse.json({ error: 'Notion sync failed' }, { status: 500 });
    }
}
