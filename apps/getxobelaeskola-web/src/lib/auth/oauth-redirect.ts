import {
    isDevelopTarget,
    isProductionAppOrigin,
    validateDevelopAppUrl,
} from '../supabase/env-validation.mjs';
import { CANONICAL_PROD_ORIGIN } from '../security/origin-resolver';

export interface ResolveClientAppUrlOptions {
    protocol?: string;
    hostname?: string;
    origin?: string;
    configuredAppUrl?: string;
    isDevelop?: boolean;
}

export interface BuildAuthCallbackUrlOptions extends ResolveClientAppUrlOptions {
    nextPath?: string;
    appUrl?: string;
}

export function isLocalhostHostname(hostname: string | undefined | null): boolean {
    if (!hostname || typeof hostname !== 'string') {
        return false;
    }
    const normalized = hostname.trim().toLowerCase();
    return normalized === 'localhost' || normalized === '127.0.0.1' || normalized === '[::1]';
}

function normalizeHttpOrigin(rawUrl: string | undefined | null): string | null {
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
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed.origin;
        }
        return null;
    } catch {
        return null;
    }
}

function readClientOAuthEnv(options?: ResolveClientAppUrlOptions) {
    // Read NEXT_PUBLIC_* via literal static property accesses for Webpack DefinePlugin compatibility.
    const envAppUrl = process.env.NEXT_PUBLIC_APP_URL;
    const envAppEnv = process.env.NEXT_PUBLIC_APP_ENV;
    const envSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    const envNodeEnv = process.env.NODE_ENV;
    const envServerAppEnv = typeof window === 'undefined' ? process.env.APP_ENV : undefined;

    const configuredAppUrl =
        options?.configuredAppUrl !== undefined ? options.configuredAppUrl : envAppUrl;

    const isDevelop =
        options?.isDevelop !== undefined
            ? options.isDevelop
            : isDevelopTarget({
                  APP_ENV: envServerAppEnv,
                  NEXT_PUBLIC_APP_ENV: envAppEnv,
                  NEXT_PUBLIC_APP_URL: configuredAppUrl || envAppUrl,
              });

    return {
        envSiteUrl,
        envNodeEnv,
        configuredAppUrl,
        isDevelop,
    };
}

export function resolveClientAppUrl(options?: ResolveClientAppUrlOptions): string {
    const { envSiteUrl, envNodeEnv, configuredAppUrl, isDevelop } = readClientOAuthEnv(options);

    const hasWindow = typeof window !== 'undefined' && typeof window.location !== 'undefined';
    const anyLocationOverride =
        options?.protocol !== undefined ||
        options?.hostname !== undefined ||
        options?.origin !== undefined;

    let protocol = '';
    let hostname = '';
    let origin = '';

    if (!anyLocationOverride) {
        protocol = hasWindow ? window.location.protocol : '';
        hostname = hasWindow ? window.location.hostname : '';
        origin = hasWindow ? window.location.origin : '';
    } else {
        const parsedOrigin =
            options?.origin && options.origin !== 'null' ? normalizeHttpOrigin(options.origin) : null;
        let parsedUrl: URL | null = null;
        if (parsedOrigin) {
            try {
                parsedUrl = new URL(parsedOrigin);
            } catch {
                parsedUrl = null;
            }
        }

        protocol = options?.protocol ?? parsedUrl?.protocol ?? (hasWindow ? window.location.protocol : '');
        hostname = options?.hostname ?? parsedUrl?.hostname ?? (hasWindow && !options?.origin ? window.location.hostname : '');

        if (options?.origin !== undefined) {
            origin = options.origin;
        } else if ((protocol === 'http:' || protocol === 'https:') && hostname) {
            origin = `${protocol}//${hostname}`;
        }
    }

    const normalizedOrigin = origin && origin !== 'null' ? normalizeHttpOrigin(origin) : null;
    const isProductionRuntime = envNodeEnv === 'production';

    if (isDevelop) {
        // Ordering invariant: validate configuredAppUrl BEFORE localhost short-circuit.
        const res = validateDevelopAppUrl(
            {
                NEXT_PUBLIC_APP_URL: configuredAppUrl,
                NODE_ENV: envNodeEnv,
            },
            {
                requireHttps: isProductionRuntime,
            }
        );

        if (!res.ok) {
            const isMissingOrEmpty =
                typeof configuredAppUrl !== 'string' || configuredAppUrl.trim().length === 0;
            if (isMissingOrEmpty) {
                if (protocol === 'capacitor:' || protocol === 'file:') {
                    throw new Error(
                        '[DEVELOP OAUTH ISOLATION] NEXT_PUBLIC_APP_URL is required in DEVELOP Capacitor environment'
                    );
                }
                throw new Error(
                    '[DEVELOP OAUTH ISOLATION] NEXT_PUBLIC_APP_URL is required in DEVELOP environment'
                );
            }
            throw new Error(`[DEVELOP OAUTH ISOLATION] ${res.errors.join(' ')}`);
        }

        // Capacitor / native webview: always use validated DEVELOP origin
        if (protocol === 'capacitor:' || protocol === 'file:') {
            return res.origin;
        }

        // Localhost development (only when NOT NODE_ENV=production)
        if (
            !isProductionRuntime &&
            isLocalhostHostname(hostname) &&
            (protocol === 'http:' || protocol === 'https:') &&
            normalizedOrigin
        ) {
            return normalizedOrigin;
        }

        // Standard web browser: reject production origins and non-HTTPS in NODE_ENV=production
        if ((protocol === 'http:' || protocol === 'https:') && normalizedOrigin) {
            if (isProductionAppOrigin(normalizedOrigin)) {
                throw new Error(
                    '[DEVELOP OAUTH ISOLATION] Refusing production browser origin in DEVELOP mode'
                );
            }
            if (isProductionRuntime && new URL(normalizedOrigin).protocol !== 'https:') {
                throw new Error(
                    '[DEVELOP OAUTH ISOLATION] Refusing non-HTTPS browser origin in DEVELOP production mode'
                );
            }
            return normalizedOrigin;
        }

        // Non-browser / SSR fallback: validated DEVELOP origin only (never prod/site fallback)
        return res.origin;
    }

    // Non-DEVELOP (LOCAL & PRODUCTION) behavior preserved:
    // 1. Localhost development (exact hostname equality, never .includes('localhost'))
    if (isLocalhostHostname(hostname) && (protocol === 'http:' || protocol === 'https:') && normalizedOrigin) {
        return normalizedOrigin;
    }

    // 2. Capacitor / native webview
    if (protocol === 'capacitor:' || protocol === 'file:') {
        const normalizedConfigured = normalizeHttpOrigin(configuredAppUrl);
        if (normalizedConfigured) {
            return normalizedConfigured;
        }
        return normalizeHttpOrigin(envSiteUrl) || CANONICAL_PROD_ORIGIN;
    }

    // 3. Standard web browser (keep same-origin for PKCE & /api/auth/callback)
    if ((protocol === 'http:' || protocol === 'https:') && normalizedOrigin) {
        return normalizedOrigin;
    }

    // 4. Non-browser / SSR fallback
    const normalizedConfigured = normalizeHttpOrigin(configuredAppUrl);
    if (normalizedConfigured) {
        return normalizedConfigured;
    }
    return normalizeHttpOrigin(envSiteUrl) || CANONICAL_PROD_ORIGIN;
}

export function buildAuthCallbackUrl(options?: BuildAuthCallbackUrlOptions): string {
    let baseUrl: string;

    if (options?.appUrl !== undefined) {
        const normalized = normalizeHttpOrigin(options.appUrl);
        if (!normalized) {
            throw new Error('Invalid appUrl for OAuth callback');
        }

        const { envNodeEnv, isDevelop } = readClientOAuthEnv(options);
        if (isDevelop) {
            if (isProductionAppOrigin(normalized)) {
                throw new Error(
                    '[DEVELOP OAUTH ISOLATION] Refusing production appUrl in DEVELOP mode'
                );
            }
            if (envNodeEnv === 'production' && new URL(normalized).protocol !== 'https:') {
                throw new Error(
                    '[DEVELOP OAUTH ISOLATION] Refusing non-HTTPS appUrl in DEVELOP production mode'
                );
            }
        }

        baseUrl = normalized;
    } else {
        baseUrl = resolveClientAppUrl(options);
    }

    if (options?.nextPath) {
        return `${baseUrl}/api/auth/callback?next=${encodeURIComponent(options.nextPath)}`;
    }
    return `${baseUrl}/api/auth/callback`;
}

export function buildRedirectCookieOptions(
    hostname: string,
    protocol: string
): { secure: boolean; domainAttr: string } {
    const secure = protocol === 'https:';
    const trimmedHost = (hostname || '').trim().toLowerCase();

    if (
        !trimmedHost ||
        isLocalhostHostname(trimmedHost) ||
        trimmedHost.includes(':') ||
        /^[0-9.]+$/.test(trimmedHost)
    ) {
        return { secure, domainAttr: '' };
    }

    const domainParts = trimmedHost.split('.').filter(Boolean);
    if (domainParts.length <= 2) {
        return { secure, domainAttr: '' };
    }

    const rootDomain = domainParts.slice(-2).join('.');
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(rootDomain)) {
        return { secure, domainAttr: '' };
    }

    return {
        secure,
        domainAttr: `; domain=.${rootDomain}`,
    };
}
