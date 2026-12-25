import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from './route';

const mockGetUser = vi.fn();
const mockRpc = vi.fn();

vi.mock('@/lib/supabase/server', () => ({
    createClient: async () => ({
        auth: {
            getUser: mockGetUser,
        },
        rpc: mockRpc,
    }),
}));

describe('GET /api/student/leaderboard', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('returns 401 when unauthenticated', async () => {
        mockGetUser.mockResolvedValue({ data: { user: null }, error: { message: 'No session' } });
        const res = await GET();
        expect(res.status).toBe(401);
    });

    it('masks non-public user UUIDs and personal fields while preserving public and current user', async () => {
        const currentUserId = 'student-current-1111';
        const anonOtherId = 'student-anon-2222';
        const publicOtherId = 'student-public-3333';

        mockGetUser.mockResolvedValue({
            data: { user: { id: currentUserId } },
            error: null,
        });

        mockRpc.mockResolvedValue({
            data: [
                {
                    id: publicOtherId,
                    nombre: 'Jon',
                    apellidos: 'Agirre',
                    avatar_url: 'https://example.com/jon.png',
                    public_profile: true,
                    leaderboard_visibility: 'public',
                    total_xp: 900,
                },
                {
                    id: anonOtherId,
                    nombre: 'Hidden',
                    apellidos: 'Person',
                    avatar_url: 'https://example.com/hidden.png',
                    public_profile: false,
                    leaderboard_visibility: 'anonymous',
                    total_xp: 700,
                },
                {
                    id: 'student-private-4444',
                    nombre: 'Private',
                    apellidos: 'Person',
                    avatar_url: null,
                    public_profile: false,
                    leaderboard_visibility: 'private',
                    total_xp: 600,
                },
                {
                    id: 'student-null-5555',
                    nombre: 'NullVis',
                    apellidos: 'Person',
                    avatar_url: null,
                    public_profile: false,
                    leaderboard_visibility: null,
                    total_xp: 550,
                },
                {
                    id: 'student-unknown-6666',
                    nombre: 'UnknownVis',
                    apellidos: 'Person',
                    avatar_url: null,
                    public_profile: false,
                    leaderboard_visibility: 'unrecognized',
                    total_xp: 525,
                },
                {
                    id: currentUserId,
                    nombre: 'Me',
                    apellidos: 'Myself',
                    avatar_url: null,
                    public_profile: false,
                    leaderboard_visibility: 'private',
                    total_xp: 400,
                },
            ],
            error: null,
        });

        const res = await GET();
        expect(res.status).toBe(200);
        const body = await res.json();

        expect(body.leaderboard).toHaveLength(3);

        // Public user
        expect(body.leaderboard[0].id).toBe(publicOtherId);
        expect(body.leaderboard[0].nombre).toBe('Jon');

        // Other non-public user: real UUID must NOT be exposed (null)
        expect(body.leaderboard[1].id).toBeNull();
        expect(body.leaderboard[1].nombre).toBeNull();
        expect(body.leaderboard[1].apellidos).toBeNull();
        expect(body.leaderboard[1].avatar_url).toBeNull();

        // Current user
        expect(body.leaderboard[2].id).toBe(currentUserId);
        expect(body.leaderboard[2].nombre).toBe('Me');
    });
});
