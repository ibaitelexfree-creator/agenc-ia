import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { processScheduledNewsletters } from '@/lib/services/newsletter';
import { timingSafeEqualSecret } from '@/lib/security/validation';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
    try {
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
        const cronSecret = process.env.CRON_SECRET;
        const isCron = Boolean(cronSecret && timingSafeEqualSecret(token, cronSecret));

        let isAdmin = false;

        if (!isCron) {
            try {
                const supabase = await createClient();
                const { data: { user } } = await supabase.auth.getUser();

                if (user) {
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('rol')
                        .eq('id', user.id)
                        .single();
                    isAdmin = profile?.rol === 'admin';
                }
            } catch {
                // No session
            }
        }

        if (!isCron && !isAdmin) {
            return NextResponse.json({ error: 'Acceso no autorizado' }, { status: 401 });
        }

        const result = await processScheduledNewsletters();

        return NextResponse.json({
            ...result,
            timestamp: new Date().toISOString()
        });
    } catch (error: any) {
        console.error('Process Newsletters Cron Error:', error);
        return NextResponse.json({
            success: false,
            error: error.message || 'Error interno del servidor'
        }, { status: 500 });
    }
}

export async function GET(request: Request) {
    return POST(request);
}
