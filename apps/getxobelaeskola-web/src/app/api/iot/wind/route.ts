import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { timingSafeEqualSecret } from '@/lib/security/validation';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
    try {
        const validKey = process.env.IOT_API_KEY;
        if (!validKey) {
            return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
        }

        const apiKey = request.headers.get('x-api-key');
        if (!timingSafeEqualSecret(apiKey, validKey)) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { sensor_id, speed_knots, direction_deg, gust_knots, battery_level } = body;

        if (
            typeof sensor_id !== 'string' ||
            !sensor_id.trim() ||
            typeof speed_knots !== 'number' ||
            !Number.isFinite(speed_knots) ||
            typeof direction_deg !== 'number' ||
            !Number.isFinite(direction_deg)
        ) {
            return NextResponse.json(
                { error: 'Invalid or missing required fields: sensor_id, speed_knots, direction_deg' },
                { status: 400 }
            );
        }

        const supabase = createAdminClient() as any;

        const { error } = await supabase
            .from('iot_wind_readings')
            .insert({
                sensor_id,
                speed_knots,
                direction_deg,
                gust_knots,
                battery_level
            });

        if (error) {
            console.error('Database Error:', error);
            return NextResponse.json(
                { error: 'Failed to insert data' },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
