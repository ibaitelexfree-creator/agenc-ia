import React from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { domAnimation, LazyMotion } from 'framer-motion';
import { SECTION2_PRODUCTS } from '../materialDemoData';
import {
  clampPointerOffset,
  computeCardTransforms,
  PerspectiveProductCard,
} from '../PerspectiveProductCard';
import { Section2AccessoriesGrid } from '../Section2AccessoriesGrid';
import { Section3TechnicalApparel } from '../Section3TechnicalApparel';
import { MaterialDemoShell } from '../MaterialDemoShell';

vi.mock('next/navigation', () => ({
  useParams: () => ({ locale: 'es' }),
}));

beforeAll(() => {
  if (typeof globalThis.IntersectionObserver === 'undefined') {
    globalThis.IntersectionObserver = class IntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
  }
});

afterEach(() => {
  cleanup();
});

describe('PerspectiveProductCard boundary & extreme pointer math', () => {
  it('handles NaN, Infinity, -0, and extreme coordinates safely in clampPointerOffset', () => {
    expect(clampPointerOffset(Number.NaN)).toBe(0);
    expect(clampPointerOffset(Number.POSITIVE_INFINITY)).toBe(0);
    expect(clampPointerOffset(Number.NEGATIVE_INFINITY)).toBe(0);
    expect(clampPointerOffset(-0)).toBe(-0);
    expect(clampPointerOffset(1e9)).toBe(0.5);
    expect(clampPointerOffset(-1e9)).toBe(-0.5);
    expect(clampPointerOffset(0.5)).toBe(0.5);
    expect(clampPointerOffset(-0.5)).toBe(-0.5);
  });

  it('ignores extreme/NaN pointer coordinates when inactive across all variants', () => {
    for (const variant of ['home-1', 'home-2', 'home-3'] as const) {
      const inactiveNormal = computeCardTransforms(variant, false, 0, 0);
      const inactiveNaN = computeCardTransforms(variant, false, Number.NaN, Number.POSITIVE_INFINITY);
      const inactiveExtreme = computeCardTransforms(variant, false, 9999, -9999);

      expect(inactiveNaN.stageTransform).toBe(inactiveNormal.stageTransform);
      expect(inactiveNaN.productTransform).toBe(inactiveNormal.productTransform);
      expect(inactiveNaN.infoTransform).toBe(inactiveNormal.infoTransform);
      expect(inactiveExtreme.stageTransform).toBe(inactiveNormal.stageTransform);
      expect(inactiveExtreme.productTransform).toBe(inactiveNormal.productTransform);
      expect(inactiveExtreme.infoTransform).toBe(inactiveNormal.infoTransform);
      expect(inactiveExtreme.glareOpacity).toBe(0);
      expect(inactiveNormal.stageTransform).not.toContain('NaN');
      expect(inactiveNormal.productTransform).not.toContain('NaN');
    }
  });

  it('produces finite, clamped transforms at exact boundary corners (±0.5) and beyond (±1e6)', () => {
    for (const variant of ['home-1', 'home-2', 'home-3'] as const) {
      const atCorner = computeCardTransforms(variant, true, 0.5, -0.5);
      const wayBeyond = computeCardTransforms(variant, true, 1e6, -1e6);
      const nanActive = computeCardTransforms(variant, true, Number.NaN, Number.NaN);

      expect(wayBeyond.stageTransform).toBe(atCorner.stageTransform);
      expect(wayBeyond.productTransform).toBe(atCorner.productTransform);
      expect(nanActive.stageTransform).not.toContain('NaN');
      expect(nanActive.productTransform).not.toContain('NaN');
      expect(nanActive.glareBackground).not.toContain('NaN');
    }
  });
});

describe('PerspectiveProductCard interaction state machine', () => {
  it('clears Card A when Card B is tapped/clicked rapidly and clears on Escape & outside pointerdown', () => {
    const prodA = SECTION2_PRODUCTS[0];
    const prodB = SECTION2_PRODUCTS[1];

    render(
      React.createElement(
        'div',
        { 'data-testid': 'outside-target' },
        React.createElement(PerspectiveProductCard, { product: prodA, variant: 'home-3' }),
        React.createElement(PerspectiveProductCard, { product: prodB, variant: 'home-3' })
      )
    );

    const cardA = screen.getByTestId(`product-card-${prodA.id}`);
    const cardB = screen.getByTestId(`product-card-${prodB.id}`);

    // Tap Card A on
    fireEvent.pointerDown(cardA, { pointerType: 'touch' });
    fireEvent.click(cardA);
    expect(cardA).toHaveAttribute('data-active', 'true');
    expect(cardB).toHaveAttribute('data-active', 'false');

    // Tap Card B -> outside pointerdown clears A, click activates B
    fireEvent.pointerDown(cardB, { pointerType: 'touch' });
    fireEvent.click(cardB);
    expect(cardA).toHaveAttribute('data-active', 'false');
    expect(cardB).toHaveAttribute('data-active', 'true');

    // Escape clears active Card B
    fireEvent.keyDown(cardB, { key: 'Escape' });
    expect(cardB).toHaveAttribute('data-active', 'false');

    // Re-activate B then tap outside
    fireEvent.click(cardB);
    expect(cardB).toHaveAttribute('data-active', 'true');
    fireEvent.pointerDown(screen.getByTestId('outside-target'), { pointerType: 'touch' });
    expect(cardB).toHaveAttribute('data-active', 'false');
  });
});

describe('Gate 2 regression probes', () => {
  it('keeps Section 2 and Section 3 cards visible (opacity !== 0) when reducedMotion transitions false -> true after mount', () => {
    const s2 = render(
      React.createElement(
        LazyMotion,
        { features: domAnimation },
        React.createElement(Section2AccessoriesGrid, { variant: 'home-2', reducedMotion: false })
      )
    );

    s2.rerender(
      React.createElement(
        LazyMotion,
        { features: domAnimation },
        React.createElement(Section2AccessoriesGrid, { variant: 'home-2', reducedMotion: true })
      )
    );

    const s2Card = screen.getByTestId('product-card-p2-guantes-cortos');
    expect(s2Card.parentElement?.style.opacity).not.toBe('0');
    s2.unmount();

    const s3 = render(
      React.createElement(
        LazyMotion,
        { features: domAnimation },
        React.createElement(Section3TechnicalApparel, { variant: 'home-3', reducedMotion: false })
      )
    );

    s3.rerender(
      React.createElement(
        LazyMotion,
        { features: domAnimation },
        React.createElement(Section3TechnicalApparel, { variant: 'home-3', reducedMotion: true })
      )
    );

    const s3Card = screen.getByTestId('product-card-p3-chaqueta-br2');
    expect(s3Card.parentElement?.style.opacity).not.toBe('0');
  });

  it('provides enough top clearance on MaterialDemoShell so fixed Navbar (~106-122px) does not overlap the variant switcher', () => {
    const { container } = render(
      React.createElement(
        MaterialDemoShell,
        { activeVariant: 'home-1' },
        React.createElement('div', null, 'child')
      )
    );

    const shellRoot = container.firstElementChild as HTMLElement;
    const classes = shellRoot.className.split(/\s+/);

    const parsePtPx = (cls: string): number | null => {
      const arb = cls.match(/pt-\[(\d+)px\]/);
      if (arb) return Number(arb[1]);
      const scale = cls.match(/pt-(\d+(?:\.\d+)?)/);
      if (scale) return Number(scale[1]) * 4;
      return null;
    };

    const basePt = classes.filter((c) => !c.includes(':')).map(parsePtPx).find((v) => v !== null) ?? 0;
    const mdPt =
      classes
        .filter((c) => c.startsWith('md:') || c.startsWith('lg:'))
        .map((c) => parsePtPx(c.replace(/^(md|lg):/, '')))
        .reduce<number>((max, v) => (v !== null && v > max ? v : max), basePt);

    // Fixed Navbar measures 105.8px at 375px and up to 121.7px at 1024px
    expect(basePt).toBeGreaterThanOrEqual(108);
    expect(mdPt).toBeGreaterThanOrEqual(122);
  });
});
