
import { NextResponse } from 'next/server';
import { NotionSyncService } from '@/lib/services/notion-sync';
import { requireAdmin } from '@/lib/auth-guard';

const ALLOWED_DIRECTIONS = ['pull', 'push'] as const;

export async function POST(req: Request) {
    try {
        const { error: authError } = await requireAdmin();
        if (authError) return authError;

        const { direction = 'pull', table } = await req.json();

        if (!table || typeof table !== 'string') {
            return NextResponse.json({ error: 'Table is required' }, { status: 400 });
        }
        if (!ALLOWED_DIRECTIONS.includes(direction)) {
            return NextResponse.json({ error: 'Invalid direction' }, { status: 400 });
        }

        const syncService = new NotionSyncService();
        const result = await syncService.syncTable(table, direction);

        return NextResponse.json(result);
    } catch (error: any) {
        console.error('Notion Sync Error:', error);
        return NextResponse.json({ error: 'Notion sync failed' }, { status: 500 });
    }
}
