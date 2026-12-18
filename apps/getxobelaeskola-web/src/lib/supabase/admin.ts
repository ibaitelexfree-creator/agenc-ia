import { createClient } from '@supabase/supabase-js';
import type { Database } from '../../types/supabase';
import {
    decodeSupabaseJwtPayload,
    extractSupabaseProjectRef,
    FORBIDDEN_PROD_SUPABASE_REF,
    isDevelopTarget,
} from './env-validation.mjs';

/**
 * Crea un cliente de Supabase con Service Role (ADMIN).
 * USAR CON PRECAUCIÓN: Salta todas las políticas RLS.
 * Solo para uso en API Routes (Server Side) y nunca exponer al cliente.
 */
let supabaseAdmin: ReturnType<typeof createClient<Database>> | null = null;

export function createAdminClient() {
    if (supabaseAdmin) return supabaseAdmin;

    const isTestEnv = Boolean(process.env.VITEST) || process.env.NODE_ENV === 'test';
    const isBuildPhase = process.env.NEXT_PHASE === 'phase-production-build';

    if (isDevelopTarget(process.env) && !isTestEnv) {
        const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim();
        if (!rawUrl || rawUrl.toLowerCase().includes('placeholder')) {
            throw new Error('[DEVELOP SUPABASE ISOLATION] NEXT_PUBLIC_SUPABASE_URL is missing, empty, or placeholder.');
        }

        const urlRef = extractSupabaseProjectRef(rawUrl);
        if (!urlRef) {
            throw new Error('[DEVELOP SUPABASE ISOLATION] NEXT_PUBLIC_SUPABASE_URL must be a valid https://<project-ref>.supabase.co URL.');
        }

        if (urlRef === FORBIDDEN_PROD_SUPABASE_REF || rawUrl.toLowerCase().includes(FORBIDDEN_PROD_SUPABASE_REF)) {
            throw new Error(
                `[DEVELOP SUPABASE ISOLATION] Forbidden production Supabase project reference '${FORBIDDEN_PROD_SUPABASE_REF}' detected in NEXT_PUBLIC_SUPABASE_URL.`
            );
        }

        const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
        if (!isBuildPhase) {
            if (!serviceRoleKey || serviceRoleKey.toLowerCase().includes('placeholder')) {
                throw new Error(
                    '[DEVELOP SUPABASE ISOLATION] SUPABASE_SERVICE_ROLE_KEY is missing, empty, or placeholder at DEVELOP runtime.'
                );
            }
        }

        if (serviceRoleKey) {
            if (serviceRoleKey.toLowerCase().includes('placeholder')) {
                throw new Error(
                    '[DEVELOP SUPABASE ISOLATION] SUPABASE_SERVICE_ROLE_KEY must not be a placeholder.'
                );
            }
            if (serviceRoleKey.toLowerCase().includes(FORBIDDEN_PROD_SUPABASE_REF)) {
                throw new Error(
                    `[DEVELOP SUPABASE ISOLATION] Forbidden production Supabase project reference '${FORBIDDEN_PROD_SUPABASE_REF}' detected in SUPABASE_SERVICE_ROLE_KEY.`
                );
            }
            const payload = decodeSupabaseJwtPayload(serviceRoleKey);
            if (!payload) {
                throw new Error(
                    '[DEVELOP SUPABASE ISOLATION] SUPABASE_SERVICE_ROLE_KEY is not a valid JWT.'
                );
            }
            const jwtRef = typeof payload.ref === 'string' ? payload.ref.trim().toLowerCase() : '';
            if (!jwtRef) {
                throw new Error(
                    "[DEVELOP SUPABASE ISOLATION] SUPABASE_SERVICE_ROLE_KEY JWT payload is missing a valid 'ref' claim."
                );
            }
            if (jwtRef === FORBIDDEN_PROD_SUPABASE_REF) {
                throw new Error(
                    `[DEVELOP SUPABASE ISOLATION] Forbidden production Supabase project reference '${FORBIDDEN_PROD_SUPABASE_REF}' detected in SUPABASE_SERVICE_ROLE_KEY.`
                );
            }
            if (jwtRef !== urlRef) {
                throw new Error(
                    `[DEVELOP SUPABASE ISOLATION] SUPABASE_SERVICE_ROLE_KEY JWT 'ref' claim (${jwtRef}) does not match NEXT_PUBLIC_SUPABASE_URL project reference (${urlRef}).`
                );
            }
        }

        const client = createClient<Database>(
            rawUrl,
            serviceRoleKey || 'placeholder',
            {
                auth: {
                    autoRefreshToken: false,
                    persistSession: false
                }
            }
        );

        if (!isBuildPhase || serviceRoleKey) {
            supabaseAdmin = client;
        }
        return client;
    }

    supabaseAdmin = createClient<Database>(
        process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
        process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder',
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        }
    );
    return supabaseAdmin;
}
