import manifest from './imageManifest.json';

type LegacyEntry = { base: string; widths: number[] };
type VariantsEntry = { width?: number; height?: number; variants: Record<string, string> };
type Entry = LegacyEntry | VariantsEntry;
const entries: Record<string, Entry> = manifest;

function resolveEntryUrl(entry: Entry, width: number): string {
    if ('widths' in entry) {
        const w = entry.widths.find((x) => x >= width) ?? entry.widths[entry.widths.length - 1];
        return `${entry.base}-${w}.webp`;
    }
    const widths = Object.keys(entry.variants)
        .map(Number)
        .filter((n) => !Number.isNaN(n))
        .sort((a, b) => a - b);
    const w = widths.find((x) => x >= width) ?? widths[widths.length - 1];
    return entry.variants[String(w)];
}

/**
 * Global next/image loader. Local /images/* files are served from pre-generated
 * static WebP variants (no runtime resizing, CDN-cacheable, works in Capacitor).
 * Remote images keep working through provider query params or the original URL.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
    if (src.startsWith('/')) {
        let key = src.split('?')[0];
        try { key = decodeURI(key); } catch { /* keep raw */ }
        const entry = entries[key];
        if (entry) {
            return resolveEntryUrl(entry, width);
        }
        return src;
    }

    try {
        const url = new URL(src);
        if (url.hostname.includes('unsplash.com')) {
            url.searchParams.set('w', String(width));
            url.searchParams.set('q', String(quality || 75));
            url.searchParams.set('auto', 'format');
            return url.toString();
        }
        if (url.hostname.includes('pexels.com')) {
            url.searchParams.set('auto', 'compress');
            url.searchParams.set('w', String(width));
            return url.toString();
        }
    } catch { /* fall through */ }
    return src;
}
