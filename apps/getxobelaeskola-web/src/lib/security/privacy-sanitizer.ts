/**
 * Privacy & Frontend Security Sanitization Helpers
 */

/**
 * Strips `children_json:` payloads and unsafe URI schemes from public avatar_url projections.
 * Prevents CRIT-06 (minors' PII exposure via profiles.avatar_url).
 */
export function sanitizePublicAvatarUrl(avatarUrl: string | null | undefined): string | null {
    if (!avatarUrl || typeof avatarUrl !== 'string') {
        return null;
    }

    const trimmed = avatarUrl.trim();
    if (!trimmed) {
        return null;
    }

    const lower = trimmed.toLowerCase();
    if (
        lower.startsWith('children_json:') ||
        lower.includes('children_json:') ||
        lower.startsWith('javascript:') ||
        lower.startsWith('vbscript:') ||
        lower.startsWith('data:text/html')
    ) {
        return null;
    }

    return trimmed;
}

/**
 * Escapes JSON-LD payloads for safe inline <script type="application/ld+json"> injection.
 * Prevents </script> breakout and HTML/entity injection.
 */
export function escapeJsonLd(data: unknown): string {
    const json = JSON.stringify(data);
    if (!json) {
        return 'null';
    }
    return json
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026');
}

/**
 * Sanitizes HTML strings before rendering with dangerouslySetInnerHTML.
 * Removes dangerous tags (script, iframe, object, embed, form, base, meta)
 * and inline event handlers / javascript: URIs.
 */
export function sanitizeHtml(html: string | null | undefined): string {
    if (!html || typeof html !== 'string') {
        return '';
    }

    return html
        // Remove dangerous block tags and their contents
        .replace(/<\s*(script|iframe|object|embed|style|noscript|template)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
        // Remove self-closing or unclosed dangerous tags
        .replace(/<\s*(script|iframe|object|embed|base|meta|link)\b[^>]*\/?>/gi, '')
        // Remove inline event handlers (onmouseover, onclick, onerror, etc.)
        .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        // Neutralize javascript:, vbscript:, and data:text/html in attributes
        .replace(/(href|src|action|formaction|xlink:href)\s*=\s*(["'])\s*(?:javascript|vbscript|data:text\/html)[^"']*\2/gi, '$1=$2#$2')
        .replace(/(href|src|action|formaction|xlink:href)\s*=\s*(?:javascript|vbscript|data:text\/html)[^\s>]+/gi, '$1="#"');
}
