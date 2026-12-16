import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '../../types/supabase'
import { assertValidDevelopSupabaseEnv, isDevelopTarget } from './env-validation.mjs'

let supabaseBrowserClient: ReturnType<typeof createBrowserClient<Database>> | null = null;

export function createClient() {
    if (supabaseBrowserClient) return supabaseBrowserClient;

    const appEnv = process.env.NEXT_PUBLIC_APP_ENV;
    const serverAppEnv = typeof window === 'undefined' ? process.env.APP_ENV : undefined;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const isTestEnv =
        process.env.NODE_ENV === 'test' ||
        (typeof process !== 'undefined' && Boolean(process.env.VITEST));

    const developTarget = isDevelopTarget({
        APP_ENV: serverAppEnv,
        NEXT_PUBLIC_APP_ENV: appEnv,
        NEXT_PUBLIC_APP_URL: appUrl,
    });

    if (developTarget && !isTestEnv) {
        const valid = assertValidDevelopSupabaseEnv({
            APP_ENV: serverAppEnv,
            NEXT_PUBLIC_APP_ENV: appEnv,
            NEXT_PUBLIC_APP_URL: appUrl,
            NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
            NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseAnonKey,
        });
        supabaseBrowserClient = createBrowserClient<Database>(valid.url, valid.anonKey);
        return supabaseBrowserClient;
    }

    supabaseBrowserClient = createBrowserClient<Database>(
        supabaseUrl || 'https://placeholder.supabase.co',
        supabaseAnonKey || 'placeholder'
    );

    return supabaseBrowserClient;
}
