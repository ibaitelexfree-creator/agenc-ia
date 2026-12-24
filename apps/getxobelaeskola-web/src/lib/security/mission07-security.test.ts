import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    isValidUuid,
    sanitizePostgrestFilter,
    escapeHtml,
    timingSafeEqualSecret,
    getSafeRedirectOrigin,
} from './validation';

describe('Mission 07 — Security Validation & Helpers', () => {
    describe('isValidUuid', () => {
        it('accepts valid v4 UUIDs', () => {
            expect(isValidUuid('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
        });

        it('rejects non-UUIDs and path traversal / injection strings', () => {
            expect(isValidUuid('')).toBe(false);
            expect(isValidUuid('../etc/passwd')).toBe(false);
            expect(isValidUuid('12345')).toBe(false);
            expect(isValidUuid(null)).toBe(false);
        });
    });

    describe('sanitizePostgrestFilter', () => {
        it('strips PostgREST filter metacharacters', () => {
            const malicious = 'test%,id.eq.admin,nombre.ilike.%';
            const sanitized = sanitizePostgrestFilter(malicious);
            expect(sanitized).not.toContain(',');
            expect(sanitized).not.toContain('.');
            expect(sanitized).not.toContain('%');
            expect(sanitized).not.toContain('(');
            expect(sanitized).not.toContain(')');
        });

        it('caps length to prevent resource exhaustion', () => {
            const longInput = 'a'.repeat(500);
            expect(sanitizePostgrestFilter(longInput, 100).length).toBe(100);
        });
    });

    describe('escapeHtml', () => {
        it('escapes HTML injection payloads', () => {
            const payload = '<script>alert("xss")</script>&\'';
            expect(escapeHtml(payload)).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;&amp;&#39;');
        });
    });

    describe('timingSafeEqualSecret', () => {
        it('returns true for matching secrets and false otherwise', () => {
            expect(timingSafeEqualSecret('super-secret-123', 'super-secret-123')).toBe(true);
            expect(timingSafeEqualSecret('super-secret-124', 'super-secret-123')).toBe(false);
            expect(timingSafeEqualSecret('short', 'super-secret-123')).toBe(false);
            expect(timingSafeEqualSecret(null, 'super-secret-123')).toBe(false);
            expect(timingSafeEqualSecret('super-secret-123', undefined)).toBe(false);
        });
    });

    describe('getSafeRedirectOrigin', () => {
        const originalEnv = process.env;

        beforeEach(() => {
            process.env = { ...originalEnv, NEXT_PUBLIC_APP_URL: 'https://getxobelaeskola.com' };
        });

        afterEach(() => {
            process.env = originalEnv;
        });

        it('rejects untrusted Origin header and falls back to configured origin', () => {
            const req = new Request('https://getxobelaeskola.com/api/checkout', {
                headers: { origin: 'https://evil-attacker.com' },
            });
            expect(getSafeRedirectOrigin(req)).toBe('https://getxobelaeskola.com');
        });

        it('accepts allowlisted Origin header', () => {
            const req = new Request('https://getxobelaeskola.com/api/checkout', {
                headers: { origin: 'https://getxobelaeskola.com' },
            });
            expect(getSafeRedirectOrigin(req)).toBe('https://getxobelaeskola.com');
        });
    });
});
