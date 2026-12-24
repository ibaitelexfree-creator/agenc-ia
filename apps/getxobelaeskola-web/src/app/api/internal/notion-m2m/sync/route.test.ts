import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { POST } from './route';
import { signNotionM2MRequest } from '@/lib/security/notion-m2m';

const TEST_SECRET = 'a'.repeat(64);
const VALID_EVENT_ID = '550e8400-e29b-41d4-a716-446655440000';
const ROUTE_URL = 'https://localhost:3000/api/internal/notion-m2m/sync';
const ROUTE_PATH = '/api/internal/notion-m2m/sync';

const mockSyncTable = vi.fn();
vi.mock('@/lib/services/notion-sync', () => ({
    NotionSyncService: class {
        syncTable = mockSyncTable;
    },
}));

const mockInsert = vi.fn();
const mockSelectSingle = vi.fn();
const mockUpdateEq = vi.fn();
const mockClaimSingle = vi.fn();

const mockSupabase = {
    from: vi.fn(() => ({
        insert: mockInsert,
        select: vi.fn(() => ({
            eq: vi.fn(() => ({
                single: mockSelectSingle,
            })),
        })),
        update: vi.fn((data: Record<string, unknown>) => {
            if ('completed_at' in data || 'error_code' in data) {
                return {
                    eq: vi.fn((col: string, val: string) => {
                        if (col === 'event_id' && data.status === 'processing') {
                            return {
                                eq: vi.fn(() => ({
                                    select: vi.fn(() => ({
                                        single: mockClaimSingle,
                                    })),
                                })),
                            };
                        }
                        return mockUpdateEq(col, val, data);
                    }),
                };
            }
            return { eq: mockUpdateEq };
        }),
    })),
};

vi.mock('@/lib/supabase/admin', () => ({
    createAdminClient: vi.fn(() => mockSupabase),
}));

function makeSignedRequest(options?: {
    body?: string;
    method?: string;
    pathname?: string;
    url?: string;
    timestamp?: string;
    eventId?: string;
    secret?: string;
    signatureOverride?: string | null;
    omitHeaders?: string[];
}) {
    const body =
        options?.body ??
        JSON.stringify({
            eventType: 'db.record.changed',
            table: 'cursos',
            operation: 'UPDATE',
            recordId: 'curso-123',
            fields: { nombre: 'Vela Ligera', activo: true },
        });
    const method = options?.method ?? 'POST';
    const pathname = options?.pathname ?? ROUTE_PATH;
    const timestamp = options?.timestamp ?? String(Math.floor(Date.now() / 1000));
    const eventId = options?.eventId ?? VALID_EVENT_ID;
    const secret = options?.secret ?? TEST_SECRET;

    const signature =
        options?.signatureOverride !== undefined
            ? options.signatureOverride
            : signNotionM2MRequest({ method, pathname, timestamp, eventId, rawBody: body }, secret);

    const headers = new Headers({ 'content-type': 'application/json' });
    if (signature !== null && !options?.omitHeaders?.includes('x-notion-signature')) {
        headers.set('x-notion-signature', signature);
    }
    if (!options?.omitHeaders?.includes('x-notion-timestamp')) {
        headers.set('x-notion-timestamp', timestamp);
    }
    if (!options?.omitHeaders?.includes('x-event-id')) {
        headers.set('x-event-id', eventId);
    }

    return new Request(options?.url ?? ROUTE_URL, {
        method,
        headers,
        body,
    });
}

describe('POST /api/internal/notion-m2m/sync', () => {
    const originalEnv = process.env;

    beforeEach(() => {
        vi.clearAllMocks();
        process.env = {
            ...originalEnv,
            NOTION_M2M_ENABLED: 'true',
            NOTION_M2M_SECRET: TEST_SECRET,
            NOTION_M2M_MAX_SKEW_SECONDS: '300',
        };
        mockInsert.mockResolvedValue({ error: null });
        mockUpdateEq.mockResolvedValue({ error: null });
        mockSyncTable.mockResolvedValue({ synced: 1 });
    });

    afterEach(() => {
        process.env = originalEnv;
    });

    describe('Environment Isolation', () => {
        it('fails closed when NOTION_M2M_ENABLED is not true (disabled by default)', async () => {
            delete process.env.NOTION_M2M_ENABLED;
            const res = await POST(makeSignedRequest());
            expect(res.status).toBe(503);
        });

        it('fails closed when NOTION_M2M_SECRET is missing', async () => {
            delete process.env.NOTION_M2M_SECRET;
            const res = await POST(makeSignedRequest());
            expect(res.status).toBe(503);
        });

        it('fails closed when NOTION_M2M_SECRET is too short (malformed)', async () => {
            process.env.NOTION_M2M_SECRET = 'short-secret';
            const res = await POST(makeSignedRequest());
            expect(res.status).toBe(503);
        });

        it('never falls back to legacy query-string secret', async () => {
            const req = makeSignedRequest({
                url: `${ROUTE_URL}?secret=legacy_secret`,
                omitHeaders: ['x-notion-signature'],
            });
            const res = await POST(req);
            expect(res.status).toBe(401);
        });
    });

    describe('HMAC Authentication', () => {
        it('accepts a valid signed request', async () => {
            const res = await POST(makeSignedRequest());
            expect(res.status).toBe(200);
            const json = await res.json();
            expect(json.status).toBe('completed');
            expect(mockSyncTable).toHaveBeenCalledWith('cursos', 'pull');
        });

        it('rejects missing signature header', async () => {
            const res = await POST(makeSignedRequest({ omitHeaders: ['x-notion-signature'] }));
            expect(res.status).toBe(401);
        });

        it('rejects invalid signature', async () => {
            const res = await POST(makeSignedRequest({ signatureOverride: `v1=${'b'.repeat(64)}` }));
            expect(res.status).toBe(401);
        });

        it('rejects incorrect signature encoding', async () => {
            const res = await POST(makeSignedRequest({ signatureOverride: 'v1=not-hex-encoding!' }));
            expect(res.status).toBe(401);
        });

        it('rejects modified body after signing', async () => {
            const req = makeSignedRequest();
            const tampered = new Request(req.url, {
                method: req.method,
                headers: req.headers,
                body: JSON.stringify({
                    eventType: 'db.record.changed',
                    table: 'cursos',
                    operation: 'DELETE',
                    recordId: 'curso-123',
                }),
            });
            const res = await POST(tampered);
            expect(res.status).toBe(401);
        });

        it('rejects signature computed for different path', async () => {
            const res = await POST(makeSignedRequest({ pathname: '/api/notion/sync' }));
            expect(res.status).toBe(401);
        });

        it('rejects signature computed for different HTTP method', async () => {
            const res = await POST(makeSignedRequest({ method: 'PUT' }));
            // Request is still POST, but signature was signed for PUT
            const req = new Request(ROUTE_URL, {
                method: 'POST',
                headers: makeSignedRequest({ method: 'PUT' }).headers,
                body: JSON.stringify({
                    eventType: 'db.record.changed',
                    table: 'cursos',
                    operation: 'UPDATE',
                    recordId: 'curso-123',
                    fields: { nombre: 'Vela Ligera', activo: true },
                }),
            });
            const res2 = await POST(req);
            expect(res2.status).toBe(401);
        });
    });

    describe('Replay Protection & Timestamp Validation', () => {
        it('rejects stale timestamp', async () => {
            const staleTs = String(Math.floor(Date.now() / 1000) - 600);
            const res = await POST(makeSignedRequest({ timestamp: staleTs }));
            expect(res.status).toBe(401);
        });

        it('rejects future timestamp outside permitted skew', async () => {
            const futureTs = String(Math.floor(Date.now() / 1000) + 600);
            const res = await POST(makeSignedRequest({ timestamp: futureTs }));
            expect(res.status).toBe(401);
        });

        it('rejects duplicate completed event with 409', async () => {
            mockInsert.mockResolvedValueOnce({ error: { code: '23505' } });
            mockSelectSingle.mockResolvedValueOnce({ data: { status: 'completed' }, error: null });
            const res = await POST(makeSignedRequest());
            expect(res.status).toBe(409);
            expect(mockSyncTable).not.toHaveBeenCalled();
        });

        it('rejects concurrent in-flight event with 409', async () => {
            mockInsert.mockResolvedValueOnce({ error: { code: '23505' } });
            mockSelectSingle.mockResolvedValueOnce({ data: { status: 'processing' }, error: null });
            const res = await POST(makeSignedRequest());
            expect(res.status).toBe(409);
            expect(mockSyncTable).not.toHaveBeenCalled();
        });

        it('allows retry of previously failed event', async () => {
            mockInsert.mockResolvedValueOnce({ error: { code: '23505' } });
            mockSelectSingle.mockResolvedValueOnce({ data: { status: 'failed' }, error: null });
            mockClaimSingle.mockResolvedValueOnce({ data: { event_id: VALID_EVENT_ID }, error: null });
            const res = await POST(makeSignedRequest());
            expect(res.status).toBe(200);
            expect(mockSyncTable).toHaveBeenCalledTimes(1);
        });

        it('fails closed with 503 when replay persistence fails', async () => {
            mockInsert.mockResolvedValueOnce({ error: { code: '42P01', message: 'relation missing' } });
            const res = await POST(makeSignedRequest());
            expect(res.status).toBe(503);
            expect(mockSyncTable).not.toHaveBeenCalled();
        });
    });

    describe('Payload Security', () => {
        it('rejects invalid UUIDv4 X-Event-Id', async () => {
            const res = await POST(makeSignedRequest({ eventId: 'not-a-uuid' }));
            expect(res.status).toBe(400);
        });

        it('rejects unsupported table', async () => {
            const body = JSON.stringify({
                eventType: 'db.record.changed',
                table: 'pagos_stripe',
                operation: 'INSERT',
                recordId: '1',
            });
            const res = await POST(makeSignedRequest({ body }));
            expect(res.status).toBe(400);
        });

        it('rejects unsupported eventType', async () => {
            const body = JSON.stringify({
                eventType: 'admin.override',
                table: 'cursos',
                operation: 'INSERT',
                recordId: '1',
            });
            const res = await POST(makeSignedRequest({ body }));
            expect(res.status).toBe(400);
        });

        it('rejects unexpected top-level fields (e.g. arbitrary notionDatabaseId or url)', async () => {
            const body = JSON.stringify({
                eventType: 'db.record.changed',
                table: 'cursos',
                operation: 'INSERT',
                recordId: '1',
                notionDatabaseId: 'arbitrary-db',
                targetUrl: 'https://evil.example/ssrf',
            });
            const res = await POST(makeSignedRequest({ body }));
            expect(res.status).toBe(400);
        });

        it('rejects extra sensitive PII fields inside fields', async () => {
            const body = JSON.stringify({
                eventType: 'db.record.changed',
                table: 'profiles',
                operation: 'UPDATE',
                recordId: 'user-1',
                fields: { dni: '12345678A', email: 'user@example.com' },
            });
            const res = await POST(makeSignedRequest({ body }));
            expect(res.status).toBe(400);
        });

        it('rejects oversized payload with 413', async () => {
            const body = JSON.stringify({
                eventType: 'db.record.changed',
                table: 'cursos',
                operation: 'UPDATE',
                recordId: '1',
                fields: { nombre: 'x'.repeat(9000) },
            });
            const res = await POST(makeSignedRequest({ body }));
            expect(res.status).toBe(413);
        });

        it('rejects invalid JSON', async () => {
            const res = await POST(makeSignedRequest({ body: '{invalid-json' }));
            expect(res.status).toBe(400);
        });

        it('rejects nested objects inside fields', async () => {
            const body = JSON.stringify({
                eventType: 'db.record.changed',
                table: 'cursos',
                operation: 'UPDATE',
                recordId: 'curso-123',
                fields: { nombre: { nested: 'pii' } },
            });
            const res = await POST(makeSignedRequest({ body }));
            expect(res.status).toBe(400);
        });
    });

    describe('Canonicalization & Failure Semantics', () => {
        it('handles UTF-8 Unicode characters in signed body', async () => {
            const body = JSON.stringify({
                eventType: 'db.record.changed',
                table: 'cursos',
                operation: 'UPDATE',
                recordId: 'curso-123',
                fields: { nombre: 'Navegación Kostaldean ⛵' },
            });
            const res = await POST(makeSignedRequest({ body }));
            expect(res.status).toBe(200);
        });

        it('returns 502 when Notion sync throws a timeout/server error', async () => {
            mockSyncTable.mockRejectedValueOnce(new Error('ETIMEDOUT'));
            const res = await POST(makeSignedRequest());
            expect(res.status).toBe(502);
        });

        it('returns 503 when Notion API returns 429 rate limit', async () => {
            mockSyncTable.mockRejectedValueOnce({ status: 429, message: 'Rate limited' });
            const res = await POST(makeSignedRequest());
            expect(res.status).toBe(503);
        });

        it('returns 409 when concurrent retry loses atomic failed->processing claim', async () => {
            mockInsert.mockResolvedValueOnce({ error: { code: '23505' } });
            mockSelectSingle.mockResolvedValueOnce({ data: { status: 'failed' }, error: null });
            mockClaimSingle.mockResolvedValueOnce({ data: null, error: { code: 'PGRST116' } });
            const res = await POST(makeSignedRequest());
            expect(res.status).toBe(409);
            expect(mockSyncTable).not.toHaveBeenCalled();
        });
    });
});
