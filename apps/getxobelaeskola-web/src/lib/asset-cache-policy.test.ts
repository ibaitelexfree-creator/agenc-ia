import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
    ASSET_CACHE_POLICIES,
    buildAssetHeaders,
    createNextConfig,
} from '../../next.config.mjs';
import { corsHeaders } from './api-headers';

vi.mock('@/lib/supabase/server', () => ({
    createClient: vi.fn(() => ({
        auth: {
            getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
        },
    })),
}));

vi.mock('@/lib/supabase/admin', () => ({
    createAdminClient: vi.fn(),
}));

import { GET as getNewsletterStatus, dynamic as newsletterDynamic } from '../app/api/newsletter/status/route';

const APP_ROOT = path.resolve(__dirname, '../..');
const REPO_ROOT = path.resolve(APP_ROOT, '../..');

function findHeaderRule(rules: Array<{ source: string; headers: Array<{ key: string; value: string }> }>, source: string) {
    return rules.find((rule) => rule.source === source);
}

function getHeaderValue(
    rule: { source: string; headers: Array<{ key: string; value: string }> } | undefined,
    key: string
): string | undefined {
    return rule?.headers.find((h) => h.key.toLowerCase() === key.toLowerCase())?.value;
}

describe('Asset cache policy & Next.js headers regression (R3)', () => {
    it('exports expected cache policy constants and bounded mutable media caching', () => {
        expect(ASSET_CACHE_POLICIES).toEqual({
            IMMUTABLE_VERSIONED: 'public, max-age=31536000, immutable',
            MUTABLE_MEDIA_BOUNDED: 'public, max-age=604800, stale-while-revalidate=86400',
            SERVICE_WORKER: 'public, max-age=0, must-revalidate',
        });

        const rules = buildAssetHeaders(false);
        for (const source of ['/images/:path*', '/images/_r/:path*', '/videos/:path*']) {
            const rule = findHeaderRule(rules, source);
            expect(rule, `Missing header rule for ${source}`).toBeDefined();
            const cacheControl = getHeaderValue(rule, 'Cache-Control');
            expect(cacheControl).toBe('public, max-age=604800, stale-while-revalidate=86400');
            expect(cacheControl).not.toContain('immutable');
        }
    });

    it('sets no-cache must-revalidate on /sw.js and does not override /_next/static/:path*', async () => {
        const cfg = createNextConfig({} as unknown as NodeJS.ProcessEnv, { phase: 'phase-development-server' });
        const rules = await cfg.headers!();

        const swRule = findHeaderRule(rules, '/sw.js');
        expect(swRule).toBeDefined();
        expect(getHeaderValue(swRule, 'Cache-Control')).toBe('public, max-age=0, must-revalidate');

        const nextStaticRule = findHeaderRule(rules, '/_next/static/:path*');
        expect(nextStaticRule).toBeUndefined();
    });

    it('preserves security headers on /:path* without adding public Cache-Control on HTML/API routes', () => {
        const rules = buildAssetHeaders(false);
        const catchAllRule = findHeaderRule(rules, '/:path*');
        expect(catchAllRule).toBeDefined();

        expect(getHeaderValue(catchAllRule, 'X-Frame-Options')).toBe('SAMEORIGIN');
        expect(getHeaderValue(catchAllRule, 'Content-Security-Policy')).toContain("frame-ancestors 'self'");
        expect(getHeaderValue(catchAllRule, 'X-Content-Type-Options')).toBe('nosniff');
        expect(getHeaderValue(catchAllRule, 'Referrer-Policy')).toBe('strict-origin-when-cross-origin');
        expect(getHeaderValue(catchAllRule, 'Cache-Control')).toBeUndefined();
    });

    it('preserves personalized API no-store behavior and CORS helper header isolation', async () => {
        expect(newsletterDynamic).toBe('force-dynamic');
        const res = await getNewsletterStatus();
        expect(res.status).toBe(401);
        expect(res.headers.get('Cache-Control')).toBe('no-store');

        const cors = corsHeaders(new Request('https://develop.controlmanager.cloud/api/test'));
        expect(cors['Cache-Control']).toBeUndefined();
    });

    it('returns empty headers for Capacitor builds and preserves next.config.mjs performance flags', async () => {
        expect(buildAssetHeaders(true)).toEqual([]);

        const capCfg = createNextConfig({ IS_CAPACITOR: 'true' } as unknown as NodeJS.ProcessEnv, { phase: 'phase-development-server' });
        expect(await capCfg.headers!()).toEqual([]);

        const webCfg = createNextConfig({} as unknown as NodeJS.ProcessEnv, { phase: 'phase-development-server' });
        expect(webCfg.productionBrowserSourceMaps).toBe(false);
        expect(webCfg.images?.loader).toBe('custom');
        expect(webCfg.trailingSlash).toBe(true);
        expect(webCfg.poweredByHeader).toBe(false);
        expect(webCfg.experimental?.instrumentationHook).toBe(true);
    });

    it('preserves Traefik compression exclusion for binary video/image media in docker-compose.develop.yml', () => {
        const compose = fs.readFileSync(path.join(REPO_ROOT, 'docker-compose.develop.yml'), 'utf8');
        expect(compose).toContain(
            'traefik.http.middlewares.getxo-dev-compress.compress.excludedcontenttypes=video/mp4,video/webm,image/webp,image/avif'
        );
    });
});
