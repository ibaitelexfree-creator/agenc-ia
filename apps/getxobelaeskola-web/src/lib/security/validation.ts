import { NextRequest } from 'next/server';
import crypto from 'crypto';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: unknown): value is string {
    return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

/**
 * Sanitizes user input before interpolating into PostgREST .or() / .ilike filters.
 * Strips commas, parentheses, dots, asterisks, percent signs, quotes, and backslashes
 * that could alter PostgREST filter syntax.
 */
export function sanitizePostgrestFilter(input: unknown, maxLength = 100): string {
    if (typeof input !== 'string') return '';
    return input
        .replace(/[,().*%'"\\;]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, maxLength);
}

/**
 * Escapes HTML special characters to prevent HTML injection in emails.
 */
export function escapeHtml(input: unknown): string {
    if (input === null || input === undefined) return '';
    return String(input)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Constant-time secret comparison to prevent timing attacks.
 */
export function timingSafeEqualSecret(provided: string | null | undefined, expected: string | undefined): boolean {
    if (!provided || !expected) return false;
    const a = Buffer.from(provided, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
}

/**
 * Validates and returns a safe origin for Stripe/OAuth redirects.
 * Never trusts raw Origin/Referer headers without allowlist validation.
 */
export function getSafeRedirectOrigin(request: Request | NextRequest): string {
    const allowedOrigins = new Set<string>();
    const envUrls = [
        process.env.NEXT_PUBLIC_APP_URL,
        process.env.NEXT_PUBLIC_SITE_URL,
        process.env.SITE_URL,
    ];
    for (const raw of envUrls) {
        if (raw) {
            try {
                allowedOrigins.add(new URL(raw).origin);
            } catch {
                // ignore invalid env URL
            }
        }
    }
    if (process.env.NODE_ENV !== 'production') {
        allowedOrigins.add('http://localhost:3000');
        allowedOrigins.add('http://127.0.0.1:3000');
    }

    const originHeader = request.headers.get('origin');
    if (originHeader) {
        try {
            const parsed = new URL(originHeader).origin;
            if (allowedOrigins.has(parsed)) {
                return parsed;
            }
        } catch {
            // ignore invalid origin
        }
    }

    const firstAllowed = allowedOrigins.values().next().value;
    return firstAllowed || 'https://getxobelaeskola.com';
}
