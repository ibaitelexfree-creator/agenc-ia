export const FORBIDDEN_PROD_SUPABASE_REF = 'xbledhifomblirxurtyv';

export const FORBIDDEN_PROD_APP_HOSTS = Object.freeze([
    'getxobelaeskola.com',
    'www.getxobelaeskola.com',
    'getxobelaeskola.cloud',
    'www.getxobelaeskola.cloud',
]);

/**
 * Checks whether a hostname belongs to a forbidden production application host.
 * Strips trailing dots (FQDN form) before checking so `getxobelaeskola.com.` cannot bypass.
 * Excludes `develop.*` hosts (e.g., `develop.getxobelaeskola.cloud`, `develop.controlmanager.cloud`).
 *
 * @param {unknown} hostname
 * @returns {boolean}
 */
export function isProductionAppHost(hostname) {
    if (typeof hostname !== 'string') {
        return false;
    }

    const normalized = hostname.trim().toLowerCase().replace(/\.+$/, '');
    if (!normalized || normalized.startsWith('develop.')) {
        return false;
    }

    if (FORBIDDEN_PROD_APP_HOSTS.includes(normalized)) {
        return true;
    }

    return normalized.endsWith('.getxobelaeskola.com');
}

/**
 * Checks whether a raw URL string resolves to a forbidden production application origin.
 *
 * @param {unknown} rawUrl
 * @returns {boolean}
 */
export function isProductionAppOrigin(rawUrl) {
    if (typeof rawUrl !== 'string') {
        return false;
    }

    const trimmed = rawUrl.trim();
    if (!trimmed) {
        return false;
    }

    try {
        const parsed = new URL(trimmed);
        return isProductionAppHost(parsed.hostname);
    } catch {
        return false;
    }
}

/**
 * Validates `NEXT_PUBLIC_APP_URL` for DEVELOP builds and runtimes without throwing or exposing secrets.
 *
 * @param {Record<string, string | undefined>} [env]
 * @param {{ requireHttps?: boolean }} [options]
 * @returns {{ ok: true; origin: string; url: string } | { ok: false; errors: string[] }}
 */
export function validateDevelopAppUrl(env = process.env, options = {}) {
    const source = env && typeof env === 'object' ? env : {};
    const requireHttps =
        typeof options?.requireHttps === 'boolean'
            ? options.requireHttps
            : String(source.NODE_ENV ?? '').trim().toLowerCase() === 'production';

    const errors = [];
    const rawAppUrl = typeof source.NEXT_PUBLIC_APP_URL === 'string'
        ? source.NEXT_PUBLIC_APP_URL.trim()
        : '';

    if (!rawAppUrl) {
        errors.push('NEXT_PUBLIC_APP_URL is missing or empty.');
        return { ok: false, errors };
    }

    let parsed;
    try {
        parsed = new URL(rawAppUrl);
    } catch {
        errors.push('NEXT_PUBLIC_APP_URL is not a valid URL.');
        return { ok: false, errors };
    }

    if (parsed.username !== '' || parsed.password !== '' || parsed.origin === 'null' || !parsed.hostname) {
        errors.push('NEXT_PUBLIC_APP_URL must not contain credentials or have a null/missing origin.');
    }

    const normalizedHost = parsed.hostname.trim().toLowerCase().replace(/\.+$/, '');
    if (isProductionAppHost(normalizedHost)) {
        errors.push(
            `Forbidden production host '${normalizedHost}' detected in NEXT_PUBLIC_APP_URL for DEVELOP.`
        );
    }

    const isLocalhost =
        normalizedHost === 'localhost' ||
        normalizedHost === '127.0.0.1' ||
        normalizedHost === '[::1]';

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        errors.push('NEXT_PUBLIC_APP_URL must use an https: (or http://localhost in non-production) protocol.');
    } else if (parsed.protocol === 'http:') {
        if (requireHttps) {
            errors.push('NEXT_PUBLIC_APP_URL must use https:// when NODE_ENV=production or requireHttps=true in DEVELOP.');
        } else if (!isLocalhost) {
            errors.push('NEXT_PUBLIC_APP_URL must use https:// for non-localhost DEVELOP origins.');
        }
    }

    if (errors.length > 0) {
        return { ok: false, errors };
    }

    return {
        ok: true,
        origin: parsed.origin,
        url: parsed.origin,
    };
}

/**
 * Asserts valid DEVELOP `NEXT_PUBLIC_APP_URL` configuration and throws a descriptive error on failure.
 *
 * @param {Record<string, string | undefined>} [env]
 * @param {{ requireHttps?: boolean }} [options]
 * @returns {{ origin: string; url: string }}
 */
export function assertValidDevelopAppUrl(env = process.env, options = {}) {
    const res = validateDevelopAppUrl(env, options);
    if (!res.ok) {
        throw new Error(`[DEVELOP OAUTH ISOLATION] ${res.errors.join(' ')}`);
    }
    return {
        origin: res.origin,
        url: res.url,
    };
}

const DEVELOP_ENV_KEYS = [
    'APP_ENV',
    'DEPLOY_ENV',
    'NEXT_PUBLIC_APP_ENV',
    'GITHUB_REF_NAME',
    'VERCEL_GIT_COMMIT_REF',
];

/**
 * Determines whether the provided environment targets the DEVELOP deployment/build.
 * Client callers MUST pass a plain object constructed via literal static `process.env.NEXT_PUBLIC_*` reads.
 *
 * @param {Record<string, string | undefined>} [env]
 * @returns {boolean}
 */
export function isDevelopTarget(env = process.env) {
    const source = env && typeof env === 'object' ? env : {};

    for (const key of DEVELOP_ENV_KEYS) {
        const raw = source[key];
        if (typeof raw === 'string' && raw.trim().toLowerCase() === 'develop') {
            return true;
        }
    }

    const appUrl = source.NEXT_PUBLIC_APP_URL;
    if (typeof appUrl === 'string' && appUrl.trim().length > 0) {
        try {
            const parsed = new URL(appUrl.trim());
            if (parsed.hostname.toLowerCase().startsWith('develop.')) {
                return true;
            }
        } catch {
            // Ignore malformed URLs here; URL validation catches invalid URLs separately.
        }
    }

    return false;
}

/**
 * Extracts and normalizes the `<project-ref>` from an HTTPS `https://<project-ref>.supabase.co` URL.
 * Rejects placeholders, non-HTTPS protocols, credentials, ports, query/hash, or non-root paths.
 *
 * @param {unknown} supabaseUrl
 * @returns {string | null}
 */
export function extractSupabaseProjectRef(supabaseUrl) {
    if (typeof supabaseUrl !== 'string') {
        return null;
    }

    const trimmed = supabaseUrl.trim();
    if (!trimmed || trimmed.toLowerCase().includes('placeholder')) {
        return null;
    }

    let parsed;
    try {
        parsed = new URL(trimmed);
    } catch {
        return null;
    }

    if (
        parsed.protocol !== 'https:' ||
        parsed.username !== '' ||
        parsed.password !== '' ||
        parsed.port !== '' ||
        parsed.search !== '' ||
        parsed.hash !== '' ||
        (parsed.pathname !== '' && parsed.pathname !== '/')
    ) {
        return null;
    }

    const match = /^([a-z0-9-]+)\.supabase\.co$/i.exec(parsed.hostname);
    if (!match) {
        return null;
    }

    return match[1].toLowerCase();
}

/**
 * Decodes the JSON payload object of a JWT without logging or exposing the token.
 * Safe in both Node.js (Buffer) and browser runtimes (atob + TextDecoder).
 *
 * @param {unknown} token
 * @returns {Record<string, unknown> | null}
 */
export function decodeSupabaseJwtPayload(token) {
    if (typeof token !== 'string') {
        return null;
    }

    const trimmed = token.trim();
    if (!trimmed) {
        return null;
    }

    const parts = trimmed.split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
        return null;
    }

    const b64url = parts[1];
    if (!/^[A-Za-z0-9_-]+$/.test(b64url)) {
        return null;
    }

    let jsonText;
    try {
        if (typeof Buffer !== 'undefined') {
            jsonText = Buffer.from(b64url, 'base64url').toString('utf8');
        } else if (typeof atob === 'function' && typeof TextDecoder !== 'undefined') {
            const base64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
            const padLen = (4 - (base64.length % 4)) % 4;
            const padded = base64 + '='.repeat(padLen);
            const binary = atob(padded);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i += 1) {
                bytes[i] = binary.charCodeAt(i);
            }
            jsonText = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
        } else {
            return null;
        }

        const parsed = JSON.parse(jsonText);
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return null;
        }
        return parsed;
    } catch {
        return null;
    }
}

/**
 * Validates Supabase environment variables for DEVELOP without throwing or exposing secrets.
 *
 * @param {Record<string, string | undefined>} [env]
 * @returns {{ ok: true; url: string; anonKey: string; projectRef: string } | { ok: false; errors: string[] }}
 */
export function validateDevelopSupabaseEnv(env = process.env) {
    const source = env && typeof env === 'object' ? env : {};
    const errors = [];

    const url = typeof source.NEXT_PUBLIC_SUPABASE_URL === 'string'
        ? source.NEXT_PUBLIC_SUPABASE_URL.trim()
        : '';
    const anonKey = typeof source.NEXT_PUBLIC_SUPABASE_ANON_KEY === 'string'
        ? source.NEXT_PUBLIC_SUPABASE_ANON_KEY.trim()
        : '';

    let urlRef = null;
    if (!url || url.toLowerCase().includes('placeholder')) {
        errors.push('NEXT_PUBLIC_SUPABASE_URL is missing, empty, or placeholder.');
    } else {
        urlRef = extractSupabaseProjectRef(url);
        if (!urlRef) {
            errors.push('NEXT_PUBLIC_SUPABASE_URL must be a valid https://<project-ref>.supabase.co URL.');
        }
        if (urlRef === FORBIDDEN_PROD_SUPABASE_REF || url.toLowerCase().includes(FORBIDDEN_PROD_SUPABASE_REF)) {
            errors.push(
                `Forbidden production Supabase project reference '${FORBIDDEN_PROD_SUPABASE_REF}' detected in NEXT_PUBLIC_SUPABASE_URL for DEVELOP build.`
            );
        }
    }

    if (!anonKey || anonKey.toLowerCase() === 'placeholder') {
        errors.push('NEXT_PUBLIC_SUPABASE_ANON_KEY is missing, empty, or placeholder.');
    } else if (anonKey.startsWith('sb_publishable_')) {
        // New opaque Supabase publishable key format (replaces legacy JWT anon keys)
        if (anonKey.length < 20) {
            errors.push('NEXT_PUBLIC_SUPABASE_ANON_KEY publishable key appears truncated.');
        }
    } else {
        const payload = decodeSupabaseJwtPayload(anonKey);
        if (!payload) {
            errors.push('NEXT_PUBLIC_SUPABASE_ANON_KEY is not a valid JWT.');
        } else {
            const jwtRef = typeof payload.ref === 'string' ? payload.ref.trim().toLowerCase() : '';
            if (!jwtRef) {
                errors.push("NEXT_PUBLIC_SUPABASE_ANON_KEY JWT payload is missing a valid 'ref' claim.");
            } else {
                if (jwtRef === FORBIDDEN_PROD_SUPABASE_REF) {
                    errors.push(
                        `Forbidden production Supabase project reference '${FORBIDDEN_PROD_SUPABASE_REF}' detected in NEXT_PUBLIC_SUPABASE_ANON_KEY for DEVELOP build.`
                    );
                }
                if (urlRef && jwtRef !== urlRef) {
                    errors.push(
                        `NEXT_PUBLIC_SUPABASE_ANON_KEY JWT 'ref' claim (${jwtRef}) does not match NEXT_PUBLIC_SUPABASE_URL project reference (${urlRef}).`
                    );
                }
            }
        }
    }

    const serviceRoleKey = typeof source.SUPABASE_SERVICE_ROLE_KEY === 'string'
        ? source.SUPABASE_SERVICE_ROLE_KEY.trim()
        : '';
    if (serviceRoleKey) {
        if (serviceRoleKey.toLowerCase().includes('placeholder')) {
            errors.push('SUPABASE_SERVICE_ROLE_KEY must not be a placeholder.');
        }
        if (serviceRoleKey.toLowerCase().includes(FORBIDDEN_PROD_SUPABASE_REF)) {
            errors.push(
                `Forbidden production Supabase project reference '${FORBIDDEN_PROD_SUPABASE_REF}' detected in SUPABASE_SERVICE_ROLE_KEY for DEVELOP build.`
            );
        }
        if (serviceRoleKey.startsWith('sb_secret_')) {
            // New opaque Supabase secret key format (replaces legacy JWT service_role keys)
            if (serviceRoleKey.length < 20) {
                errors.push('SUPABASE_SERVICE_ROLE_KEY secret key appears truncated.');
            }
        } else {
            const srPayload = decodeSupabaseJwtPayload(serviceRoleKey);
            if (!srPayload) {
                errors.push('SUPABASE_SERVICE_ROLE_KEY is not a valid JWT.');
            } else {
                const srRef = typeof srPayload.ref === 'string' ? srPayload.ref.trim().toLowerCase() : '';
                if (!srRef) {
                    errors.push("SUPABASE_SERVICE_ROLE_KEY JWT payload is missing a valid 'ref' claim.");
                } else {
                    if (srRef === FORBIDDEN_PROD_SUPABASE_REF) {
                        errors.push(
                            `Forbidden production Supabase project reference '${FORBIDDEN_PROD_SUPABASE_REF}' detected in SUPABASE_SERVICE_ROLE_KEY for DEVELOP build.`
                        );
                    }
                    if (urlRef && srRef !== urlRef) {
                        errors.push(
                            `SUPABASE_SERVICE_ROLE_KEY JWT 'ref' claim (${srRef}) does not match NEXT_PUBLIC_SUPABASE_URL project reference (${urlRef}).`
                        );
                    }
                }
            }
        }
    }

    if (errors.length > 0 || !urlRef) {
        return { ok: false, errors };
    }

    return {
        ok: true,
        url,
        anonKey,
        projectRef: urlRef,
    };
}

/**
 * Asserts valid DEVELOP Supabase configuration and throws a descriptive, secret-free error on failure.
 *
 * @param {Record<string, string | undefined>} [env]
 * @returns {{ url: string; anonKey: string; projectRef: string }}
 */
export function assertValidDevelopSupabaseEnv(env = process.env) {
    const res = validateDevelopSupabaseEnv(env);
    if (!res.ok) {
        throw new Error(`[DEVELOP SUPABASE ISOLATION] ${res.errors.join(' ')}`);
    }
    return {
        url: res.url,
        anonKey: res.anonKey,
        projectRef: res.projectRef,
    };
}

/**
 * Resolves Next.js `env` config entries for `NEXT_PUBLIC_SUPABASE_*` without any hardcoded production fallbacks.
 *
 * @param {Record<string, string | undefined>} [env]
 * @param {{ isBuildPhase?: boolean }} [options]
 * @returns {Record<string, string>}
 */
export function resolveNextPublicSupabaseEnv(env = process.env, options = { isBuildPhase: false }) {
    const source = env && typeof env === 'object' ? env : {};
    const isBuildPhase = Boolean(options?.isBuildPhase);

    if (isDevelopTarget(source) && isBuildPhase) {
        const valid = assertValidDevelopSupabaseEnv(source);
        return {
            NEXT_PUBLIC_SUPABASE_URL: valid.url,
            NEXT_PUBLIC_SUPABASE_ANON_KEY: valid.anonKey,
        };
    }

    const resolved = {};
    const url = typeof source.NEXT_PUBLIC_SUPABASE_URL === 'string'
        ? source.NEXT_PUBLIC_SUPABASE_URL.trim()
        : '';
    const anonKey = typeof source.NEXT_PUBLIC_SUPABASE_ANON_KEY === 'string'
        ? source.NEXT_PUBLIC_SUPABASE_ANON_KEY.trim()
        : '';

    if (url) {
        resolved.NEXT_PUBLIC_SUPABASE_URL = url;
    }
    if (anonKey) {
        resolved.NEXT_PUBLIC_SUPABASE_ANON_KEY = anonKey;
    }

    return resolved;
}
