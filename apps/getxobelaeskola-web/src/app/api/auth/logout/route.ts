import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { getPublicOrigin } from '../../../../lib/security/origin-resolver';

export async function POST(request: Request) {
    let origin: string;
    try {
        origin = getPublicOrigin(request);
    } catch (err) {
        console.error('Failed to resolve public origin in auth logout:', err);
        return NextResponse.json(
            { error: 'Invalid OAuth origin configuration for DEVELOP environment.' },
            { status: 500, headers: { 'Cache-Control': 'no-store' } }
        );
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { searchParams } = new URL(request.url);
    const locale = searchParams.get('locale') || 'es';

    const response = NextResponse.json({ success: true, redirect: `/${locale}/auth/login` });
    response.cookies.set('gbe_has_session', '', {
        path: '/',
        maxAge: 0,
        sameSite: 'lax',
        httpOnly: false,
        secure: origin.startsWith('https://'),
    });
    return response;
}
