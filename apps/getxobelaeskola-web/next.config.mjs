import createNextIntlPlugin from 'next-intl/plugin';
import { PHASE_PRODUCTION_BUILD } from 'next/constants.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import {
    assertValidDevelopAppUrl,
    isDevelopTarget,
    resolveNextPublicSupabaseEnv,
} from './src/lib/supabase/env-validation.mjs';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const withNextIntl = createNextIntlPlugin('./i18n.ts');

export const ASSET_CACHE_POLICIES = Object.freeze({
    IMMUTABLE_VERSIONED: 'public, max-age=31536000, immutable',
    MUTABLE_MEDIA_BOUNDED: 'public, max-age=604800, stale-while-revalidate=86400',
    SERVICE_WORKER: 'public, max-age=0, must-revalidate',
});

export function buildAssetHeaders(isCapacitor = false) {
    if (isCapacitor) return [];
    return [
        {
            source: '/images/:path*',
            headers: [{ key: 'Cache-Control', value: ASSET_CACHE_POLICIES.MUTABLE_MEDIA_BOUNDED }],
        },
        {
            source: '/images/_r/:path*',
            headers: [{ key: 'Cache-Control', value: ASSET_CACHE_POLICIES.MUTABLE_MEDIA_BOUNDED }],
        },
        {
            source: '/videos/:path*',
            headers: [{ key: 'Cache-Control', value: ASSET_CACHE_POLICIES.MUTABLE_MEDIA_BOUNDED }],
        },
        {
            source: '/sw.js',
            headers: [{ key: 'Cache-Control', value: ASSET_CACHE_POLICIES.SERVICE_WORKER }],
        },
        {
            source: '/:path*',
            headers: [
                { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
                {
                    key: 'Content-Security-Policy',
                    value: [
                        "default-src 'self'",
                        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://va.vercel-scripts.com",
                        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
                        "img-src 'self' data: blob: https:",
                        "font-src 'self' data: https://fonts.gstatic.com",
                        "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.stripe.com https://vitals.vercel-insights.com",
                        "frame-src 'self' https://js.stripe.com https://hooks.stripe.com",
                        "object-src 'none'",
                        "base-uri 'self'",
                        "form-action 'self'",
                        "frame-ancestors 'self' https://getxobelaeskola.com https://www.getxobelaeskola.com https://*.getxobelaeskola.com https://getxobelaeskola.cloud https://www.getxobelaeskola.cloud https://*.getxobelaeskola.cloud",
                    ].join('; '),
                },
                { key: 'X-Content-Type-Options', value: 'nosniff' },
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
                { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
            ],
        },
    ];
}

export function createNextConfig(env = process.env, options = {}) {
    const isCapacitor = env?.IS_CAPACITOR === 'true';
    const isBuildPhase = options?.phase === PHASE_PRODUCTION_BUILD;
    const resolvedEnv = resolveNextPublicSupabaseEnv(env, { isBuildPhase });

    if (isDevelopTarget(env) && isBuildPhase) {
        const validApp = assertValidDevelopAppUrl(env, { requireHttps: true });
        resolvedEnv.NEXT_PUBLIC_APP_ENV = 'develop';
        resolvedEnv.NEXT_PUBLIC_APP_URL = validApp.origin;
    }

    /** @type {import('next').NextConfig} */
    return {
        productionBrowserSourceMaps: false,
        trailingSlash: true,
        images: {
            loader: 'custom',
            loaderFile: './src/lib/imageLoader.ts',
            deviceSizes: [400, 640, 800, 1080, 1280, 1920],
            imageSizes: [96, 200, 400],
            minimumCacheTTL: 31536000,
            remotePatterns: [
                { protocol: 'https', hostname: 'images.unsplash.com' },
                { protocol: 'https', hostname: 'images.pexels.com' },
                { protocol: 'https', hostname: '**.supabase.co' },
                { protocol: 'https', hostname: 'getxobelaeskola.com' },
                { protocol: 'https', hostname: 'www.getxobelaeskola.com' },
                { protocol: 'https', hostname: 'getxobelaeskola.cloud' },
                { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
                { protocol: 'https', hostname: 'modern.getxobelaeskola.cloud' },
            ],
        },
        eslint: { ignoreDuringBuilds: true },
        typescript: { ignoreBuildErrors: true },
        compress: true,
        poweredByHeader: false,
        output: isCapacitor ? 'export' : 'standalone',
        staticPageGenerationTimeout: 600,
        experimental: {
            instrumentationHook: true,
        },
        transpilePackages: isCapacitor ? [
            '@capacitor/core',
            '@capacitor/android',
            '@capacitor/ios',
            '@capacitor/geolocation',
            '@capacitor/network',
            '@capacitor/push-notifications'
        ] : [],
        env: resolvedEnv,
        async headers() {
            return buildAssetHeaders(isCapacitor);
        },
        async redirects() {
            if (isCapacitor) return [];
            return [
                { source: '/admin', destination: '/es/staff', permanent: false },
                { source: '/:locale/admin', destination: '/:locale/staff', permanent: false }
            ];
        },
        webpack: (config) => {
            config.infrastructureLogging = { level: 'error' };
            return config;
        },
    };
}

export default function nextConfigFactory(phase) {
    return withNextIntl(createNextConfig(process.env, { phase }));
}
