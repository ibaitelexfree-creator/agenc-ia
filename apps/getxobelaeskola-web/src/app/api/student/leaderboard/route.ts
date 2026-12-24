import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { sanitizePublicAvatarUrl } from '@/lib/security/privacy-sanitizer';

export const dynamic = 'force-dynamic';

interface LeaderboardEntry {
    id: string | null;
    nombre: string | null;
    apellidos: string | null;
    avatar_url: string | null;
    total_xp: number;
    current_streak: number;
    modules_completed: number;
    public_profile?: boolean;
    leaderboard_visibility: string | null;
}

export async function GET() {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data: leaderboard, error } = await supabase.rpc('get_leaderboard', { limit_count: 50 });

        if (error) {
            console.error('Error fetching leaderboard:', error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        // Fail closed: exclude private, NULL, or unknown visibility unless caller is the owner.
        // Mask anonymous profiles server-side (no real UUIDs) and sanitize avatar_url.
        const maskedLeaderboard = ((leaderboard || []) as LeaderboardEntry[])
            .filter((entry) =>
                entry.leaderboard_visibility === 'public' ||
                entry.leaderboard_visibility === 'anonymous' ||
                entry.id === user.id
            )
            .map((entry) => {
                const isCurrentUser = entry.id === user.id;
                const isPublic = entry.public_profile === true && entry.leaderboard_visibility === 'public';
                if (!isPublic && !isCurrentUser) {
                    return {
                        ...entry,
                        id: null,
                        nombre: null,
                        apellidos: null,
                        avatar_url: null
                    };
                }
                return {
                    ...entry,
                    avatar_url: sanitizePublicAvatarUrl(entry.avatar_url)
                };
            });

        return NextResponse.json({
            leaderboard: maskedLeaderboard,
            currentUserId: user.id
        });

    } catch (error: unknown) {
        console.error('CRITICAL: Error fetching leaderboard:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
