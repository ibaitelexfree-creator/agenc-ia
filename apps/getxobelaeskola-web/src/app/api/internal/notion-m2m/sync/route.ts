import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { NotionSyncService } from '@/lib/services/notion-sync';
import {
    getNotionM2MConfig,
    verifyNotionM2MHeaders,
    validateNotionM2MPayload,
} from '@/lib/security/notion-m2m';

const EVENT_RETENTION_DAYS = 7;

export async function POST(req: Request) {
    const configResult = getNotionM2MConfig();
    if (!configResult.ok) {
        return NextResponse.json({ error: configResult.error }, { status: configResult.status });
    }
    const { secret, maxSkewSeconds } = configResult.config;

    let rawBody: string;
    try {
        rawBody = await req.text();
    } catch {
        return NextResponse.json({ error: 'Failed to read request body' }, { status: 400 });
    }

    const pathname = new URL(req.url).pathname;
    const authResult = verifyNotionM2MHeaders({
        method: req.method,
        pathname,
        rawBody,
        signatureHeader: req.headers.get('x-notion-signature'),
        timestampHeader: req.headers.get('x-notion-timestamp'),
        eventIdHeader: req.headers.get('x-event-id'),
        secret,
        maxSkewSeconds,
    });

    if (!authResult.ok) {
        return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const payloadResult = validateNotionM2MPayload(rawBody);
    if (!payloadResult.ok) {
        return NextResponse.json({ error: payloadResult.error }, { status: payloadResult.status });
    }

    const { eventId } = authResult;
    const { payload } = payloadResult;
    const supabase = createAdminClient();
    const expiresAt = new Date(Date.now() + EVENT_RETENTION_DAYS * 86400 * 1000).toISOString();

    // Acquire durable replay-protection lock
    const { error: insertError } = await supabase.from('notion_m2m_events').insert({
        event_id: eventId,
        source_table: payload.table,
        operation: payload.operation,
        record_id: payload.recordId,
        status: 'processing',
        expires_at: expiresAt,
    });

    if (insertError) {
        if (insertError.code === '23505') {
            const { data: existing, error: fetchError } = await supabase
                .from('notion_m2m_events')
                .select('status')
                .eq('event_id', eventId)
                .single();

            if (fetchError || !existing) {
                return NextResponse.json(
                    { error: 'Replay protection state unavailable' },
                    { status: 503 }
                );
            }

            if (existing.status === 'failed') {
                const { data: claimed, error: claimError } = await supabase
                    .from('notion_m2m_events')
                    .update({ status: 'processing', error_code: null })
                    .eq('event_id', eventId)
                    .eq('status', 'failed')
                    .select('event_id')
                    .single();

                if (claimError || !claimed) {
                    return NextResponse.json(
                        { error: 'Duplicate or concurrent event' },
                        { status: 409 }
                    );
                }
            } else {
                return NextResponse.json(
                    { error: 'Duplicate or in-flight event' },
                    { status: 409 }
                );
            }
        } else {
            console.error('[notion-m2m/sync] Replay persistence error', {
                eventId,
                code: insertError.code,
            });
            return NextResponse.json(
                { error: 'Replay protection persistence unavailable' },
                { status: 503 }
            );
        }
    }

    try {
        const syncService = new NotionSyncService();
        await syncService.syncTable(payload.table, 'pull');

        await supabase
            .from('notion_m2m_events')
            .update({
                status: 'completed',
                completed_at: new Date().toISOString(),
            })
            .eq('event_id', eventId);

        console.info('[notion-m2m/sync] Completed', {
            eventId,
            table: payload.table,
            operation: payload.operation,
            recordId: payload.recordId,
        });

        return NextResponse.json({
            status: 'completed',
            eventId,
            table: payload.table,
            operation: payload.operation,
        });
    } catch (err: unknown) {
        const isRateLimit =
            typeof err === 'object' &&
            err !== null &&
            'status' in err &&
            (err as { status?: number }).status === 429;

        await supabase
            .from('notion_m2m_events')
            .update({
                status: 'failed',
                error_code: isRateLimit ? 'NOTION_RATE_LIMITED' : 'NOTION_SYNC_FAILED',
            })
            .eq('event_id', eventId);

        console.error('[notion-m2m/sync] Sync failed', {
            eventId,
            table: payload.table,
            operation: payload.operation,
            rateLimited: isRateLimit,
        });

        return NextResponse.json(
            { error: isRateLimit ? 'Notion rate limit exceeded' : 'Notion sync failed' },
            { status: isRateLimit ? 503 : 502 }
        );
    }
}
