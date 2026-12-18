import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import GuardaMaterial from './index';
import { FramerProvider } from '../../providers/FramerProvider';
import imageLoader from '../../../lib/imageLoader';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin: string = '0px';
  readonly thresholds: ReadonlyArray<number> = [0];
  constructor(private readonly callback: IntersectionObserverCallback) {}
  observe = (target: Element): void => {
    this.callback(
      [
        {
          boundingClientRect: target.getBoundingClientRect(),
          intersectionRatio: 1,
          intersectionRect: target.getBoundingClientRect(),
          isIntersecting: true,
          rootBounds: null,
          target,
          time: Date.now(),
        },
      ],
      this
    );
  };
  unobserve = (): void => {};
  disconnect = (): void => {};
  takeRecords = (): IntersectionObserverEntry[] => [];
}

class MockResizeObserver implements ResizeObserver {
  observe = (): void => {};
  unobserve = (): void => {};
  disconnect = (): void => {};
}

if (typeof globalThis.IntersectionObserver === 'undefined') {
  Object.defineProperty(globalThis, 'IntersectionObserver', {
    writable: true,
    configurable: true,
    value: MockIntersectionObserver,
  });
}

if (typeof globalThis.ResizeObserver === 'undefined') {
  Object.defineProperty(globalThis, 'ResizeObserver', {
    writable: true,
    configurable: true,
    value: MockResizeObserver,
  });
}

vi.mock('next/image', () => ({
  default: ({
    src,
    alt,
    fill: _fill,
    priority: _priority,
    sizes: _sizes,
    quality: _quality,
    placeholder: _placeholder,
    blurDataURL: _blurDataURL,
    loader: _loader,
    unoptimized: _unoptimized,
    ...rest
  }: Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
    src: string | { src: string };
    fill?: boolean;
    priority?: boolean;
    sizes?: string;
    quality?: number;
    placeholder?: string;
    blurDataURL?: string;
    loader?: unknown;
    unoptimized?: boolean;
  }) => {
    const resolvedSrc = typeof src === 'string' ? src : src?.src ?? '';
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={resolvedSrc} alt={alt ?? ''} {...rest} />;
  },
}));

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    prefetch: _prefetch,
    replace: _replace,
    scroll: _scroll,
    shallow: _shallow,
    ...rest
  }: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
    href: string | { pathname?: string };
    prefetch?: boolean;
    replace?: boolean;
    scroll?: boolean;
    shallow?: boolean;
  }) => {
    const resolvedHref = typeof href === 'string' ? href : href?.pathname ?? '';
    return (
      <a href={resolvedHref} {...rest}>
        {children}
      </a>
    );
  },
}));

const APP_DIR = path.resolve(__dirname, '../../../..');
const CSS_PATH = path.join(__dirname, 'GuardaMaterial.module.css');
const LOCALES = ['es', 'eu', 'en', 'fr'] as const;
const EMOJI_REGEX = new RegExp('[\\p{Extended_Pictographic}\\u2600-\\u27BF\\uFE0F\\u200D]', 'u');

function loadMessages(locale: string): Record<string, unknown> {
  return JSON.parse(fs.readFileSync(path.join(APP_DIR, 'messages', `${locale}.json`), 'utf8')) as Record<string, unknown>;
}

function setReducedMotion(matches: boolean): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string): MediaQueryList => ({
      matches: query.includes('prefers-reduced-motion') ? matches : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function contrastRatio(hexA: string, hexB: string): number {
  const lum = (rgb: [number, number, number]): number => {
    const [r, g, b] = rgb.map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const l1 = lum(hexToRgb(hexA));
  const l2 = lum(hexToRgb(hexB));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe('GuardaMaterial Gate 2 empirical regressions', () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('contains zero Unicode emojis across product source files, route page, and all 4 locales', () => {
    const walk = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(full) : [full];
      });

    const sourceFiles = [
      ...walk(__dirname).filter((f) => !f.endsWith('.test.tsx') && !f.endsWith('.test.ts')),
      ...walk(path.join(APP_DIR, 'src/app/[locale]/servicios/material')),
    ];

    for (const file of sourceFiles) {
      const content = fs.readFileSync(file, 'utf8');
      expect(EMOJI_REGEX.test(content), `Unexpected emoji in ${file}`).toBe(false);
    }

    for (const locale of LOCALES) {
      const dict = loadMessages(locale);
      const serialized = JSON.stringify(dict.guarda_material);
      expect(EMOJI_REGEX.test(serialized), `Unexpected emoji in messages/${locale}.json`).toBe(false);
    }
  });

  it('resolves every referenced image in public/, imageManifest.json, and imageLoader _r variants', () => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(APP_DIR, 'src/lib/imageManifest.json'), 'utf8')
    ) as Record<string, { base: string; widths: number[] }>;

    const filesToInspect = [
      path.join(__dirname, 'components/HeroSection.tsx'),
      path.join(__dirname, 'components/ValueProps.tsx'),
      path.join(__dirname, 'components/MaterialCarousel.tsx'),
      path.join(APP_DIR, 'src/app/[locale]/servicios/material/page.tsx'),
    ];

    const referencedImages = new Set<string>();
    for (const file of filesToInspect) {
      const srcText = fs.readFileSync(file, 'utf8');
      const matches = srcText.match(/\/images\/[A-Za-z0-9_./-]+/g) ?? [];
      for (const m of matches) referencedImages.add(m);
    }

    expect(referencedImages.size).toBeGreaterThanOrEqual(6);

    for (const imgPath of referencedImages) {
      const publicDiskPath = path.join(APP_DIR, 'public', imgPath.replace(/^\//, ''));
      expect(fs.existsSync(publicDiskPath), `Missing source asset: ${publicDiskPath}`).toBe(true);

      const entry = manifest[imgPath];
      expect(entry, `Missing imageManifest.json entry for ${imgPath}`).toBeDefined();

      for (const reqWidth of [384, 640, 828, 1080, 1920]) {
        const loaderUrl = imageLoader({ src: imgPath, width: reqWidth });
        const variantPath = path.join(APP_DIR, 'public', loaderUrl.replace(/^\//, ''));
        expect(fs.existsSync(variantPath), `Missing imageLoader output on disk: ${variantPath}`).toBe(true);
      }
    }
  });

  for (const locale of LOCALES) {
    for (const reducedMotion of [false, true]) {
      it(`SSR renderToString and client hydrateRoot succeed cleanly for locale=${locale}, reducedMotion=${reducedMotion}`, async () => {
        setReducedMotion(reducedMotion);
        const messages = loadMessages(locale);
        const intlErrors: string[] = [];
        const hydrationErrors: string[] = [];

        vi.spyOn(console, 'error').mockImplementation((...args) => {
          const msg = args.map(String).join(' ');
          if (msg.includes('useLayoutEffect does nothing on the server')) return;
          hydrationErrors.push(msg);
        });
        vi.spyOn(console, 'warn').mockImplementation((...args) => {
          hydrationErrors.push(args.map(String).join(' '));
        });

        const ssrHtml = renderToString(
          <NextIntlClientProvider
            locale={locale}
            messages={messages}
            onError={(err) => intlErrors.push(`${err.code}: ${err.message}`)}
          >
            <FramerProvider>
              <GuardaMaterial />
            </FramerProvider>
          </NextIntlClientProvider>
        );

        expect(intlErrors).toEqual([]);
        expect(ssrHtml).toContain('<h1');
        expect(ssrHtml).toContain('>50<');
        expect(ssrHtml).toContain('>300<');
        expect(ssrHtml).toContain('>25<');
        expect(ssrHtml).toContain('>30<');
        expect(ssrHtml).not.toMatch(/(?:^|>|\s)0\s*€/);
        expect(ssrHtml).not.toContain('>0<');
        expect(ssrHtml).not.toContain('MISSING_MESSAGE');

        const container = document.createElement('div');
        container.innerHTML = ssrHtml;
        document.body.appendChild(container);

        let root: ReturnType<typeof hydrateRoot> | null = null;
        await act(async () => {
          root = hydrateRoot(
            container,
            <NextIntlClientProvider
              locale={locale}
              messages={messages}
              onError={(err) => intlErrors.push(`${err.code}: ${err.message}`)}
            >
              <FramerProvider>
                <GuardaMaterial />
              </FramerProvider>
            </NextIntlClientProvider>,
            {
              onRecoverableError: (err) => {
                hydrationErrors.push(`RECOVERABLE: ${String(err)}`);
              },
            }
          );
        });

        expect(intlErrors).toEqual([]);
        expect(hydrationErrors).toEqual([]);

        if (root) {
          await act(async () => {
            root!.unmount();
          });
        }
      });
    }
  }

  it('has no self-referential cyclic CSS custom properties (e.g. --font-display: var(--font-display, ...))', () => {
    const css = fs.readFileSync(CSS_PATH, 'utf8');
    const customPropDecls = css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi);
    const cycles: string[] = [];

    for (const match of customPropDecls) {
      const propName = match[1];
      const propValue = match[2];
      const selfRefPattern = new RegExp(`var\\(\\s*${propName}\\b`);
      if (selfRefPattern.test(propValue)) {
        cycles.push(`${propName}: ${propValue}`);
      }
    }

    expect(
      cycles,
      `Cyclic CSS custom properties compute to guaranteed-invalid and break fallbacks: ${cycles.join('; ')}`
    ).toEqual([]);
  });

  it('ensures :focus-visible outline colors on light surfaces meet WCAG 1.4.11 (>= 3.0:1)', () => {
    const css = fs.readFileSync(CSS_PATH, 'utf8');

    const tokenHex: Record<string, string> = {};
    for (const match of css.matchAll(/(--color-[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\s*;/g)) {
      tokenHex[match[1]] = match[2];
    }

    const lightSelectors: Array<{ selector: string; bgHex: string }> = [
      { selector: '.materialCardBtn', bgHex: tokenHex['--color-salt'] ?? '#ffffff' },
      { selector: '.spotlightLink', bgHex: tokenHex['--color-foam'] ?? '#f4f8fb' },
      { selector: '.pricingCardCta', bgHex: tokenHex['--color-salt'] ?? '#ffffff' },
      { selector: '.pricingMainCta', bgHex: tokenHex['--color-salt'] ?? '#ffffff' },
    ];

    const blocks = Array.from(css.matchAll(/([^{}]+)\{([^{}]+)\}/g));

    for (const { selector, bgHex } of lightSelectors) {
      let resolvedOutlineColor: string | null = null;
      for (const [, selGroup, body] of blocks) {
        if (selGroup.includes(`${selector}:focus-visible`)) {
          const outlineMatch = body.match(/outline(?:-color)?\s*:[^;]*(var\((--color-[a-z0-9-]+)\)|#[0-9a-fA-F]{3,6})/);
          if (outlineMatch) {
            resolvedOutlineColor = outlineMatch[2]
              ? tokenHex[outlineMatch[2]] ?? null
              : outlineMatch[1];
          }
        }
      }

      expect(resolvedOutlineColor, `Missing :focus-visible outline color for ${selector}`).not.toBeNull();
      const ratio = contrastRatio(resolvedOutlineColor!, bgHex);
      expect(
        ratio,
        `${selector}:focus-visible outline (${resolvedOutlineColor}) on ${bgHex} has contrast ${ratio.toFixed(2)}:1 (< 3.0:1)`
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it('does not wrap CTA links in focusable div[tabindex] elements (e.g. from motion.div whileTap)', () => {
    setReducedMotion(false);
    const messages = loadMessages('es');

    const { container } = render(
      <NextIntlClientProvider locale="es" messages={messages}>
        <FramerProvider>
          <GuardaMaterial />
        </FramerProvider>
      </NextIntlClientProvider>
    );

    const divWithTabindex = Array.from(container.querySelectorAll('div[tabindex]'));
    expect(divWithTabindex).toEqual([]);

    const tarifas = container.querySelector('#tarifas');
    expect(tarifas).not.toBeNull();
    expect(Array.from(tarifas!.querySelectorAll('div[tabindex]'))).toEqual([]);

    const closingCta = container.querySelector('section[aria-labelledby="closing-cta-heading"]');
    expect(closingCta).not.toBeNull();
    expect(Array.from(closingCta!.querySelectorAll('div[tabindex]'))).toEqual([]);

    const ctaLinks = Array.from(container.querySelectorAll('a[href*="/contacto/localizacion"]'));
    expect(ctaLinks.length).toBeGreaterThanOrEqual(6);
    for (const link of ctaLinks) {
      expect(link.closest('div[tabindex]')).toBeNull();
    }
  });
});
