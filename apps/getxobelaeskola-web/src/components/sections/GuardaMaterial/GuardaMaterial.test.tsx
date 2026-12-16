import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createTranslator, NextIntlClientProvider } from 'next-intl';
import GuardaMaterial from './index';

// Polyfill browser APIs not provided by vitest.setup.ts / jsdom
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

if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string): MediaQueryList => ({
      matches: false,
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
const LOCALES = ['es', 'eu', 'en', 'fr'] as const;
type SupportedLocale = (typeof LOCALES)[number];

const EMOJI_PATTERN = new RegExp(
  '[\\p{Extended_Pictographic}\\u2600-\\u27BF\\uFE0F\\u200D]',
  'u'
);
const FORBIDDEN_EMOJIS = ['⛵', '💨', '🛶', '⚓', '🏄‍♀️', '🏄', '📦', '🔑', '🚣', '🚿'];

const REQUIRED_IMAGE_PATHS = [
  '/images/about-own-pontoon.jpg',
  '/images/about-patio.jpg',
  '/images/420.jpg',
  '/images/windsurf-board-mooring.jpg',
  '/images/kayak-1-person.webp',
  '/images/double-canoe-mooring.jpg',
] as const;

const EXPECTED_TARIFFS = [
  { id: 'velero', nameEs: 'Velero de vela ligera', amount: '50', periodEs: 'mes' },
  { id: 'windsurf', nameEs: 'Tabla de windsurf', amount: '300', periodEs: 'año' },
  { id: 'piragua_normal', nameEs: 'Piragua de tamaño normal', amount: '25', periodEs: 'mes' },
  { id: 'piragua_grande', nameEs: 'Piragua de tamaño grande', amount: '30', periodEs: 'mes' },
] as const;

type JsonRecord = Record<string, unknown>;

function loadMessages(locale: SupportedLocale): JsonRecord {
  const filePath = path.join(APP_DIR, 'messages', `${locale}.json`);
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as JsonRecord;
}

function collectLeafStrings(node: unknown, prefix = ''): Array<{ path: string; value: string }> {
  if (typeof node === 'string') {
    return [{ path: prefix, value: node }];
  }
  if (Array.isArray(node)) {
    return node.flatMap((item, idx) => collectLeafStrings(item, `${prefix}[${idx}]`));
  }
  if (node !== null && typeof node === 'object') {
    return Object.entries(node as JsonRecord).flatMap(([key, val]) =>
      collectLeafStrings(val, prefix ? `${prefix}.${key}` : key)
    );
  }
  return [];
}

function renderWithLocale(locale: SupportedLocale, onError?: (err: Error) => void) {
  const messages = loadMessages(locale);
  return render(
    <NextIntlClientProvider locale={locale} messages={messages} onError={onError}>
      <GuardaMaterial />
    </NextIntlClientProvider>
  );
}

describe('GuardaMaterial acceptance suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  describe('i18n contract & zero-emoji invariant across es/eu/en/fr', () => {
    it('defines identical guarda_material key structures and resolves every key without MISSING_MESSAGE', () => {
      const esMessages = loadMessages('es');
      const esGuarda = esMessages.guarda_material;
      expect(esGuarda).toBeDefined();

      const esLeaves = collectLeafStrings(esGuarda);
      expect(esLeaves.length).toBeGreaterThan(0);
      const expectedPaths = esLeaves.map((entry) => entry.path).sort();

      const errors: string[] = [];

      for (const locale of LOCALES) {
        const dict = loadMessages(locale);
        const guarda = dict.guarda_material;
        expect(guarda, `[${locale}] missing guarda_material namespace`).toBeDefined();

        const leaves = collectLeafStrings(guarda);
        const leafPaths = leaves.map((entry) => entry.path).sort();
        expect(leafPaths, `[${locale}] guarda_material key mismatch vs es.json`).toEqual(expectedPaths);

        const translator = createTranslator({
          locale,
          messages: dict,
          namespace: 'guarda_material',
          onError: (err) => {
            errors.push(`[${locale}] ${err.code}: ${err.message}`);
          },
        });

        for (const { path: keyPath, value } of leaves) {
          expect(value.trim().length, `[${locale}] empty string at guarda_material.${keyPath}`).toBeGreaterThan(0);
          const resolved = translator(keyPath as never);
          expect(resolved, `[${locale}] failed to resolve guarda_material.${keyPath}`).toBe(value);
        }
      }

      expect(errors).toEqual([]);
    });

    it('enforces exact tariff figures (50, 300, 25, 30) with € and zero emojis across all 4 locales', () => {
      for (const locale of LOCALES) {
        const dict = loadMessages(locale);
        const guarda = dict.guarda_material as {
          pricing: {
            currency: string;
            plans: Record<string, { amount: string; period: string; price_label: string; name: string }>;
          };
          carousel: {
            items: Record<string, { title: string; price_badge: string }>;
          };
        };

        expect(guarda.pricing.currency, `[${locale}] currency`).toBe('€');

        for (const tariff of EXPECTED_TARIFFS) {
          const plan = guarda.pricing.plans[tariff.id];
          const carouselItem = guarda.carousel.items[tariff.id];

          expect(plan, `[${locale}] missing pricing.plans.${tariff.id}`).toBeDefined();
          expect(carouselItem, `[${locale}] missing carousel.items.${tariff.id}`).toBeDefined();
          expect(plan.amount, `[${locale}] wrong amount for ${tariff.id}`).toBe(tariff.amount);
          expect(plan.price_label, `[${locale}] price_label missing amount`).toContain(tariff.amount);
          expect(plan.price_label, `[${locale}] price_label missing €`).toContain('€');
          expect(carouselItem.price_badge, `[${locale}] price_badge missing amount`).toContain(tariff.amount);
          expect(carouselItem.price_badge, `[${locale}] price_badge missing €`).toContain('€');
        }

        const leaves = collectLeafStrings(guarda);
        for (const { path: keyPath, value } of leaves) {
          expect(
            EMOJI_PATTERN.test(value),
            `[${locale}] unexpected emoji in guarda_material.${keyPath}: "${value}"`
          ).toBe(false);
          for (const forbidden of FORBIDDEN_EMOJIS) {
            expect(
              value.includes(forbidden),
              `[${locale}] forbidden emoji ${forbidden} in guarda_material.${keyPath}`
            ).toBe(false);
          }
        }
      }
    });
  });

  describe('GuardaMaterial rendered black-box behavior (es)', () => {
    it('renders semantic <h1> immediately without waiting for dynamic client hydration', () => {
      const i18nErrors: string[] = [];
      renderWithLocale('es', (err) => i18nErrors.push(err.message));

      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toBeInTheDocument();
      expect(heading.textContent).toMatch(/Guarda tu/i);
      expect(heading.textContent).toMatch(/material/i);
      expect(i18nErrors).toEqual([]);
    });

    it('renders all 4 equipment categories and dedicated #tarifas pricing zone with exact prices immediately', () => {
      const { container } = renderWithLocale('es');

      for (const tariff of EXPECTED_TARIFFS) {
        expect(screen.getAllByText(tariff.nameEs).length).toBeGreaterThanOrEqual(2);
      }

      const tarifasSection = container.querySelector('#tarifas');
      expect(tarifasSection).not.toBeNull();
      const tarifasScope = within(tarifasSection as HTMLElement);

      for (const tariff of EXPECTED_TARIFFS) {
        expect(tarifasScope.getByText(tariff.nameEs)).toBeInTheDocument();
      }

      const normalizedPricingText = (tarifasSection?.textContent ?? '').replace(/\s+/g, ' ');
      expect(normalizedPricingText).toMatch(/50\s*€\s*\/\s*mes/i);
      expect(normalizedPricingText).toMatch(/300\s*€\s*\/\s*año/i);
      expect(normalizedPricingText).toMatch(/25\s*€\s*\/\s*mes/i);
      expect(normalizedPricingText).toMatch(/30\s*€\s*\/\s*mes/i);
      expect(normalizedPricingText).not.toMatch(/(?:^|\D)0\s*€/);
    });

    it('renders zero Unicode emojis anywhere in the rendered DOM text', () => {
      const { container } = renderWithLocale('es');
      const fullText = container.textContent ?? '';

      expect(EMOJI_PATTERN.test(fullText)).toBe(false);
      for (const forbidden of FORBIDDEN_EMOJIS) {
        expect(fullText.includes(forbidden)).toBe(false);
      }
    });

    it('renders all required real stock photographs with non-empty alt text, disk presence, and imageManifest entries', () => {
      const { container } = renderWithLocale('es');
      const imgs = Array.from(container.querySelectorAll('img'));
      expect(imgs.length).toBeGreaterThanOrEqual(REQUIRED_IMAGE_PATHS.length);

      const renderedSrcs = imgs.map((img) => img.getAttribute('src') ?? '');

      // Ensure old AI placeholder image is no longer used
      expect(renderedSrcs).not.toContain('/images/ai/hero-deck-getxo.webp');

      for (const requiredSrc of REQUIRED_IMAGE_PATHS) {
        const matchingImg = imgs.find((img) => img.getAttribute('src') === requiredSrc);
        expect(matchingImg, `Expected rendered <img> for ${requiredSrc}`).toBeDefined();
        expect(
          (matchingImg?.getAttribute('alt') ?? '').trim().length,
          `Expected non-empty alt text for ${requiredSrc}`
        ).toBeGreaterThan(0);
      }

      const manifest = JSON.parse(
        fs.readFileSync(path.join(APP_DIR, 'src/lib/imageManifest.json'), 'utf8')
      ) as Record<string, { base: string; widths: number[] }>;

      const allLocalImageSrcs = Array.from(
        new Set([...REQUIRED_IMAGE_PATHS, ...renderedSrcs.filter((src) => src.startsWith('/images/'))])
      );

      for (const imageSrc of allLocalImageSrcs) {
        const diskFile = path.join(APP_DIR, 'public', imageSrc.replace(/^\//, ''));
        expect(fs.existsSync(diskFile), `Missing image on disk: ${diskFile}`).toBe(true);

        const manifestEntry = manifest[imageSrc];
        expect(manifestEntry, `Missing imageManifest.json entry for ${imageSrc}`).toBeDefined();
        expect(manifestEntry.widths.length).toBeGreaterThan(0);

        const optimizedVariant = path.join(
          APP_DIR,
          'public',
          `${manifestEntry.base}-${manifestEntry.widths[0]}.webp`.replace(/^\//, '')
        );
        expect(fs.existsSync(optimizedVariant), `Missing _r WebP variant: ${optimizedVariant}`).toBe(true);
      }
    });

    it('updates the equipment spotlight detail when selecting categories in MaterialCarousel', async () => {
      renderWithLocale('es');

      const getCategoryTrigger = (title: string): HTMLElement => {
        const interactiveCandidates = [
          ...screen.queryAllByRole('button'),
          ...screen.queryAllByRole('tab'),
        ];
        const match = interactiveCandidates.find((el) => (el.textContent ?? '').includes(title));
        expect(match, `Expected interactive trigger for category "${title}"`).toBeDefined();
        return match as HTMLElement;
      };

      fireEvent.click(getCategoryTrigger('Tabla de windsurf'));
      await waitFor(() => {
        expect(
          screen.getByText(/Montaje rápido a pocos metros de la zona de agua/i)
        ).toBeInTheDocument();
      });

      fireEvent.click(getCategoryTrigger('Piragua de tamaño grande'));
      await waitFor(() => {
        expect(
          screen.getByText(/Anclaje reforzado con amplio margen de maniobra hasta la rampa/i)
        ).toBeInTheDocument();
      });
    });

    it('routes all contact CTAs to /es/contacto/localizacion and contains no broken #contacto anchors', () => {
      const { container } = renderWithLocale('es');
      const anchors = Array.from(container.querySelectorAll('a'));

      const brokenAnchors = anchors.filter((a) => (a.getAttribute('href') ?? '').includes('#contacto'));
      expect(brokenAnchors).toEqual([]);

      const contactLinks = anchors.filter((a) =>
        /^\/es\/contacto\/localizacion(\?.*)?$/.test(a.getAttribute('href') ?? '')
      );
      expect(contactLinks.length).toBeGreaterThanOrEqual(2);

      const ratesJumpLink = anchors.find((a) => a.getAttribute('href') === '#tarifas');
      expect(ratesJumpLink).toBeDefined();
    });

    it('does not wrap CTA links in focusable div[tabindex] elements in #tarifas or ClosingCTA', () => {
      const { container } = renderWithLocale('es');
      const ctaLinks = Array.from(
        container.querySelectorAll(
          '#tarifas a, section[aria-labelledby="closing-cta-heading"] a, #guarda-material a'
        )
      );
      expect(ctaLinks.length).toBeGreaterThanOrEqual(6);
      for (const link of ctaLinks) {
        expect(link.closest('div[tabindex]')).toBeNull();
      }
    });
  });

  describe('Locale-agnostic accessibility & non-Spanish rendering', () => {
    it('omits hardcoded Spanish aria-label when rendered in en and eu locales', () => {
      for (const locale of ['en', 'eu'] as const) {
        const i18nErrors: string[] = [];
        const { container } = renderWithLocale(locale, (err) => i18nErrors.push(err.message));

        expect(i18nErrors).toEqual([]);
        expect(container.querySelector('[aria-label="Guarda tu material deportivo"]')).toBeNull();

        const elementsWithAriaLabel = Array.from(container.querySelectorAll('[aria-label]'));
        for (const el of elementsWithAriaLabel) {
          expect(el.getAttribute('aria-label') ?? '').not.toMatch(/Guarda tu material/i);
        }

        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading).toBeInTheDocument();
        expect((heading.textContent ?? '').trim().length).toBeGreaterThan(0);

        const anchors = Array.from(container.querySelectorAll('a'));
        const localizedContactLinks = anchors.filter((a) =>
          new RegExp(`^\\/${locale}\\/contacto\\/localizacion(\\?.*)?$`).test(
            a.getAttribute('href') ?? ''
          )
        );
        expect(localizedContactLinks.length).toBeGreaterThanOrEqual(2);

        cleanup();
      }
    });
  });
});
