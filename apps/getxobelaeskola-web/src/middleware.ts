import createMiddleware from 'next-intl/middleware';
import { createServerClient } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';
import { assertValidDevelopSupabaseEnv, isDevelopTarget } from './lib/supabase/env-validation.mjs';

const intlMiddleware = createMiddleware({
    locales: ['es', 'eu', 'en', 'fr'],
    defaultLocale: 'es',
    localePrefix: 'always'
});

export default async function middleware(request: NextRequest) {
    const isApi = request.nextUrl.pathname.startsWith('/api');
    const isAuthConfirm = request.nextUrl.pathname === '/auth/confirm';
    let response: NextResponse;

    // 1. Determine base response
    if (isApi || isAuthConfirm) {
        // API routes and /auth/confirm don't use next-intl locale prefixes
        response = NextResponse.next();
    } else {
        // Run next-intl middleware for pages
        response = intlMiddleware(request);
    }

    // If it's a redirect, return it immediately
    if (response.status === 307 || response.status === 308) {
        return response;
    }

    // Bypass database auth session queries for public static landing pages to maximize TTFB and LCP speed
    const pathname = request.nextUrl.pathname;
    const isPublicStatic = 
        pathname === '/' ||
        pathname === '/es' || pathname === '/es/' ||
        pathname === '/en' || pathname === '/en/' ||
        pathname === '/eu' || pathname === '/eu/' ||
        pathname === '/fr' || pathname === '/fr/';

    if (isPublicStatic) {
        return response;
    }

    // 2. Supabase session logic
    // Read env via literal static property accesses for Next.js Edge Runtime bundling.
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const runtimeEnv = {
        APP_ENV: process.env.APP_ENV,
        DEPLOY_ENV: process.env.DEPLOY_ENV,
        NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
        NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
        NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
        NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseAnonKey,
        NODE_ENV: process.env.NODE_ENV,
        VITEST: process.env.VITEST,
    };
    const isTestEnv = Boolean(runtimeEnv.VITEST) || runtimeEnv.NODE_ENV === 'test';

    let validatedSupabaseUrl = supabaseUrl;
    let validatedSupabaseAnonKey = supabaseAnonKey;

    if (isDevelopTarget(runtimeEnv) && !isTestEnv) {
        const valid = assertValidDevelopSupabaseEnv(runtimeEnv);
        validatedSupabaseUrl = valid.url;
        validatedSupabaseAnonKey = valid.anonKey;
    } else if (!validatedSupabaseUrl || !validatedSupabaseAnonKey) {
        console.error('CRITICAL ERROR: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is missing in middleware.');
        // Return response without Supabase session logic to avoid crash, but log error
        return response;
    }

    const supabase = createServerClient(
        validatedSupabaseUrl,
        validatedSupabaseAnonKey,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) => {
                        request.cookies.set(name, value);
                    });
                    cookiesToSet.forEach(({ name, value, options }) => {
                        response.cookies.set(name, value, options);
                    });
                },
            },
        }
    );

    let user: any = null;
    try {
        const { data } = await supabase.auth.getUser();
        user = data.user;
    } catch (e) {
        // Ignore auth errors during middleware (e.g. if Supabase is unreachable)
        console.error('Middleware auth check failed:', e);
    }

    // 3. Token Metering Logic (Identify Tenant)
    // Try to get tenant from header (e.g. API Gateway) or fallback to authenticated user
    let tenantId = request.headers.get('x-tenant-id');
    if (!tenantId && user) {
        tenantId = user.id;
    }

    // If we identified a tenant for an API route, inject it into request headers
    if (isApi && tenantId) {
        const requestHeaders = new Headers(request.headers);
        requestHeaders.set('x-metering-tenant-id', tenantId);

        // Create a new response with the modified request headers
        const newResponse = NextResponse.next({
            request: {
                headers: requestHeaders,
            },
        });

        // Copy cookies from the original response (which might contain auth session updates)
        response.cookies.getAll().forEach((cookie) => {
            newResponse.cookies.set(cookie);
        });

        // Copy response headers
        response.headers.forEach((value, key) => {
            newResponse.headers.set(key, value);
        });

        return newResponse;
    }

    return response;
}

export const config = {
    // Include API routes to support metering logic
    matcher: ['/((?!_next|_vercel|.*\\..*).*)']
};
