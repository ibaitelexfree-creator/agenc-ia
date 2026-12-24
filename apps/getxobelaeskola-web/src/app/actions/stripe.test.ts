import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockGetUser, mockRetrieve, mockMaybeSingle } = vi.hoisted(() => ({
    mockGetUser: vi.fn(),
    mockRetrieve: vi.fn(),
    mockMaybeSingle: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
    createClient: vi.fn(async () => ({
        auth: {
            getUser: mockGetUser,
        },
    })),
}));

vi.mock('@/lib/supabase/admin', () => ({
    createAdminClient: vi.fn(() => ({
        from: vi.fn(() => ({
            select: vi.fn(() => ({
                eq: vi.fn(() => ({
                    maybeSingle: mockMaybeSingle,
                })),
            })),
        })),
    })),
}));

vi.mock('@/lib/stripe', () => ({
    stripe: {
        checkout: {
            sessions: {
                retrieve: mockRetrieve,
            },
        },
    },
}));

vi.mock('@/lib/stripe/webhook-handlers', () => ({
    StripeHandlers: vi.fn().mockImplementation(() => ({
        handleCheckoutCompleted: vi.fn(),
    })),
}));

import { verifyPaymentSync } from './stripe';

describe('verifyPaymentSync Server Action', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('rejects empty or malformed sessionId', async () => {
        const res1 = await verifyPaymentSync('');
        expect(res1).toEqual({ success: false, error: 'Invalid session ID' });

        const res2 = await verifyPaymentSync('invalid_session_id');
        expect(res2).toEqual({ success: false, error: 'Invalid session ID' });
        expect(mockGetUser).not.toHaveBeenCalled();
    });

    it('rejects unauthenticated calls', async () => {
        mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

        const res = await verifyPaymentSync('cs_test_a1b2c3d4');
        expect(res).toEqual({ success: false, error: 'Unauthorized' });
        expect(mockRetrieve).not.toHaveBeenCalled();
    });

    it('rejects cross-user session verification (IDOR)', async () => {
        mockGetUser.mockResolvedValue({
            data: { user: { id: 'user-123', email: 'alice@example.com' } },
            error: null,
        });
        mockRetrieve.mockResolvedValue({
            id: 'cs_test_a1b2c3d4',
            payment_status: 'paid',
            metadata: { user_id: 'user-999', mode: 'course' },
        });

        const res = await verifyPaymentSync('cs_test_a1b2c3d4');
        expect(res).toEqual({ success: false, error: 'Forbidden' });
    });

    it('allows owner to verify their own paid session', async () => {
        mockGetUser.mockResolvedValue({
            data: { user: { id: 'user-123', email: 'alice@example.com' } },
            error: null,
        });
        mockRetrieve.mockResolvedValue({
            id: 'cs_test_a1b2c3d4',
            payment_status: 'paid',
            metadata: { user_id: 'user-123', mode: 'course' },
        });
        mockMaybeSingle.mockResolvedValue({ data: { id: 'existing-row' } });

        const res = await verifyPaymentSync('cs_test_a1b2c3d4');
        expect(res).toEqual({ success: true });
    });
});
