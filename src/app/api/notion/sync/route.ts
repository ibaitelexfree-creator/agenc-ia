
import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import crypto from 'crypto';
import path from 'path';

function safeCompare(a: string, b: string): boolean {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: Request) {
    const expectedSecret = process.env.NOTION_SYNC_SECRET?.trim();
    if (!expectedSecret) {
        return NextResponse.json(
            { error: 'Server misconfiguration: NOTION_SYNC_SECRET is not set' },
            { status: 500 }
        );
    }

    const { searchParams } = new URL(req.url);
    const secret = searchParams.get('secret');
    const mode = searchParams.get('mode') || 'pull'; // 'pull' or 'push'
    const table = searchParams.get('table');

    if (!secret || !safeCompare(secret, expectedSecret)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const scriptPath = path.join(process.cwd(), 'scripts', 'supabase-notion-bridge.js');

        // We run it as a background process to avoid timing out the request
        const command = `node ${scriptPath} ${mode} ${table || ''}`;

        console.log(`Executing sync command: ${command}`);

        exec(command, {
            env: {
                ...process.env,
                // Ensure env vars are passed if not already in process.env
                SUPABASE_URL: process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
                SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
                NOTION_TOKEN: process.env.NOTION_TOKEN
            },
            windowsHide: true
        }, (error, stdout, stderr) => {
            if (error) {
                console.error(`Sync script error: ${error.message}`);
                return;
            }
            if (stderr) {
                console.error(`Sync script stderr: ${stderr}`);
                return;
            }
            console.log(`Sync script output: ${stdout}`);
        });

        return NextResponse.json({ message: 'Sync started successfully', mode });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
