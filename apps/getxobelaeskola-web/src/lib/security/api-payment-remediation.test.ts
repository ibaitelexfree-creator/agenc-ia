import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getPublicOrigin, CANONICAL_PROD_ORIGIN } from './origin-resolver';
import { StripeHandlers } from '../stripe/webhook-handlers';
import { GET as achievementsGet, POST as achievementsPost } from '../../app/api/achievements/route';

describe('Mission 13: API, Payments & Business Logic Remediation', () => {
    const originalEnv = process.env;

    beforeEach(() => {
        vi.resetModules();
        process.env = { ...originalEnv };
    });

    afterEach(() => {
        vi.unstubAllEnvs();
        process.env = originalEnv;
    });

    describe('HIGH-04: Origin Allowlist (Stripe Routes)', () => {
        it('ignores spoofed Origin and X-Forwarded-Host in production', () => {
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://getxobelaeskola.com');

            const req = new Request('https://getxobelaeskola.com/api/checkout', {
                method: 'POST',
                headers: {
                    origin: 'https://evil.attacker.com',
                    'x-forwarded-host': 'evil.attacker.com',
                    host: 'evil.attacker.com',
                },
            });

            expect(getPublicOrigin(req)).toBe(CANONICAL_PROD_ORIGIN);
        });

        it('never falls back to http://localhost in production', () => {
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'http://localhost:3000');

            const req = new Request('https://getxobelaeskola.com/api/membership/portal', {
                method: 'POST',
            });

            expect(getPublicOrigin(req)).toBe(CANONICAL_PROD_ORIGIN);
        });
    });

    describe('CRIT-05: Bono Horas Idempotency', () => {
        it('grants bono_horas on first valid purchase', async () => {
            const insertBonoMock = vi.fn(() => ({
                select: () => ({
                    single: async () => ({ data: { id: 'bono-user-1' }, error: null }),
                }),
            }));
            const insertMovMock = vi.fn(async () => ({ error: null }));

            const mockSupabase = {
                from: vi.fn((table: string) => {
                    if (table === 'movimientos_bono') {
                        return {
                            select: () => ({
                                eq: () => ({
                                    maybeSingle: async () => ({ data: null, error: null }),
                                }),
                            }),
                            insert: insertMovMock,
                        };
                    }
                    if (table === 'bonos_usuario') {
                        return { insert: insertBonoMock };
                    }
                    return {};
                }),
            } as any;

            const handlers = new StripeHandlers(mockSupabase);
            await handlers.handleCheckoutCompleted({
                id: 'cs_test_valid_bono_1',
                metadata: {
                    purchase_type: 'bono_horas',
                    user_id: 'user-123',
                    bono_id: 'bono-10h',
                    horas: '10',
                },
            } as any);

            expect(insertBonoMock).toHaveBeenCalledTimes(1);
            expect(insertMovMock).toHaveBeenCalledTimes(1);
        });

        it('does not grant duplicate bono_horas when session was already recorded', async () => {
            const insertBonoMock = vi.fn();
            const insertMovMock = vi.fn();

            const mockSupabase = {
                from: vi.fn((table: string) => {
                    if (table === 'movimientos_bono') {
                        return {
                            select: () => ({
                                eq: () => ({
                                    maybeSingle: async () => ({ data: { id: 'mov-existing-1' }, error: null }),
                                }),
                            }),
                            insert: insertMovMock,
                        };
                    }
                    if (table === 'bonos_usuario') {
                        return {
                            insert: insertBonoMock,
                        };
                    }
                    return {};
                }),
            } as any;

            const handlers = new StripeHandlers(mockSupabase);
            await handlers.handleCheckoutCompleted({
                id: 'cs_test_duplicate_bono_123',
                metadata: {
                    purchase_type: 'bono_horas',
                    user_id: 'user-123',
                    bono_id: 'bono-10h',
                    horas: '10',
                },
            } as any);

            expect(insertBonoMock).not.toHaveBeenCalled();
            expect(insertMovMock).not.toHaveBeenCalled();
        });

        it('prevents duplicate bono_horas under concurrent duplicate events when movimiento is recorded', async () => {
            let recorded = false;
            const insertBonoMock = vi.fn(() => ({
                select: () => ({
                    single: async () => ({ data: { id: 'bono-user-concurrent' }, error: null }),
                }),
            }));
            const insertMovMock = vi.fn(async () => {
                recorded = true;
                return { error: null };
            });

            const mockSupabase = {
                from: vi.fn((table: string) => {
                    if (table === 'movimientos_bono') {
                        return {
                            select: () => ({
                                eq: () => ({
                                    maybeSingle: async () => ({
                                        data: recorded ? { id: 'mov-concurrent-1' } : null,
                                        error: null,
                                    }),
                                }),
                            }),
                            insert: insertMovMock,
                        };
                    }
                    if (table === 'bonos_usuario') {
                        return { insert: insertBonoMock };
                    }
                    return {};
                }),
            } as any;

            const handlers = new StripeHandlers(mockSupabase);
            const session = {
                id: 'cs_test_concurrent_bono',
                metadata: {
                    purchase_type: 'bono_horas',
                    user_id: 'user-123',
                    bono_id: 'bono-10h',
                    horas: '10',
                },
            } as any;

            await handlers.handleCheckoutCompleted(session);
            await handlers.handleCheckoutCompleted(session);

            expect(insertBonoMock).toHaveBeenCalledTimes(1);
            expect(insertMovMock).toHaveBeenCalledTimes(1);
        });

        it('allows retry after failed processing without leaving partial movement', async () => {
            let attempt = 0;
            const insertBonoMock = vi.fn(() => ({
                select: () => ({
                    single: async () => {
                        attempt++;
                        if (attempt === 1) {
                            return { data: null, error: new Error('Transient DB error') };
                        }
                        return { data: { id: 'bono-user-retry' }, error: null };
                    },
                }),
            }));
            const insertMovMock = vi.fn(async () => ({ error: null }));

            const mockSupabase = {
                from: vi.fn((table: string) => {
                    if (table === 'movimientos_bono') {
                        return {
                            select: () => ({
                                eq: () => ({
                                    maybeSingle: async () => ({ data: null, error: null }),
                                }),
                            }),
                            insert: insertMovMock,
                        };
                    }
                    if (table === 'bonos_usuario') {
                        return { insert: insertBonoMock };
                    }
                    return {};
                }),
            } as any;

            const handlers = new StripeHandlers(mockSupabase);
            const session = {
                id: 'cs_test_retry_bono',
                metadata: {
                    purchase_type: 'bono_horas',
                    user_id: 'user-123',
                    bono_id: 'bono-10h',
                    horas: '10',
                },
            } as any;

            await expect(handlers.handleCheckoutCompleted(session)).rejects.toThrow('Transient DB error');
            expect(insertMovMock).not.toHaveBeenCalled();

            await handlers.handleCheckoutCompleted(session);
            expect(insertBonoMock).toHaveBeenCalledTimes(2);
            expect(insertMovMock).toHaveBeenCalledTimes(1);
        });
    });

    describe('HIGH-03: Arbitrary Achievement Unlocking', () => {
        it('rejects unauthenticated GET /api/achievements with 401', async () => {
            const res = await achievementsGet();
            expect(res.status).toBe(401);
        });

        it('rejects client-initiated POST /api/achievements with 403 Forbidden', async () => {
            const res = await achievementsPost();
            expect(res.status).toBe(403);
        });
    });
});
