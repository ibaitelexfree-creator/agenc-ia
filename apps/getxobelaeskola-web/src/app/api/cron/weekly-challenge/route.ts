import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { timingSafeEqualSecret } from '@/lib/security/validation';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const cronSecret = process.env.CRON_SECRET;
        if (!cronSecret) {
            return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
        }

        const authHeader = request.headers.get('authorization');
        const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

        if (!timingSafeEqualSecret(token, cronSecret)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const supabase = createClient();

        // Call the RPC function to generate the challenge
        const { error } = await supabase.rpc('generate_weekly_challenge');

        if (error) {
            console.error('Error generating weekly challenge:', error);
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            timestamp: new Date().toISOString(),
            message: 'Weekly challenge generation triggered successfully'
        });

    } catch (error: any) {
        console.error('Weekly challenge cron error:', error);
        return NextResponse.json({
            success: false,
            error: error.message || 'Internal Server Error'
        }, { status: 500 });
    }
}
