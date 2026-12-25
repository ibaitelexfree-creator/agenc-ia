import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-guard';
import { withCors, corsHeaders } from '@/lib/api-headers';
import { sanitizePublicAvatarUrl } from '@/lib/security/privacy-sanitizer';

export const dynamic = 'force-dynamic';

export async function OPTIONS(request: Request) {
    const headers = corsHeaders(request);
    return new NextResponse(null, {
        status: 204,
        headers
    });
}

export async function GET(request: Request) {
    try {
        const { user, profile, error } = await requireAuth();
        if (error || !user) {
            return withCors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }), request);
        }

        const supabase = createClient();

        // Fetch top 50 users for the leaderboard (fail closed: only public or anonymous)
        const { data: topUsers, error: dbError } = await supabase
            .from('profiles')
            .select('id, nombre, apellidos, avatar_url, xp, total_xp, current_streak, modules_completed, leaderboard_visibility')
            .in('leaderboard_visibility', ['public', 'anonymous'])
            .order('total_xp', { ascending: false })
            .limit(50);

        if (dbError) {
            console.error('Leaderboard error:', dbError);
            return withCors(NextResponse.json({ error: 'Error loading leaderboard' }, { status: 500 }), request);
        }

        // Process users (fail closed on NULL/unknown visibility, mask anonymous, never expose real UUIDs for other anonymous users)
        const leaderboard = (topUsers || [])
            .filter((p) => p.leaderboard_visibility === 'public' || p.leaderboard_visibility === 'anonymous')
            .map((p, index) => {
            const isCurrentUser = p.id === user.id;
            if (p.leaderboard_visibility === 'anonymous') {
                return {
                    id: isCurrentUser ? p.id : null,
                    rank: index + 1,
                    nombre: 'Navegante Anónimo',
                    apellidos: '',
                    avatar_url: null,
                    total_xp: p.total_xp,
                    current_streak: p.current_streak,
                    modules_completed: p.modules_completed || 0,
                    is_current_user: isCurrentUser
                };
            }
            return {
                id: p.id,
                rank: index + 1,
                nombre: p.nombre,
                apellidos: p.apellidos,
                avatar_url: sanitizePublicAvatarUrl(p.avatar_url),
                total_xp: p.total_xp,
                current_streak: p.current_streak,
                modules_completed: p.modules_completed || 0,
                is_current_user: isCurrentUser
            };
        });

        // Get current user stats if not in top 50
        let currentUserStats = leaderboard.find(u => u.is_current_user);

        if (!currentUserStats) {
            // Find rank: Count users with more XP
            const { count, error: rankError } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true })
                .gt('total_xp', profile?.total_xp || 0);

            if (!rankError) {
                 currentUserStats = {
                    id: user.id,
                    rank: (count || 0) + 1,
                    nombre: profile?.nombre || '',
                    apellidos: profile?.apellidos || '',
                    avatar_url: sanitizePublicAvatarUrl(profile?.avatar_url),
                    total_xp: profile?.total_xp || 0,
                    current_streak: profile?.current_streak || 0,
                    modules_completed: profile?.modules_completed || 0,
                    is_current_user: true
                 };
            }
        }

        return withCors(NextResponse.json({
            leaderboard,
            currentUser: currentUserStats,
            visibility: profile?.leaderboard_visibility || 'private'
        }), request);

    } catch (err) {
        console.error('Internal Server Error:', err);
        return withCors(NextResponse.json({ error: 'Internal Server Error' }, { status: 500 }), request);
    }
}
