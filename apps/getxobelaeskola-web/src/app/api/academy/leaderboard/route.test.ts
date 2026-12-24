import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from './route';

const mockRequireAuth = vi.fn();
const mockFrom = vi.fn();

vi.mock('@/lib/auth-guard', () => ({
    requireAuth: () => mockRequireAuth(),
}));

vi.mock('@/lib/supabase/server', () => ({
    createClient: () => ({
        from: mockFrom,
    }),
}));

describe('GET /api/academy/leaderboard', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('returns 401 when unauthenticated', async () => {
        mockRequireAuth.mockResolvedValue({ user: null, profile: null, error: 'Unauthorized' });
        const req = new Request('http://localhost/api/academy/leaderboard');
        const res = await GET(req);
        expect(res.status).toBe(401);
    });

    it('masks anonymous user UUIDs and personal data while keeping public users intact', async () => {
        const currentUserId = 'user-current-1111';
        const anonOtherId = 'user-anon-2222';
        const publicOtherId = 'user-public-3333';

        mockRequireAuth.mockResolvedValue({
            user: { id: currentUserId },
            profile: { id: currentUserId, total_xp: 500, leaderboard_visibility: 'public' },
            error: null,
        });

        const mockChain = {
            select: vi.fn().mockReturnThis(),
            in: vi.fn().mockReturnThis(),
            order: vi.fn().mockReturnThis(),
            limit: vi.fn().mockResolvedValue({
                data: [
                    {
                        id: publicOtherId,
                        nombre: 'Ane',
                        apellidos: 'Etxebarria',
                        avatar_url: 'https://example.com/ane.png',
                        total_xp: 1000,
                        current_streak: 5,
                        modules_completed: 4,
                        leaderboard_visibility: 'public',
                    },
                    {
                        id: anonOtherId,
                        nombre: 'Secret',
                        apellidos: 'User',
                        avatar_url: 'https://example.com/secret.png',
                        total_xp: 800,
                        current_streak: 3,
                        modules_completed: 2,
                        leaderboard_visibility: 'anonymous',
                    },
                    {
                        id: 'user-private-4444',
                        nombre: 'Private',
                        apellidos: 'User',
                        avatar_url: null,
                        total_xp: 600,
                        current_streak: 2,
                        modules_completed: 1,
                        leaderboard_visibility: 'private',
                    },
                    {
                        id: 'user-null-5555',
                        nombre: 'NullVis',
                        apellidos: 'User',
                        avatar_url: null,
                        total_xp: 550,
                        current_streak: 1,
                        modules_completed: 1,
                        leaderboard_visibility: null,
                    },
                    {
                        id: 'user-unknown-6666',
                        nombre: 'UnknownVis',
                        apellidos: 'User',
                        avatar_url: null,
                        total_xp: 525,
                        current_streak: 1,
                        modules_completed: 1,
                        leaderboard_visibility: 'friends_only',
                    },
                    {
                        id: currentUserId,
                        nombre: 'Current',
                        apellidos: 'Sailor',
                        avatar_url: null,
                        total_xp: 500,
                        current_streak: 1,
                        modules_completed: 1,
                        leaderboard_visibility: 'anonymous',
                    },
                ],
                error: null,
            }),
        };
        mockFrom.mockReturnValue(mockChain);

        const req = new Request('http://localhost/api/academy/leaderboard');
        const res = await GET(req);
        expect(res.status).toBe(200);
        const body = await res.json();

        expect(body.leaderboard).toHaveLength(3);

        // Public user
        expect(body.leaderboard[0].id).toBe(publicOtherId);
        expect(body.leaderboard[0].nombre).toBe('Ane');

        // Other anonymous user: real UUID must NOT be exposed (null)
        expect(body.leaderboard[1].id).toBeNull();
        expect(body.leaderboard[1].nombre).toBe('Navegante Anónimo');
        expect(body.leaderboard[1].avatar_url).toBeNull();

        // Current user (even if anonymous) keeps is_current_user: true
        expect(body.leaderboard[2].id).toBe(currentUserId);
        expect(body.leaderboard[2].is_current_user).toBe(true);
    });
});
