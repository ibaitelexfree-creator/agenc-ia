import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import React from 'react';
import ts from 'typescript';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    buildAuthCallbackUrl,
    buildRedirectCookieOptions,
    isLocalhostHostname,
    resolveClientAppUrl,
} from './oauth-redirect';
import { CANONICAL_PROD_ORIGIN, getPublicOrigin } from '../security/origin-resolver';
import { sanitizeReturnTo } from '../security/url-validator';

const mockExchangeCodeForSession = vi.fn();
vi.mock('@/lib/supabase/server', () => ({
    createClient: vi.fn(() => ({
        auth: {
            exchangeCodeForSession: mockExchangeCodeForSession,
        },
    })),
}));

const mockSignUp = vi.fn();
const mockResetPasswordForEmail = vi.fn();
const mockSignInWithOAuth = vi.fn();
const mockResend = vi.fn();
vi.mock('@/lib/supabase/client', () => ({
    createClient: vi.fn(() => ({
        auth: {
            signUp: mockSignUp,
            resetPasswordForEmail: mockResetPasswordForEmail,
            signInWithOAuth: mockSignInWithOAuth,
            resend: mockResend,
        },
    })),
}));

const mockCookieStore = {
    get: vi.fn(),
};
vi.mock('next/headers', () => ({
    cookies: vi.fn(() => mockCookieStore),
}));

const mockRouterPush = vi.fn();
vi.mock('next/navigation', () => ({
    useRouter: vi.fn(() => ({
        push: mockRouterPush,
    })),
}));

vi.mock('next/link', () => ({
    default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) =>
        React.createElement('a', { href, ...props }, children),
}));

vi.mock('next-intl', () => ({
    useTranslations: vi.fn((namespace?: string) => (key: string) => `${namespace || 't'}.${key}`),
}));

vi.mock('@/lib/api', () => ({
    apiUrl: (p: string) => p,
}));

vi.mock('@/lib/security/url-validator', async () => {
    const actual = await vi.importActual<typeof import('../security/url-validator')>('../security/url-validator');
    return actual;
});

import { GET } from '../../app/api/auth/callback/route';
import ForgotPasswordClient from '../../app/[locale]/auth/forgot-password/ForgotPasswordClient';

const APP_ROOT = path.resolve(__dirname, '../../..');
const nodeRequire = createRequire(import.meta.url);

function loadRegisterForm(): React.ComponentType {
    const registerFormPath = path.join(APP_ROOT, 'src/components/auth/RegisterForm.tsx');
    const source = fs.readFileSync(registerFormPath, 'utf8');
    const transpiled = ts.transpileModule(source, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            jsx: ts.JsxEmit.ReactJSX,
            esModuleInterop: true,
            target: ts.ScriptTarget.ES2020,
        },
        fileName: registerFormPath,
    });

    const cjsModule: { exports: { default?: React.ComponentType } } = { exports: {} };
    const customRequire = (id: string) => {
        if (id === '@/lib/supabase/client') {
            return {
                createClient: () => ({
                    auth: {
                        signUp: mockSignUp,
                        resend: mockResend,
                    },
                }),
            };
        }
        if (id === '@/lib/api') {
            return { apiUrl: (p: string) => p };
        }
        if (id === '@/lib/security/url-validator') {
            return { sanitizeReturnTo };
        }
        if (id === '../../lib/auth/oauth-redirect') {
            return { buildAuthCallbackUrl };
        }
        if (id === './GoogleAuthButton') {
            return { __esModule: true, default: () => null };
        }
        if (id === 'next/navigation') {
            return { useRouter: () => ({ push: mockRouterPush }) };
        }
        if (id === 'next-intl') {
            return {
                useTranslations: (ns?: string) => (key: string) => `${ns || 't'}.${key}`,
            };
        }
        return nodeRequire(id);
    };

    const fn = new Function('require', 'module', 'exports', transpiled.outputText);
    fn(customRequire, cjsModule, cjsModule.exports);
    if (!cjsModule.exports.default) {
        throw new Error('Failed to load RegisterForm default export');
    }
    return cjsModule.exports.default;
}

describe('Google OAuth environment isolation (oauth-redirect & origin-resolver)', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
        cleanup();
        vi.clearAllMocks();
    });

    describe('resolveClientAppUrl & buildAuthCallbackUrl', () => {
        it('resolves same-origin callback URL for DEVELOP browser hosts', () => {
            vi.stubEnv('NEXT_PUBLIC_APP_ENV', 'develop');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://develop.controlmanager.cloud');

            expect(
                resolveClientAppUrl({
                    protocol: 'https:',
                    hostname: 'develop.controlmanager.cloud',
                    origin: 'https://develop.controlmanager.cloud',
                })
            ).toBe('https://develop.controlmanager.cloud');

            expect(
                buildAuthCallbackUrl({
                    protocol: 'https:',
                    hostname: 'develop.controlmanager.cloud',
                    origin: 'https://develop.controlmanager.cloud',
                })
            ).toBe('https://develop.controlmanager.cloud/api/auth/callback');

            expect(
                buildAuthCallbackUrl({
                    protocol: 'https:',
                    hostname: 'develop.getxobelaeskola.cloud',
                    origin: 'https://develop.getxobelaeskola.cloud',
                    nextPath: '/es/student/dashboard',
                })
            ).toBe(
                'https://develop.getxobelaeskola.cloud/api/auth/callback?next=%2Fes%2Fstudent%2Fdashboard'
            );
        });

        it('preserves same-origin PKCE flow across production domains', () => {
            vi.stubEnv('NEXT_PUBLIC_APP_ENV', 'production');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://getxobelaeskola.com');

            expect(
                resolveClientAppUrl({
                    protocol: 'https:',
                    hostname: 'getxobelaeskola.com',
                    origin: 'https://getxobelaeskola.com',
                })
            ).toBe('https://getxobelaeskola.com');

            expect(
                resolveClientAppUrl({
                    protocol: 'https:',
                    hostname: 'www.getxobelaeskola.com',
                    origin: 'https://www.getxobelaeskola.com',
                })
            ).toBe('https://www.getxobelaeskola.com');

            expect(
                resolveClientAppUrl({
                    protocol: 'https:',
                    hostname: 'getxobelaeskola.cloud',
                    origin: 'https://getxobelaeskola.cloud',
                })
            ).toBe('https://getxobelaeskola.cloud');
        });

        it('supports exact localhost hostnames and rejects spoofed localhost.attacker.com', () => {
            expect(isLocalhostHostname('localhost')).toBe(true);
            expect(isLocalhostHostname('127.0.0.1')).toBe(true);
            expect(isLocalhostHostname('[::1]')).toBe(true);
            expect(isLocalhostHostname('localhost.attacker.com')).toBe(false);
            expect(isLocalhostHostname('evil-localhost.com')).toBe(false);

            expect(
                resolveClientAppUrl({
                    protocol: 'http:',
                    hostname: 'localhost',
                    origin: 'http://localhost:3000',
                })
            ).toBe('http://localhost:3000');

            expect(
                resolveClientAppUrl({
                    protocol: 'http:',
                    hostname: '127.0.0.1',
                    origin: 'http://127.0.0.1:3000',
                })
            ).toBe('http://127.0.0.1:3000');

            // Ensure localhost.attacker.com is never recognized as localhost and never overrides Capacitor env
            expect(
                resolveClientAppUrl({
                    protocol: 'capacitor:',
                    hostname: 'localhost.attacker.com',
                    origin: 'capacitor://localhost.attacker.com',
                    configuredAppUrl: 'https://develop.controlmanager.cloud',
                    isDevelop: true,
                })
            ).toBe('https://develop.controlmanager.cloud');
        });

        it('handles Capacitor and file:// origins safely in DEVELOP and production', () => {
            expect(
                resolveClientAppUrl({
                    protocol: 'capacitor:',
                    hostname: 'localhost',
                    origin: 'capacitor://localhost',
                    configuredAppUrl: 'https://develop.controlmanager.cloud/',
                    isDevelop: true,
                })
            ).toBe('https://develop.controlmanager.cloud');

            expect(() =>
                resolveClientAppUrl({
                    protocol: 'capacitor:',
                    hostname: 'localhost',
                    origin: 'capacitor://localhost',
                    configuredAppUrl: '',
                    isDevelop: true,
                })
            ).toThrowError(/NEXT_PUBLIC_APP_URL is required in DEVELOP Capacitor environment/);

            vi.stubEnv('NEXT_PUBLIC_SITE_URL', '');
            expect(
                resolveClientAppUrl({
                    protocol: 'file:',
                    hostname: '',
                    origin: 'null',
                    configuredAppUrl: '',
                    isDevelop: false,
                })
            ).toBe(CANONICAL_PROD_ORIGIN);
        });

        it('computes safe redirect cookie options for localhost, apex, and subdomains', () => {
            expect(buildRedirectCookieOptions('localhost', 'http:')).toEqual({
                secure: false,
                domainAttr: '',
            });
            expect(buildRedirectCookieOptions('127.0.0.1', 'http:')).toEqual({
                secure: false,
                domainAttr: '',
            });
            expect(buildRedirectCookieOptions('develop.controlmanager.cloud', 'https:')).toEqual({
                secure: true,
                domainAttr: '; domain=.controlmanager.cloud',
            });
            expect(buildRedirectCookieOptions('getxobelaeskola.com', 'https:')).toEqual({
                secure: true,
                domainAttr: '',
            });
            expect(buildRedirectCookieOptions('www.getxobelaeskola.com', 'https:')).toEqual({
                secure: true,
                domainAttr: '; domain=.getxobelaeskola.com',
            });
        });
    });

    describe('getPublicOrigin & /api/auth/callback GET isolation', () => {
        beforeEach(() => {
            mockExchangeCodeForSession.mockResolvedValue({ error: null });
            mockCookieStore.get.mockReturnValue(undefined);
        });

        it('uses configured DEVELOP origin in NODE_ENV=production while ignoring spoofed headers', async () => {
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://develop.controlmanager.cloud');

            const spoofedReq = new NextRequest('https://evil.com/api/auth/callback?code=valid&next=/es/student/dashboard', {
                headers: {
                    host: 'evil.com',
                    origin: 'https://evil.com',
                    'x-forwarded-host': 'attacker.com',
                    'x-forwarded-proto': 'http',
                },
            });

            expect(getPublicOrigin(spoofedReq)).toBe('https://develop.controlmanager.cloud');

            const res = await GET(spoofedReq);
            expect(res.status).toBe(307);
            expect(res.headers.get('location')).toBe('https://develop.controlmanager.cloud/es/student/dashboard');
            expect(res.headers.get('set-cookie')).toContain('gbe_has_session=1');
            expect(res.headers.get('set-cookie')).toContain('Secure');
        });

        it('redirects auth exchange errors to DEVELOP login origin without falling back to production', async () => {
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://develop.controlmanager.cloud');
            mockExchangeCodeForSession.mockResolvedValue({ error: new Error('Invalid code') });

            const req = new NextRequest('https://develop.controlmanager.cloud/api/auth/callback?code=bad', {
                headers: {
                    host: 'attacker.com',
                    origin: 'https://attacker.com',
                },
            });

            const res = await GET(req);
            expect(res.status).toBe(307);
            expect(res.headers.get('location')).toBe(
                'https://develop.controlmanager.cloud/es/auth/login?error=auth_callback_error'
            );
        });

        it('rejects http://localhost or plain http:// downgrade in NODE_ENV=production: non-develop falls back to CANONICAL_PROD_ORIGIN, DEVELOP fails closed', async () => {
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('APP_ENV', 'production');
            vi.stubEnv('NEXT_PUBLIC_APP_ENV', 'production');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'http://localhost:3000');

            const req = new NextRequest('http://localhost:3000/api/auth/callback?code=valid&next=/es/student/dashboard');
            expect(getPublicOrigin(req)).toBe(CANONICAL_PROD_ORIGIN);

            const res = await GET(req);
            expect(res.status).toBe(307);
            expect(res.headers.get('location')).toBe(`${CANONICAL_PROD_ORIGIN}/es/student/dashboard`);

            // DEVELOP host over plain http:// must fail closed (never fall back to CANONICAL_PROD_ORIGIN)
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'http://develop.controlmanager.cloud');
            expect(() => getPublicOrigin(req)).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);
            const devHttpRes = await GET(req);
            expect(devHttpRes.status).toBe(500);
            expect(devHttpRes.headers.get('location')).toBeNull();

            // APP_ENV=develop + http://localhost:3000 in NODE_ENV=production must also fail closed
            vi.stubEnv('APP_ENV', 'develop');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'http://localhost:3000');
            expect(() => getPublicOrigin(req)).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);
        });

        it('allows http://localhost:3000 and http://127.0.0.1:3000 in non-production, non-develop NODE_ENV', () => {
            vi.stubEnv('NODE_ENV', 'development');
            vi.stubEnv('APP_ENV', '');
            vi.stubEnv('NEXT_PUBLIC_APP_ENV', '');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'http://localhost:3000');

            const req = new NextRequest('http://localhost:3000/api/auth/callback?code=123', {
                headers: { host: 'localhost:3000' },
            });
            expect(getPublicOrigin(req)).toBe('http://localhost:3000');

            const loopbackReq = new NextRequest('http://127.0.0.1:3000/api/auth/callback?code=123', {
                headers: { host: '127.0.0.1:3000' },
            });
            expect(getPublicOrigin(loopbackReq)).toBe('http://127.0.0.1:3000');
        });
    });

    describe('FAIL-CLOSED DEVELOP isolation across missing, empty, invalid, and production URLs', () => {
        const PROD_URLS = [
            'https://getxobelaeskola.com',
            'https://www.getxobelaeskola.com',
            'https://getxobelaeskola.cloud',
            'https://www.getxobelaeskola.cloud',
            'https://getxobelaeskola.com.',
            'https://www.getxobelaeskola.com.',
        ];

        const INVALID_DEV_URLS = [
            'not-a-url',
            'http://develop.controlmanager.cloud',
            'http://localhost:3000',
            'javascript:alert(1)',
            'https://user:pass@develop.controlmanager.cloud',
        ];

        beforeEach(() => {
            mockExchangeCodeForSession.mockResolvedValue({ error: null });
            mockCookieStore.get.mockReturnValue(undefined);
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('APP_ENV', 'develop');
            vi.stubEnv('NEXT_PUBLIC_APP_ENV', 'develop');
        });

        it('fails closed when NEXT_PUBLIC_APP_URL is missing or empty (never redirects to prod)', async () => {
            for (const missingVal of [undefined, '', '   ']) {
                if (missingVal === undefined) {
                    vi.stubEnv('NEXT_PUBLIC_APP_URL', '');
                    delete (process.env as Record<string, string | undefined>).NEXT_PUBLIC_APP_URL;
                } else {
                    vi.stubEnv('NEXT_PUBLIC_APP_URL', missingVal);
                }

                const req = new NextRequest('https://develop.controlmanager.cloud/api/auth/callback?code=valid', {
                    headers: {
                        host: 'getxobelaeskola.com',
                        origin: 'https://getxobelaeskola.com',
                        'x-forwarded-host': 'getxobelaeskola.com',
                    },
                });

                expect(() => getPublicOrigin(req)).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);

                const res = await GET(req);
                expect(res.status).toBe(500);
                expect(res.headers.get('location')).toBeNull();
                expect(res.headers.get('cache-control')).toBe('no-store');
                expect(mockExchangeCodeForSession).not.toHaveBeenCalled();

                // Browser, Capacitor, and SSR resolveClientAppUrl must all fail closed
                expect(() =>
                    resolveClientAppUrl({
                        protocol: 'https:',
                        hostname: 'develop.controlmanager.cloud',
                        origin: 'https://develop.controlmanager.cloud',
                    })
                ).toThrowError(/\[DEVELOP OAUTH ISOLATION\] NEXT_PUBLIC_APP_URL is required in DEVELOP environment/);

                expect(() =>
                    resolveClientAppUrl({
                        protocol: 'capacitor:',
                        hostname: 'localhost',
                        origin: 'capacitor://localhost',
                    })
                ).toThrowError(/NEXT_PUBLIC_APP_URL is required in DEVELOP Capacitor environment/);

                expect(() =>
                    resolveClientAppUrl({
                        protocol: '',
                        hostname: '',
                        origin: '',
                    })
                ).toThrowError(/\[DEVELOP OAUTH ISOLATION\] NEXT_PUBLIC_APP_URL is required in DEVELOP environment/);
            }
        });

        it('fails closed when NEXT_PUBLIC_APP_URL is invalid in NODE_ENV=production DEVELOP', async () => {
            for (const badUrl of INVALID_DEV_URLS) {
                vi.stubEnv('NEXT_PUBLIC_APP_URL', badUrl);

                const req = new NextRequest('https://develop.controlmanager.cloud/api/auth/callback?code=valid');
                expect(() => getPublicOrigin(req)).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);

                const res = await GET(req);
                expect(res.status).toBe(500);
                expect(res.headers.get('location')).toBeNull();

                expect(() =>
                    resolveClientAppUrl({
                        protocol: 'https:',
                        hostname: 'develop.controlmanager.cloud',
                        origin: 'https://develop.controlmanager.cloud',
                    })
                ).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);

                expect(() =>
                    resolveClientAppUrl({
                        protocol: 'capacitor:',
                        hostname: 'localhost',
                        origin: 'capacitor://localhost',
                    })
                ).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);

                expect(() =>
                    buildAuthCallbackUrl({
                        appUrl: badUrl,
                    })
                ).toThrowError();
            }
        });

        it('rejects production URLs supplied to DEVELOP across origin-resolver, callback, resolveClientAppUrl, and buildAuthCallbackUrl', async () => {
            for (const prodUrl of PROD_URLS) {
                vi.stubEnv('NEXT_PUBLIC_APP_URL', prodUrl);

                const req = new NextRequest('https://develop.controlmanager.cloud/api/auth/callback?code=valid');
                expect(() => getPublicOrigin(req)).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);

                const res = await GET(req);
                expect(res.status).toBe(500);
                expect(res.headers.get('location')).toBeNull();

                // Browser, Capacitor, and SSR modes in resolveClientAppUrl
                expect(() =>
                    resolveClientAppUrl({
                        protocol: 'https:',
                        hostname: 'develop.controlmanager.cloud',
                        origin: 'https://develop.controlmanager.cloud',
                    })
                ).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);

                expect(() =>
                    resolveClientAppUrl({
                        protocol: 'capacitor:',
                        hostname: 'localhost',
                        origin: 'capacitor://localhost',
                    })
                ).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);

                expect(() =>
                    resolveClientAppUrl({
                        protocol: '',
                        hostname: '',
                        origin: '',
                    })
                ).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);

                // Explicit appUrl passed to buildAuthCallbackUrl
                expect(() =>
                    buildAuthCallbackUrl({
                        appUrl: prodUrl,
                    })
                ).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);
            }
        });

        it('rejects browser window.location.origin pointing to production or http://localhost in NODE_ENV=production DEVELOP', () => {
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://develop.controlmanager.cloud');

            for (const prodOrigin of [
                'https://getxobelaeskola.com',
                'https://www.getxobelaeskola.com',
                'https://getxobelaeskola.cloud',
                'https://getxobelaeskola.com.',
            ]) {
                const parsed = new URL(prodOrigin);
                vi.stubGlobal(
                    'window',
                    Object.create(globalThis.window, {
                        location: {
                            value: {
                                protocol: parsed.protocol,
                                hostname: parsed.hostname,
                                origin: parsed.origin,
                                pathname: '/es/auth/login',
                                search: '',
                            },
                            configurable: true,
                        },
                    })
                );

                expect(() => resolveClientAppUrl()).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);
            }

            vi.stubGlobal(
                'window',
                Object.create(globalThis.window, {
                    location: {
                        value: {
                            protocol: 'http:',
                            hostname: 'localhost',
                            origin: 'http://localhost:3000',
                            pathname: '/es/auth/login',
                            search: '',
                        },
                        configurable: true,
                    },
                })
            );
            expect(() => resolveClientAppUrl()).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);
        });

        it('rejects localhost.attacker.com, evil-localhost.com, and trailing-dot prod domains in browser mode', () => {
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://develop.controlmanager.cloud');

            expect(isLocalhostHostname('localhost.attacker.com')).toBe(false);
            expect(isLocalhostHostname('evil-localhost.com')).toBe(false);

            expect(() =>
                resolveClientAppUrl({
                    protocol: 'http:',
                    hostname: 'localhost.attacker.com',
                    origin: 'http://localhost.attacker.com',
                })
            ).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);

            expect(() =>
                resolveClientAppUrl({
                    protocol: 'https:',
                    hostname: 'getxobelaeskola.com.',
                    origin: 'https://getxobelaeskola.com.',
                })
            ).toThrowError(/\[DEVELOP OAUTH ISOLATION\]/);
        });
    });

    describe('Auth component fail-closed behavior (RegisterForm & ForgotPasswordClient)', () => {
        beforeEach(() => {
            vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
        });

        it('RegisterForm fails closed without calling supabase.auth.signUp when DEVELOP config is missing or points to prod', async () => {
            const RegisterForm = loadRegisterForm();
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('NEXT_PUBLIC_APP_ENV', 'develop');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', '');

            const { container } = render(React.createElement(RegisterForm));

            fireEvent.change(container.querySelector('#nombre') as HTMLInputElement, { target: { value: 'Ana' } });
            fireEvent.change(container.querySelector('#apellidos') as HTMLInputElement, { target: { value: 'Lopez' } });
            fireEvent.change(container.querySelector('#email') as HTMLInputElement, {
                target: { value: 'ana@example.com' },
            });
            fireEvent.change(container.querySelector('#password') as HTMLInputElement, {
                target: { value: 'secret123' },
            });

            const submitBtn = screen.getByRole('button', { name: /auth_form\.register_btn/i });
            fireEvent.click(submitBtn);

            await waitFor(() => {
                expect(screen.getByText(/\[DEVELOP OAUTH ISOLATION\]/)).toBeInTheDocument();
            });
            expect(mockSignUp).not.toHaveBeenCalled();
            expect(submitBtn).not.toBeDisabled();

            // Also reject when NEXT_PUBLIC_APP_URL is a production domain
            cleanup();
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://getxobelaeskola.com');
            const { container: container2 } = render(React.createElement(RegisterForm));
            fireEvent.change(container2.querySelector('#nombre') as HTMLInputElement, { target: { value: 'Ana' } });
            fireEvent.change(container2.querySelector('#apellidos') as HTMLInputElement, { target: { value: 'Lopez' } });
            fireEvent.change(container2.querySelector('#email') as HTMLInputElement, {
                target: { value: 'ana@example.com' },
            });
            fireEvent.change(container2.querySelector('#password') as HTMLInputElement, {
                target: { value: 'secret123' },
            });
            fireEvent.click(screen.getByRole('button', { name: /auth_form\.register_btn/i }));

            await waitFor(() => {
                expect(screen.getByText(/\[DEVELOP OAUTH ISOLATION\]/)).toBeInTheDocument();
            });
            expect(mockSignUp).not.toHaveBeenCalled();
        });

        it('ForgotPasswordClient fails closed without calling resetPasswordForEmail when DEVELOP config is invalid or prod', async () => {
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('NEXT_PUBLIC_APP_ENV', 'develop');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://getxobelaeskola.com');

            const { container } = render(React.createElement(ForgotPasswordClient, { locale: 'es' }));
            const emailInput = container.querySelector('input[type="email"]') as HTMLInputElement;
            fireEvent.change(emailInput, { target: { value: 'ana@example.com' } });

            const submitBtn = screen.getByRole('button', { name: /auth_form\.send_recovery/i });
            fireEvent.click(submitBtn);

            await waitFor(() => {
                expect(screen.getByText(/\[DEVELOP OAUTH ISOLATION\]/)).toBeInTheDocument();
            });
            expect(mockResetPasswordForEmail).not.toHaveBeenCalled();
            expect(submitBtn).not.toBeDisabled();
        });

        it('RegisterForm and ForgotPasswordClient use DEVELOP callback origin when DEVELOP config is valid', async () => {
            const RegisterForm = loadRegisterForm();
            vi.stubEnv('NODE_ENV', 'production');
            vi.stubEnv('NEXT_PUBLIC_APP_ENV', 'develop');
            vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://develop.controlmanager.cloud');
            vi.stubGlobal(
                'window',
                Object.create(globalThis.window, {
                    location: {
                        value: {
                            protocol: 'https:',
                            hostname: 'develop.controlmanager.cloud',
                            origin: 'https://develop.controlmanager.cloud',
                            pathname: '/es/auth/register',
                            search: '',
                        },
                        configurable: true,
                    },
                })
            );

            mockSignUp.mockResolvedValue({ error: null });
            mockResetPasswordForEmail.mockResolvedValue({ error: null });

            const { container: regContainer } = render(React.createElement(RegisterForm));
            fireEvent.change(regContainer.querySelector('#nombre') as HTMLInputElement, { target: { value: 'Ana' } });
            fireEvent.change(regContainer.querySelector('#apellidos') as HTMLInputElement, { target: { value: 'Lopez' } });
            fireEvent.change(regContainer.querySelector('#email') as HTMLInputElement, {
                target: { value: 'ana@example.com' },
            });
            fireEvent.change(regContainer.querySelector('#password') as HTMLInputElement, {
                target: { value: 'secret123' },
            });
            fireEvent.click(screen.getByRole('button', { name: /auth_form\.register_btn/i }));

            await waitFor(() => {
                expect(mockSignUp).toHaveBeenCalledTimes(1);
            });
            expect(mockSignUp).toHaveBeenCalledWith(
                expect.objectContaining({
                    options: expect.objectContaining({
                        emailRedirectTo:
                            'https://develop.controlmanager.cloud/api/auth/callback?next=%2Fes%2Fauth%2Fregister-success',
                    }),
                })
            );

            cleanup();
            const { container: forgotContainer } = render(
                React.createElement(ForgotPasswordClient, { locale: 'es' })
            );
            fireEvent.change(forgotContainer.querySelector('input[type="email"]') as HTMLInputElement, {
                target: { value: 'ana@example.com' },
            });
            fireEvent.click(screen.getByRole('button', { name: /auth_form\.send_recovery/i }));

            await waitFor(() => {
                expect(mockResetPasswordForEmail).toHaveBeenCalledTimes(1);
            });
            expect(mockResetPasswordForEmail).toHaveBeenCalledWith('ana@example.com', {
                redirectTo:
                    'https://develop.controlmanager.cloud/api/auth/callback?next=%2Fes%2Fauth%2Freset-password',
            });
        });
    });

    describe('static checks on auth components & client env reads', () => {
        it('removes hardcoded getxobelaeskola.cloud and unsafe .includes("localhost") from auth components', () => {
            const googleBtn = fs.readFileSync(
                path.join(APP_ROOT, 'src/components/auth/GoogleAuthButton.tsx'),
                'utf8'
            );
            const registerForm = fs.readFileSync(
                path.join(APP_ROOT, 'src/components/auth/RegisterForm.tsx'),
                'utf8'
            );
            const forgotPassword = fs.readFileSync(
                path.join(APP_ROOT, 'src/app/[locale]/auth/forgot-password/ForgotPasswordClient.tsx'),
                'utf8'
            );

            expect(googleBtn).not.toContain('getxobelaeskola.cloud');
            expect(googleBtn).not.toContain(".includes('localhost')");
            expect(googleBtn).not.toContain('.includes("localhost")');
            expect(registerForm).not.toContain('getxobelaeskola.cloud');
            expect(forgotPassword).not.toContain('getxobelaeskola.cloud');
        });

        it('client-imported modules read process.env.NEXT_PUBLIC_* via literal static property accesses', () => {
            const supabaseClient = fs.readFileSync(
                path.join(APP_ROOT, 'src/lib/supabase/client.ts'),
                'utf8'
            );
            const oauthRedirect = fs.readFileSync(
                path.join(APP_ROOT, 'src/lib/auth/oauth-redirect.ts'),
                'utf8'
            );

            expect(supabaseClient).toContain('process.env.NEXT_PUBLIC_APP_ENV');
            expect(supabaseClient).toContain('process.env.NEXT_PUBLIC_APP_URL');
            expect(supabaseClient).toContain('process.env.NEXT_PUBLIC_SUPABASE_URL');
            expect(supabaseClient).toContain('process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY');
            expect(supabaseClient).not.toMatch(/isDevelopTarget\(\s*process\.env\s*\)/);
            expect(supabaseClient).not.toMatch(/assertValidDevelopSupabaseEnv\(\s*process\.env\s*\)/);

            expect(oauthRedirect).toContain('process.env.NEXT_PUBLIC_APP_URL');
            expect(oauthRedirect).toContain('process.env.NEXT_PUBLIC_APP_ENV');
            expect(oauthRedirect).toContain('process.env.NEXT_PUBLIC_SITE_URL');
            expect(oauthRedirect).not.toMatch(/isDevelopTarget\(\s*process\.env\s*\)/);
        });
    });
});
