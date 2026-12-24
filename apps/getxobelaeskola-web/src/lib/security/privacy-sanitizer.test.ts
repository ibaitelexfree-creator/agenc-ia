import { describe, it, expect } from 'vitest';
import {
    sanitizePublicAvatarUrl,
    escapeJsonLd,
    sanitizeHtml,
} from './privacy-sanitizer';
import { buildAssetHeaders } from '../../../next.config.mjs';

describe('sanitizePublicAvatarUrl (CRIT-06)', () => {
    it('strips children_json: payloads from avatar_url', () => {
        const payload = 'children_json:[{"nombre":"Ane","dni":"12345678A","alergias":"Ninguna"}]';
        expect(sanitizePublicAvatarUrl(payload)).toBeNull();
        expect(sanitizePublicAvatarUrl(`  ${payload}  `)).toBeNull();
        expect(sanitizePublicAvatarUrl('CHILDREN_JSON:[]')).toBeNull();
    });

    it('strips dangerous URI schemes', () => {
        expect(sanitizePublicAvatarUrl('javascript:alert(1)')).toBeNull();
        expect(sanitizePublicAvatarUrl('vbscript:msgbox(1)')).toBeNull();
        expect(sanitizePublicAvatarUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    });

    it('preserves valid avatar URLs', () => {
        expect(sanitizePublicAvatarUrl('https://lh3.googleusercontent.com/a/avatar.jpg')).toBe(
            'https://lh3.googleusercontent.com/a/avatar.jpg'
        );
        expect(sanitizePublicAvatarUrl('/images/default-avatar.png')).toBe('/images/default-avatar.png');
    });

    it('returns null for empty or nullish values', () => {
        expect(sanitizePublicAvatarUrl(null)).toBeNull();
        expect(sanitizePublicAvatarUrl(undefined)).toBeNull();
        expect(sanitizePublicAvatarUrl('   ')).toBeNull();
    });
});

describe('escapeJsonLd', () => {
    it('escapes </script>, <, >, and & characters', () => {
        const escaped = escapeJsonLd({
            name: 'Test </script><script>alert(1)</script> & Co',
        });
        expect(escaped).not.toContain('</script>');
        expect(escaped).not.toContain('<');
        expect(escaped).not.toContain('>');
        expect(escaped).not.toContain('&');
        expect(escaped).toContain('\\u003c/script\\u003e');
        expect(escaped).toContain('\\u0026');
    });
});

describe('sanitizeHtml', () => {
    it('removes script/iframe tags, inline event handlers, and javascript: URIs', () => {
        const dirty =
            '<p onclick="alert(1)">Hola</p><script>alert(2)</script><iframe src="https://evil.com"></iframe><a href="javascript:alert(3)">Click</a>';
        const clean = sanitizeHtml(dirty);
        expect(clean).not.toContain('<script');
        expect(clean).not.toContain('<iframe');
        expect(clean).not.toContain('onclick=');
        expect(clean).not.toContain('javascript:');
        expect(clean).toContain('<p>Hola</p>');
    });

    it('preserves safe HTML formatting', () => {
        const safe = '<p>Curso de <strong>vela</strong> en <a href="/es/courses">Getxo</a>.</p>';
        expect(sanitizeHtml(safe)).toBe(safe);
    });
});

describe('CSP headers in next.config.mjs', () => {
    it('includes hardened Content-Security-Policy directives', () => {
        const rules = buildAssetHeaders(false);
        const catchAll = rules.find((r: any) => r.source === '/:path*');
        expect(catchAll).toBeDefined();
        const csp = catchAll?.headers.find((h: any) => h.key === 'Content-Security-Policy')?.value;
        expect(csp).toBeDefined();
        expect(csp).toContain("default-src 'self'");
        expect(csp).toContain("object-src 'none'");
        expect(csp).toContain("base-uri 'self'");
        expect(csp).toContain('frame-ancestors');
    });
});
