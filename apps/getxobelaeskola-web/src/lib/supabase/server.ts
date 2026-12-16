import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '../../types/supabase'
import { assertValidDevelopSupabaseEnv, isDevelopTarget } from './env-validation.mjs'

export function createClient() {
    const isTestEnv = Boolean(process.env.VITEST) || process.env.NODE_ENV === 'test';
    let url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    let key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (isDevelopTarget(process.env) && !isTestEnv) {
        const valid = assertValidDevelopSupabaseEnv(process.env);
        url = valid.url;
        key = valid.anonKey;
    } else if (!url || !key || url.includes('placeholder')) {
        console.warn('Supabase keys missing or invalid. Using mock client for build.');
        // Return a mock-ish client that doesn't actually hit the network violently
        return createServerClient<Database>(
            url || 'https://placeholder.supabase.co',
            key || 'placeholder',
            {
                cookies: {
                    getAll() { return [] },
                    setAll() { },
                },
            }
        );
    }

    let cookieStore;
    try {
        cookieStore = cookies();
    } catch {
        // Fallback for static generation / build time
        return createServerClient<Database>(url, key, {
            cookies: {
                getAll() { return [] },
                setAll() { },
            },
        });
    }

    return createServerClient<Database>(url, key, {
        cookies: {
            getAll() {
                return cookieStore.getAll()
            },
            setAll(cookiesToSet) {
                try {
                    cookiesToSet.forEach(({ name, value, options }) =>
                        cookieStore.set(name, value, options)
                    )
                } catch {
                    // The `setAll` method was called from a Server Component.
                }
            },
        },
    })
}
