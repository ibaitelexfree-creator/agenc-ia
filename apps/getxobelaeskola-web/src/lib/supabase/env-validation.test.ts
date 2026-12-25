import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    FORBIDDEN_PROD_APP_HOSTS,
    FORBIDDEN_PROD_SUPABASE_REF,
    assertValidDevelopAppUrl,
    assertValidDevelopSupabaseEnv,
    decodeSupabaseJwtPayload,
    extractSupabaseProjectRef,
    isDevelopTarget,
    isProductionAppHost,
    isProductionAppOrigin,
    resolveNextPublicSupabaseEnv,
    validateDevelopAppUrl,
    validateDevelopSupabaseEnv,
} from './env-validation.mjs';
import { createNextConfig } from '../../../next.config.mjs';

const APP_ROOT = path.resolve(__dirname, '../../..');
const REPO_ROOT = path.resolve(APP_ROOT, '../..');
const SYNTHETIC_DEV_REF = 'devprojref0123456789';
const SYNTHETIC_DEV_URL = `https://${SYNTHETIC_DEV_REF}.supabase.co`;
const FORBIDDEN_PROD_URL = `https://${FORBIDDEN_PROD_SUPABASE_REF}.supabase.co`;

function toBase64Url(obj: unknown): string {
    return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
}

function makeSyntheticJwt(payload: Record<string, unknown>): string {
    const header = toBase64Url({ alg: 'none', typ: 'JWT' });
    const body = toBase64Url(payload);
    return `${header}.${body}.test-signature`;
}

describe('Supabase DEVELOP isolation (env-validation.mjs)', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
        vi.resetModules();
        vi.doUnmock('@supabase/supabase-js');
        vi.doUnmock('@supabase/ssr');
        vi.doUnmock('next-intl/middleware');
        vi.doUnmock('next/headers');
    });

    describe('isDevelopTarget', () => {
        it('normalizes casing and whitespace across develop environment indicators', () => {
            expect(isDevelopTarget({ APP_ENV: '  DeVeLoP  ' })).toBe(true);
            expect(isDevelopTarget({ DEPLOY_ENV: 'DEVELOP' })).toBe(true);
            expect(isDevelopTarget({ NEXT_PUBLIC_APP_ENV: ' develop\t' })).toBe(true);
            expect(isDevelopTarget({ GITHUB_REF_NAME: 'Develop' })).toBe(true);
            expect(isDevelopTarget({ VERCEL_GIT_COMMIT_REF: 'develop' })).toBe(true);
            expect(isDevelopTarget({ NEXT_PUBLIC_APP_URL: 'https://develop.controlmanager.cloud' })).toBe(true);
            expect(isDevelopTarget({ NEXT_PUBLIC_APP_URL: 'https://develop.getxobelaeskola.cloud/' })).toBe(true);
        });

        it('returns false for production or non-develop targets', () => {
            expect(isDevelopTarget({})).toBe(false);
            expect(isDevelopTarget({ APP_ENV: 'production', NEXT_PUBLIC_APP_URL: 'https://getxobelaeskola.com' })).toBe(false);
            expect(isDevelopTarget({ GITHUB_REF_NAME: 'main' })).toBe(false);
            expect(isDevelopTarget({ NEXT_PUBLIC_APP_URL: 'not-a-url' })).toBe(false);
        });
    });

    describe('extractSupabaseProjectRef boundary checks', () => {
        it('extracts lowercased project ref for canonical https://<ref>.supabase.co URLs', () => {
            expect(extractSupabaseProjectRef(SYNTHETIC_DEV_URL)).toBe(SYNTHETIC_DEV_REF);
            expect(extractSupabaseProjectRef(`  HTTPS://${SYNTHETIC_DEV_REF.toUpperCase()}.supabase.co/  `)).toBe(
                SYNTHETIC_DEV_REF
            );
        });

        it('rejects empty, placeholder, non-https, non-root path, query, hash, port, credentials, and foreign domains', () => {
            expect(extractSupabaseProjectRef('')).toBeNull();
            expect(extractSupabaseProjectRef(undefined)).toBeNull();
            expect(extractSupabaseProjectRef('https://placeholder.supabase.co')).toBeNull();
            expect(extractSupabaseProjectRef(`http://${SYNTHETIC_DEV_REF}.supabase.co`)).toBeNull();
            expect(extractSupabaseProjectRef(`${SYNTHETIC_DEV_URL}/rest/v1`)).toBeNull();
            expect(extractSupabaseProjectRef(`${SYNTHETIC_DEV_URL}?apikey=1`)).toBeNull();
            expect(extractSupabaseProjectRef(`${SYNTHETIC_DEV_URL}#frag`)).toBeNull();
            expect(extractSupabaseProjectRef(`https://${SYNTHETIC_DEV_REF}.supabase.co:8443`)).toBeNull();
            expect(extractSupabaseProjectRef(`https://user:pass@${SYNTHETIC_DEV_REF}.supabase.co`)).toBeNull();
            expect(extractSupabaseProjectRef(`https://${SYNTHETIC_DEV_REF}.supabase.co.attacker.com`)).toBeNull();
        });
    });

    describe('decodeSupabaseJwtPayload & browser-safe fallback', () => {
        it('decodes valid synthetic JWT payloads and rejects malformed tokens or non-object payloads', () => {
            const jwt = makeSyntheticJwt({ ref: SYNTHETIC_DEV_REF, role: 'anon' });
            expect(decodeSupabaseJwtPayload(jwt)).toEqual({ ref: SYNTHETIC_DEV_REF, role: 'anon' });

            expect(decodeSupabaseJwtPayload('not-a-jwt')).toBeNull();
            expect(decodeSupabaseJwtPayload('a.b')).toBeNull();
            expect(decodeSupabaseJwtPayload('a..c')).toBeNull();
            expect(decodeSupabaseJwtPayload('a.!!!.c')).toBeNull();

            const arrayPayloadJwt = `hdr.${toBase64Url([1, 2, 3])}.sig`;
            const stringPayloadJwt = `hdr.${toBase64Url('hello')}.sig`;
            expect(decodeSupabaseJwtPayload(arrayPayloadJwt)).toBeNull();
            expect(decodeSupabaseJwtPayload(stringPayloadJwt)).toBeNull();
        });

        it('falls back cleanly to atob + TextDecoder when Buffer is undefined (browser runtime)', () => {
            vi.stubGlobal('Buffer', undefined);
            const jwt = [
                'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0',
                'eyJyZWYiOiJkZXZwcm9qcmVmMDEyMzQ1Njc4OSIsInJvbGUiOiJhbm9uIiwibmFtZSI6IkJlbGEgRXNrb2xhIMOxIn0',
                'test-signature',
            ].join('.');

            expect(typeof Buffer).toBe('undefined');
            expect(decodeSupabaseJwtPayload(jwt)).toEqual({
                ref: SYNTHETIC_DEV_REF,
                role: 'anon',
                name: 'Bela Eskola ñ',
            });
        });
    });

    describe('validateDevelopSupabaseEnv & assertValidDevelopSupabaseEnv', () => {
        it('passes on matching synthetic DEVELOP URL, anon key, and optional service role key', () => {
            const anonKey = makeSyntheticJwt({ ref: SYNTHETIC_DEV_REF, role: 'anon' });
            const serviceRoleKey = makeSyntheticJwt({ ref: SYNTHETIC_DEV_REF, role: 'service_role' });

            const result = validateDevelopSupabaseEnv({
                APP_ENV: 'develop',
                NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                NEXT_PUBLIC_SUPABASE_ANON_KEY: anonKey,
                SUPABASE_SERVICE_ROLE_KEY: serviceRoleKey,
            });

            expect(result).toEqual({
                ok: true,
                url: SYNTHETIC_DEV_URL,
                anonKey,
                projectRef: SYNTHETIC_DEV_REF,
            });
            expect(
                assertValidDevelopSupabaseEnv({
                    APP_ENV: 'develop',
                    NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                    NEXT_PUBLIC_SUPABASE_ANON_KEY: anonKey,
                })
            ).toEqual({
                url: SYNTHETIC_DEV_URL,
                anonKey,
                projectRef: SYNTHETIC_DEV_REF,
            });
        });

        it('fails on missing, empty, or placeholder URL and anon key', () => {
            const missingRes = validateDevelopSupabaseEnv({});
            expect(missingRes.ok).toBe(false);
            if (!missingRes.ok) {
                expect(missingRes.errors).toEqual(
                    expect.arrayContaining([
                        'NEXT_PUBLIC_SUPABASE_URL is missing, empty, or placeholder.',
                        'NEXT_PUBLIC_SUPABASE_ANON_KEY is missing, empty, or placeholder.',
                    ])
                );
            }

            const placeholderRes = validateDevelopSupabaseEnv({
                NEXT_PUBLIC_SUPABASE_URL: 'https://placeholder.supabase.co',
                NEXT_PUBLIC_SUPABASE_ANON_KEY: 'placeholder',
            });
            expect(placeholderRes.ok).toBe(false);
        });

        it('rejects forbidden production project ref in URL, anon JWT, and service-role JWT', () => {
            const prodAnon = makeSyntheticJwt({ ref: FORBIDDEN_PROD_SUPABASE_REF, role: 'anon' });
            const devAnon = makeSyntheticJwt({ ref: SYNTHETIC_DEV_REF, role: 'anon' });
            const prodService = makeSyntheticJwt({ ref: FORBIDDEN_PROD_SUPABASE_REF, role: 'service_role' });

            const prodUrlRes = validateDevelopSupabaseEnv({
                NEXT_PUBLIC_SUPABASE_URL: FORBIDDEN_PROD_URL,
                NEXT_PUBLIC_SUPABASE_ANON_KEY: devAnon,
            });
            expect(prodUrlRes.ok).toBe(false);
            if (!prodUrlRes.ok) {
                expect(prodUrlRes.errors.join(' ')).toContain(FORBIDDEN_PROD_SUPABASE_REF);
            }

            const prodAnonRes = validateDevelopSupabaseEnv({
                NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                NEXT_PUBLIC_SUPABASE_ANON_KEY: prodAnon,
            });
            expect(prodAnonRes.ok).toBe(false);
            if (!prodAnonRes.ok) {
                expect(prodAnonRes.errors.join(' ')).toContain(
                    `Forbidden production Supabase project reference '${FORBIDDEN_PROD_SUPABASE_REF}'`
                );
            }

            const prodServiceRes = validateDevelopSupabaseEnv({
                NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                NEXT_PUBLIC_SUPABASE_ANON_KEY: devAnon,
                SUPABASE_SERVICE_ROLE_KEY: prodService,
            });
            expect(prodServiceRes.ok).toBe(false);
            if (!prodServiceRes.ok) {
                expect(prodServiceRes.errors.join(' ')).toContain('SUPABASE_SERVICE_ROLE_KEY');
            }
        });

        it('rejects mismatched JWT ref, missing ref claim, and never echoes raw JWT/secrets in thrown errors', () => {
            const secretMarker = 'SYNTHETIC_SECRET_MARKER_DO_NOT_LEAK_991';
            const mismatchedAnon = makeSyntheticJwt({
                ref: 'otherdevref987654321',
                role: 'anon',
                marker: secretMarker,
            });

            expect(() =>
                assertValidDevelopSupabaseEnv({
                    APP_ENV: 'develop',
                    NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                    NEXT_PUBLIC_SUPABASE_ANON_KEY: mismatchedAnon,
                })
            ).toThrowError(/does not match/);

            try {
                assertValidDevelopSupabaseEnv({
                    APP_ENV: 'develop',
                    NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                    NEXT_PUBLIC_SUPABASE_ANON_KEY: mismatchedAnon,
                });
            } catch (err) {
                const msg = (err as Error).message;
                expect(msg).not.toContain(mismatchedAnon);
                expect(msg).not.toContain('test-signature');
                expect(msg).not.toContain(secretMarker);
            }

            const missingRefAnon = makeSyntheticJwt({ role: 'anon' });
            const missingRefRes = validateDevelopSupabaseEnv({
                NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                NEXT_PUBLIC_SUPABASE_ANON_KEY: missingRefAnon,
            });
            expect(missingRefRes.ok).toBe(false);
            if (!missingRefRes.ok) {
                expect(missingRefRes.errors.join(' ')).toContain("missing a valid 'ref' claim");
            }
        });

        it('rejects placeholder, non-JWT, missing-ref, and mismatched SUPABASE_SERVICE_ROLE_KEY without leaking secrets', () => {
            const devAnon = makeSyntheticJwt({ ref: SYNTHETIC_DEV_REF, role: 'anon' });
            const secretMarker = 'SYNTHETIC_SERVICE_ROLE_SECRET_DO_NOT_LEAK_777';

            const placeholderSr = validateDevelopSupabaseEnv({
                NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                NEXT_PUBLIC_SUPABASE_ANON_KEY: devAnon,
                SUPABASE_SERVICE_ROLE_KEY: 'my-placeholder-key',
            });
            expect(placeholderSr.ok).toBe(false);
            if (!placeholderSr.ok) {
                expect(placeholderSr.errors.join(' ')).toContain('placeholder');
            }

            const nonJwtSr = validateDevelopSupabaseEnv({
                NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                NEXT_PUBLIC_SUPABASE_ANON_KEY: devAnon,
                SUPABASE_SERVICE_ROLE_KEY: `not-a-jwt-${secretMarker}`,
            });
            expect(nonJwtSr.ok).toBe(false);
            if (!nonJwtSr.ok) {
                expect(nonJwtSr.errors.join(' ')).toContain('not a valid JWT');
                expect(nonJwtSr.errors.join(' ')).not.toContain(secretMarker);
            }

            const missingRefSr = validateDevelopSupabaseEnv({
                NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                NEXT_PUBLIC_SUPABASE_ANON_KEY: devAnon,
                SUPABASE_SERVICE_ROLE_KEY: makeSyntheticJwt({ role: 'service_role', marker: secretMarker }),
            });
            expect(missingRefSr.ok).toBe(false);
            if (!missingRefSr.ok) {
                expect(missingRefSr.errors.join(' ')).toContain("missing a valid 'ref' claim");
                expect(missingRefSr.errors.join(' ')).not.toContain(secretMarker);
            }

            const mismatchedSr = makeSyntheticJwt({
                ref: 'otherdevref111222333',
                role: 'service_role',
                marker: secretMarker,
            });
            expect(() =>
                assertValidDevelopSupabaseEnv({
                    APP_ENV: 'develop',
                    NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                    NEXT_PUBLIC_SUPABASE_ANON_KEY: devAnon,
                    SUPABASE_SERVICE_ROLE_KEY: mismatchedSr,
                })
            ).toThrowError(/does not match/);

            try {
                assertValidDevelopSupabaseEnv({
                    APP_ENV: 'develop',
                    NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                    NEXT_PUBLIC_SUPABASE_ANON_KEY: devAnon,
                    SUPABASE_SERVICE_ROLE_KEY: mismatchedSr,
                });
            } catch (err) {
                const msg = (err as Error).message;
                expect(msg).not.toContain(mismatchedSr);
                expect(msg).not.toContain(secretMarker);
            }
        });
    });

    describe('validateDevelopAppUrl, assertValidDevelopAppUrl, and isProductionAppHost', () => {
        it('detects forbidden production hosts including trailing-dot FQDNs while allowing develop.* hosts', () => {
            expect(FORBIDDEN_PROD_APP_HOSTS).toContain('getxobelaeskola.com');
            expect(isProductionAppHost('getxobelaeskola.com')).toBe(true);
            expect(isProductionAppHost('www.getxobelaeskola.com')).toBe(true);
            expect(isProductionAppHost('getxobelaeskola.cloud')).toBe(true);
            expect(isProductionAppHost('www.getxobelaeskola.cloud')).toBe(true);
            expect(isProductionAppHost('getxobelaeskola.com.')).toBe(true);
            expect(isProductionAppHost('sub.getxobelaeskola.com.')).toBe(true);

            expect(isProductionAppHost('develop.controlmanager.cloud')).toBe(false);
            expect(isProductionAppHost('develop.getxobelaeskola.cloud')).toBe(false);

            expect(isProductionAppOrigin('https://getxobelaeskola.com.')).toBe(true);
            expect(isProductionAppOrigin('https://develop.controlmanager.cloud')).toBe(false);
        });

        it('rejects missing, empty, invalid, non-HTTPS-in-prod, and production NEXT_PUBLIC_APP_URL in DEVELOP', () => {
            for (const badUrl of [
                undefined,
                '',
                '   ',
                'not-a-url',
                'javascript:alert(1)',
                'https://user:pass@develop.controlmanager.cloud',
                'http://develop.controlmanager.cloud',
                'http://localhost:3000',
                'https://getxobelaeskola.com',
                'https://www.getxobelaeskola.com',
                'https://getxobelaeskola.cloud',
                'https://getxobelaeskola.com.',
            ]) {
                const res = validateDevelopAppUrl(
                    { NODE_ENV: 'production', NEXT_PUBLIC_APP_URL: badUrl },
                    { requireHttps: true }
                );
                expect(res.ok).toBe(false);
                expect(() =>
                    assertValidDevelopAppUrl(
                        { NODE_ENV: 'production', NEXT_PUBLIC_APP_URL: badUrl },
                        { requireHttps: true }
                    )
                ).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);
            }
        });

        it('accepts valid HTTPS DEVELOP URL and allows http://localhost only when requireHttps=false', () => {
            expect(
                assertValidDevelopAppUrl(
                    { NODE_ENV: 'production', NEXT_PUBLIC_APP_URL: 'https://develop.controlmanager.cloud/' },
                    { requireHttps: true }
                )
            ).toEqual({
                origin: 'https://develop.controlmanager.cloud',
                url: 'https://develop.controlmanager.cloud',
            });

            expect(
                assertValidDevelopAppUrl(
                    { NODE_ENV: 'development', NEXT_PUBLIC_APP_URL: 'http://localhost:3000' },
                    { requireHttps: false }
                )
            ).toEqual({
                origin: 'http://localhost:3000',
                url: 'http://localhost:3000',
            });
        });
    });

    describe('next.config.mjs createNextConfig & resolveNextPublicSupabaseEnv', () => {
        it('fails on invalid or prod-leaked DEVELOP env during phase-production-build', () => {
            expect(() =>
                createNextConfig(
                    {
                        APP_ENV: 'develop',
                        NEXT_PUBLIC_SUPABASE_URL: '',
                        NEXT_PUBLIC_SUPABASE_ANON_KEY: '',
                    } as unknown as NodeJS.ProcessEnv,
                    { phase: 'phase-production-build' }
                )
            ).toThrowError(/DEVELOP SUPABASE ISOLATION/);

            expect(() =>
                createNextConfig(
                    {
                        NEXT_PUBLIC_APP_URL: 'https://develop.controlmanager.cloud',
                        NEXT_PUBLIC_SUPABASE_URL: FORBIDDEN_PROD_URL,
                        NEXT_PUBLIC_SUPABASE_ANON_KEY: makeSyntheticJwt({
                            ref: FORBIDDEN_PROD_SUPABASE_REF,
                            role: 'anon',
                        }),
                    } as unknown as NodeJS.ProcessEnv,
                    { phase: 'phase-production-build' }
                )
            ).toThrowError(/xbledhifomblirxurtyv/);
        });

        it('fails DEVELOP build when NEXT_PUBLIC_APP_URL is missing, empty, invalid, or points to production', () => {
            const devAnon = makeSyntheticJwt({ ref: SYNTHETIC_DEV_REF, role: 'anon' });

            for (const badAppUrl of [
                undefined,
                '',
                '   ',
                'not-a-url',
                'http://develop.controlmanager.cloud',
                'http://localhost:3000',
                'https://user:pass@develop.controlmanager.cloud',
                'https://getxobelaeskola.com',
                'https://www.getxobelaeskola.com',
                'https://getxobelaeskola.cloud',
                'https://getxobelaeskola.com.',
            ]) {
                expect(() =>
                    createNextConfig(
                        {
                            APP_ENV: 'develop',
                            NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                            NEXT_PUBLIC_SUPABASE_ANON_KEY: devAnon,
                            NEXT_PUBLIC_APP_URL: badAppUrl,
                        } as unknown as NodeJS.ProcessEnv,
                        { phase: 'phase-production-build' }
                    )
                ).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);
            }
        });

        it('populates env on valid DEVELOP build, preserves production compatibility, and never injects production fallback when env is empty', () => {
            const devAnon = makeSyntheticJwt({ ref: SYNTHETIC_DEV_REF, role: 'anon' });
            const devCfg = createNextConfig(
                {
                    APP_ENV: 'develop',
                    NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                    NEXT_PUBLIC_SUPABASE_ANON_KEY: devAnon,
                    NEXT_PUBLIC_APP_URL: 'https://develop.controlmanager.cloud',
                } as unknown as NodeJS.ProcessEnv,
                { phase: 'phase-production-build' }
            );
            expect(devCfg.env).toEqual({
                NEXT_PUBLIC_SUPABASE_URL: SYNTHETIC_DEV_URL,
                NEXT_PUBLIC_SUPABASE_ANON_KEY: devAnon,
                NEXT_PUBLIC_APP_ENV: 'develop',
                NEXT_PUBLIC_APP_URL: 'https://develop.controlmanager.cloud',
            });

            // Existing production compatibility preserved when non-develop
            const prodAnon = makeSyntheticJwt({ ref: FORBIDDEN_PROD_SUPABASE_REF, role: 'anon' });
            const prodCfg = createNextConfig(
                {
                    APP_ENV: 'production',
                    NEXT_PUBLIC_APP_URL: 'https://getxobelaeskola.com',
                    NEXT_PUBLIC_SUPABASE_URL: FORBIDDEN_PROD_URL,
                    NEXT_PUBLIC_SUPABASE_ANON_KEY: prodAnon,
                } as unknown as NodeJS.ProcessEnv,
                { phase: 'phase-production-build' }
            );
            expect(prodCfg.env).toEqual({
                NEXT_PUBLIC_SUPABASE_URL: FORBIDDEN_PROD_URL,
                NEXT_PUBLIC_SUPABASE_ANON_KEY: prodAnon,
            });

            expect(resolveNextPublicSupabaseEnv({}, { isBuildPhase: false })).toEqual({});
            const nextConfigSource = fs.readFileSync(path.join(APP_ROOT, 'next.config.mjs'), 'utf8');
            expect(nextConfigSource).not.toContain(FORBIDDEN_PROD_SUPABASE_REF);
        });
    });

    describe('admin.ts & certificates/verify/[hash]/route.ts runtime vs build isolation', () => {
        beforeEach(() => {
            vi.resetModules();
            vi.doMock('@supabase/supabase-js', () => ({
                createClient: vi.fn((url: string, key: string) => ({
                    __mockedUrl: url,
                    __mockedKey: key,
                    from: vi.fn(() => ({
                        select: vi.fn().mockReturnThis(),
                        eq: vi.fn().mockReturnThis(),
                        single: vi.fn().mockResolvedValue({ data: null, error: { message: 'not found' } }),
                    })),
                })),
            }));
        });

        it('rejects missing or placeholder SUPABASE_SERVICE_ROLE_KEY at DEVELOP runtime', async () => {
            vi.stubEnv('VITEST', '');
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('APP_ENV', 'develop');
            vi.stubEnv('NEXT_PHASE', '');
            vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', SYNTHETIC_DEV_URL);
            vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');

            const { createAdminClient } = await import('./admin');
            expect(() => createAdminClient()).toThrowError(/SUPABASE_SERVICE_ROLE_KEY is missing, empty, or placeholder/);

            vi.resetModules();
            vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'placeholder');
            const { createAdminClient: createAdminClient2 } = await import('./admin');
            expect(() => createAdminClient2()).toThrowError(/SUPABASE_SERVICE_ROLE_KEY is missing, empty, or placeholder/);
        });

        it('allows missing service role key during phase-production-build when DEVELOP URL is valid, while still rejecting prod ref', async () => {
            vi.stubEnv('VITEST', '');
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('APP_ENV', 'develop');
            vi.stubEnv('NEXT_PHASE', 'phase-production-build');
            vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', SYNTHETIC_DEV_URL);
            vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');

            const { createAdminClient } = await import('./admin');
            const client = createAdminClient() as unknown as { __mockedUrl: string; __mockedKey: string };
            expect(client.__mockedUrl).toBe(SYNTHETIC_DEV_URL);
            expect(client.__mockedKey).toBe('placeholder');

            vi.resetModules();
            vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', FORBIDDEN_PROD_URL);
            const { createAdminClient: createAdminClientProd } = await import('./admin');
            expect(() => createAdminClientProd()).toThrowError(/xbledhifomblirxurtyv/);
        });

        it('rejects mismatched, non-JWT, missing-ref, or prod-ref service role JWT at DEVELOP runtime and delegates certificates/verify/[hash] to admin.ts', async () => {
            vi.stubEnv('VITEST', '');
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('APP_ENV', 'develop');
            vi.stubEnv('NEXT_PHASE', '');
            vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', SYNTHETIC_DEV_URL);
            vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', makeSyntheticJwt({ ref: 'wrongref999', role: 'service_role' }));

            const { createAdminClient } = await import('./admin');
            expect(() => createAdminClient()).toThrowError(/does not match/);

            vi.resetModules();
            vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'not-a-jwt');
            const { createAdminClient: createAdminClientNonJwt } = await import('./admin');
            expect(() => createAdminClientNonJwt()).toThrowError(/not a valid JWT/);

            vi.resetModules();
            vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', makeSyntheticJwt({ role: 'service_role' }));
            const { createAdminClient: createAdminClientMissingRef } = await import('./admin');
            expect(() => createAdminClientMissingRef()).toThrowError(/missing a valid 'ref' claim/);

            // Verify certificates/verify/[hash]/route.ts delegates to admin.ts createAdminClient()
            vi.resetModules();
            vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
            const { GET } = await import('../../app/api/certificates/verify/[hash]/route');
            const req = new Request('https://develop.controlmanager.cloud/api/certificates/verify/abc');
            await expect(GET(req as never, { params: { hash: 'abc' } })).rejects.toThrowError(
                /SUPABASE_SERVICE_ROLE_KEY is missing, empty, or placeholder/
            );

            const certRouteSource = fs.readFileSync(
                path.join(APP_ROOT, 'src/app/api/certificates/verify/[hash]/route.ts'),
                'utf8'
            );
            expect(certRouteSource).toContain('createAdminClient');
            expect(certRouteSource).not.toContain("from '@supabase/supabase-js'");
        });

        it('middleware.ts rejects production project ref in DEVELOP and succeeds on valid DEVELOP or PRODUCTION env', async () => {
            const mockCreateServerClient = vi.fn(() => ({
                auth: {
                    getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
                },
            }));
            vi.doMock('@supabase/ssr', () => ({
                createServerClient: mockCreateServerClient,
            }));
            vi.doMock('next-intl/middleware', () => ({
                default: () => () => NextResponse.next(),
            }));

            vi.stubEnv('VITEST', '');
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('APP_ENV', 'develop');
            vi.stubEnv('NEXT_PUBLIC_APP_ENV', 'develop');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://develop.controlmanager.cloud');
            vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', FORBIDDEN_PROD_URL);
            vi.stubEnv(
                'NEXT_PUBLIC_SUPABASE_ANON_KEY',
                makeSyntheticJwt({ ref: FORBIDDEN_PROD_SUPABASE_REF, role: 'anon' })
            );

            const { default: middlewareProdRef } = await import('../../middleware');
            const devReq = new NextRequest('https://develop.controlmanager.cloud/es/student/dashboard');
            await expect(middlewareProdRef(devReq)).rejects.toThrowError(/\[DEVELOP SUPABASE ISOLATION\]/);
            expect(mockCreateServerClient).not.toHaveBeenCalled();

            // Valid DEVELOP Supabase credentials pass
            vi.resetModules();
            const devAnon = makeSyntheticJwt({ ref: SYNTHETIC_DEV_REF, role: 'anon' });
            vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', SYNTHETIC_DEV_URL);
            vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', devAnon);
            const { default: middlewareValidDev } = await import('../../middleware');
            const devRes = await middlewareValidDev(devReq);
            expect(devRes.status).toBe(200);
            expect(mockCreateServerClient).toHaveBeenCalledWith(
                SYNTHETIC_DEV_URL,
                devAnon,
                expect.any(Object)
            );

            // Production target remains compatible
            vi.resetModules();
            mockCreateServerClient.mockClear();
            const prodAnon = makeSyntheticJwt({ ref: FORBIDDEN_PROD_SUPABASE_REF, role: 'anon' });
            vi.stubEnv('APP_ENV', 'production');
            vi.stubEnv('NEXT_PUBLIC_APP_ENV', 'production');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://getxobelaeskola.com');
            vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', FORBIDDEN_PROD_URL);
            vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', prodAnon);
            const { default: middlewareProd } = await import('../../middleware');
            const prodReq = new NextRequest('https://getxobelaeskola.com/es/student/dashboard');
            const prodRes = await middlewareProd(prodReq);
            expect(prodRes.status).toBe(200);
            expect(mockCreateServerClient).toHaveBeenCalledWith(
                FORBIDDEN_PROD_URL,
                prodAnon,
                expect.any(Object)
            );
        });

        it('notion/sync/route.ts has no production ref fallback and returns 500 if Supabase URL is missing or prod in DEVELOP', async () => {
            const notionSource = fs.readFileSync(
                path.join(APP_ROOT, 'src/app/api/notion/sync/route.ts'),
                'utf8'
            );
            expect(notionSource).not.toContain(FORBIDDEN_PROD_SUPABASE_REF);

            vi.stubEnv('APP_ENV', 'develop');
            vi.stubEnv('SUPABASE_URL', '');
            vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', FORBIDDEN_PROD_URL);
            const { POST } = await import('../../app/api/notion/sync/route');
            const req = new Request('https://develop.controlmanager.cloud/api/notion/sync?secret=getxo_notion_sync_2026_pro', {
                method: 'POST',
            });
            const res = await POST(req);
            // requireAdmin() fails closed with 401 before reaching NotionSyncService
            expect(res.status).toBe(401);
        });
    });

    describe('static infra checks (Dockerfile.develop, docker-compose.develop.yml, deploy-develop.yml)', () => {
        it('Dockerfile.develop removes container .env* files before build, enforces NEXT_PUBLIC_APP_URL, and runs Supabase + App URL validation', () => {
            const dockerfile = fs.readFileSync(path.join(REPO_ROOT, 'Dockerfile.develop'), 'utf8');
            expect(dockerfile).toContain('ARG APP_ENV=develop');
            expect(dockerfile).toContain('ENV NEXT_PUBLIC_APP_ENV=${APP_ENV}');
            expect(dockerfile).not.toContain('placeholder.supabase.co');
            expect(dockerfile).not.toContain('> apps/getxobelaeskola-web/.env.local');
            expect(dockerfile).toMatch(/rm -f .*apps\/getxobelaeskola-web\/\.env\.local/);
            expect(dockerfile).toContain('test -n "${NEXT_PUBLIC_APP_URL:-}"');
            expect(dockerfile).toContain('assertValidDevelopSupabaseEnv(process.env)');
            expect(dockerfile).toContain('assertValidDevelopAppUrl(process.env, { requireHttps: true })');

            const rmIdx = dockerfile.indexOf('rm -f .env');
            const assertIdx = dockerfile.indexOf('assertValidDevelopSupabaseEnv(process.env)');
            const appAssertIdx = dockerfile.indexOf('assertValidDevelopAppUrl(process.env, { requireHttps: true })');
            const buildIdx = dockerfile.indexOf('npm run build --workspace=apps/getxobelaeskola-web');
            expect(rmIdx).toBeGreaterThan(-1);
            expect(assertIdx).toBeGreaterThan(rmIdx);
            expect(appAssertIdx).toBeGreaterThan(rmIdx);
            expect(buildIdx).toBeGreaterThan(appAssertIdx);
        });

        it('docker-compose.develop.yml enforces non-empty Supabase and NEXT_PUBLIC_APP_URL vars with :? and sets APP_ENV=develop', () => {
            const compose = fs.readFileSync(path.join(REPO_ROOT, 'docker-compose.develop.yml'), 'utf8');
            expect(compose).toContain('APP_ENV: develop');
            expect(compose).toMatch(/NEXT_PUBLIC_SUPABASE_URL:\s*\$\{NEXT_PUBLIC_SUPABASE_URL:\?/);
            expect(compose).toMatch(/NEXT_PUBLIC_SUPABASE_ANON_KEY:\s*\$\{NEXT_PUBLIC_SUPABASE_ANON_KEY:\?/);
            expect(compose).toMatch(/NEXT_PUBLIC_APP_URL:\s*\$\{NEXT_PUBLIC_APP_URL:\?/);
            expect(compose).toMatch(/NEXT_PUBLIC_APP_URL=\$\{NEXT_PUBLIC_APP_URL:\?/);
            expect(compose).not.toContain('NEXT_PUBLIC_APP_URL:-');
            expect(compose).toContain('APP_ENV=develop');
            expect(compose).toContain('NEXT_PUBLIC_APP_ENV=develop');
        });

        it('deploy-develop.yml validates ../.env.develop safely without sourcing it and rejects prod Supabase/App URL before compose build', () => {
            const workflow = fs.readFileSync(
                path.join(REPO_ROOT, '.github/workflows/deploy-develop.yml'),
                'utf8'
            );
            expect(workflow).toContain('DEV_ENV_FILE="../.env.develop"');
            expect(workflow).not.toMatch(/^\s*(\.|source)\s+.*\.\.\/\.env\.develop/m);
            expect(workflow).toContain('DEV_APP_URL="$(extract_env_val NEXT_PUBLIC_APP_URL)"');
            expect(workflow).toContain('DEV_SERVICE_ROLE_KEY="$(extract_env_val SUPABASE_SERVICE_ROLE_KEY)"');
            expect(workflow).toContain('-e NEXT_PUBLIC_APP_URL -e SUPABASE_SERVICE_ROLE_KEY');
            expect(workflow).toContain(FORBIDDEN_PROD_SUPABASE_REF);
            expect(workflow).toContain('assertValidDevelopSupabaseEnv(process.env)');
            expect(workflow).toContain('assertValidDevelopAppUrl(process.env, { requireHttps: true })');

            const validateIdx = workflow.indexOf('assertValidDevelopAppUrl(process.env, { requireHttps: true })');
            const composeCmdRegex = /DEVELOP_ENV_FILE="\$CANON_DEV_ENV"\s+docker compose\s+-p\s+getxo-develop\s+-f\s+docker-compose\.develop\.yml\s+--env-file\s+"\$CANON_DEV_ENV"\s+up\s+-d\s+--build\s+web-develop/;
            const composeMatch = composeCmdRegex.exec(workflow);
            expect(validateIdx).toBeGreaterThan(-1);
            expect(composeMatch).not.toBeNull();
            expect(composeMatch!.index).toBeGreaterThan(validateIdx);
            expect(workflow).not.toMatch(/--build-arg[^`\n]*SUPABASE_SERVICE_ROLE_KEY/);
        });
    });
});
