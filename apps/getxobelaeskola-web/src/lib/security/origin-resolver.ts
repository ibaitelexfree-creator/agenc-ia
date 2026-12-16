/**
 * Origin Resolution Utility for Auth Callbacks
 *
 * Enforces configured/canonical origin in production to prevent Host Header
 * Injection and origin spoofing attacks, while isolating DEVELOP vs PROD
 * environments via NEXT_PUBLIC_APP_URL.
 */

import { assertValidDevelopAppUrl, isDevelopTarget } from '../supabase/env-validation.mjs';

export const CANONICAL_PROD_ORIGIN = 'https://getxobelaeskola.com';

export function normalizeAllowedOrigin(
    rawUrl: string | undefined,
    options: { allowHttpLocalhost: boolean }
): string | null {
    if (!rawUrl || typeof rawUrl !== 'string') {
        return null;
    }

    const trimmed = rawUrl.trim();
    if (!trimmed) {
        return null;
    }

    try {
        const parsed = new URL(trimmed);
        if (parsed.username || parsed.password || parsed.origin === 'null' || !parsed.hostname) {
            return null;
        }

        if (parsed.protocol === 'https:') {
            return parsed.origin;
        }

        if (
            options.allowHttpLocalhost &&
            parsed.protocol === 'http:' &&
            (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
        ) {
            return parsed.origin;
        }

        return null;
    } catch {
        return null;
    }
}

export function getPublicOrigin(request: Request): string {
    const developTarget = isDevelopTarget(process.env);

    // 1. DEVELOP Mode: Fail closed via assertValidDevelopAppUrl.
    //    NEVER fall back to CANONICAL_PROD_ORIGIN and NEVER allow http://localhost in NODE_ENV=production.
    //    Ignores all Host, Origin, X-Forwarded-Host, and X-Forwarded-Proto headers.
    if (developTarget) {
        const valid = assertValidDevelopAppUrl(process.env, {
            requireHttps: process.env.NODE_ENV === 'production',
        });
        return valid.origin;
    }

    // 2. Production Mode (non-develop with NODE_ENV=production):
    //    Accept ONLY a configured https: origin from NEXT_PUBLIC_APP_URL (never http://localhost),
    //    ignoring Host/Origin/X-Forwarded-* headers to prevent header spoofing.
    if (process.env.NODE_ENV === 'production') {
        const configuredOrigin = normalizeAllowedOrigin(process.env.NEXT_PUBLIC_APP_URL, {
            allowHttpLocalhost: false,
        });
        return configuredOrigin || CANONICAL_PROD_ORIGIN;
    }

    // 3. Development / Local Testing: Strict whitelist (localhost:3000, 127.0.0.1:3000)
    const host = request.headers.get('host');
    if (host && (host === 'localhost:3000' || host === '127.0.0.1:3000')) {
        const proto = request.headers.get('x-forwarded-proto');
        const protocol = (proto === 'https' || proto === 'http') ? proto : 'http';
        return `${protocol}://${host}`;
    }

    const configuredDevOrigin = normalizeAllowedOrigin(process.env.NEXT_PUBLIC_APP_URL, {
        allowHttpLocalhost: true,
    });
    if (configuredDevOrigin) {
        return configuredDevOrigin;
    }

    // Fallback for any other environment
    return CANONICAL_PROD_ORIGIN;
}
