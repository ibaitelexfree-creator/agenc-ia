export declare const FORBIDDEN_PROD_SUPABASE_REF: 'xbledhifomblirxurtyv';

export declare const FORBIDDEN_PROD_APP_HOSTS: readonly [
    'getxobelaeskola.com',
    'www.getxobelaeskola.com',
    'getxobelaeskola.cloud',
    'www.getxobelaeskola.cloud',
];

export declare function isProductionAppHost(hostname: unknown): boolean;

export declare function isProductionAppOrigin(rawUrl: unknown): boolean;

export type DevelopAppUrlValidationResult =
    | { ok: true; origin: string; url: string }
    | { ok: false; errors: string[] };

export declare function validateDevelopAppUrl(
    env?: Record<string, string | undefined>,
    options?: { requireHttps?: boolean }
): DevelopAppUrlValidationResult;

export declare function assertValidDevelopAppUrl(
    env?: Record<string, string | undefined>,
    options?: { requireHttps?: boolean }
): { origin: string; url: string };

export declare function isDevelopTarget(env?: Record<string, string | undefined>): boolean;

export declare function extractSupabaseProjectRef(supabaseUrl: unknown): string | null;

export declare function decodeSupabaseJwtPayload(token: unknown): Record<string, unknown> | null;

export type DevelopSupabaseValidationResult =
    | { ok: true; url: string; anonKey: string; projectRef: string }
    | { ok: false; errors: string[] };

export declare function validateDevelopSupabaseEnv(
    env?: Record<string, string | undefined>
): DevelopSupabaseValidationResult;

export declare function assertValidDevelopSupabaseEnv(
    env?: Record<string, string | undefined>
): { url: string; anonKey: string; projectRef: string };

export declare function resolveNextPublicSupabaseEnv(
    env?: Record<string, string | undefined>,
    options?: { isBuildPhase?: boolean }
): Record<string, string>;
