import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_MATERIAL_ASSET_PATHS,
  MATERIAL_DEMO_VARIANTS,
  SECTION1_CATEGORIES,
  SECTION2_PRODUCTS,
  SECTION3_PRODUCTS,
} from '../materialDemoData';
import {
  clampPointerOffset,
  computeCardTransforms,
} from '../PerspectiveProductCard';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

describe('materialDemoData', () => {
  it('defines the three demo variants', () => {
    expect(MATERIAL_DEMO_VARIANTS).toEqual(['home-1', 'home-2', 'home-3']);
  });

  it('defines 4 categories in Section 1', () => {
    expect(SECTION1_CATEGORIES).toHaveLength(4);
    const ids = new Set(SECTION1_CATEGORIES.map((c) => c.id));
    expect(ids.size).toBe(4);
  });

  it('defines 9 products across 3 rows of 3 in Section 2', () => {
    expect(SECTION2_PRODUCTS).toHaveLength(9);
    expect(SECTION2_PRODUCTS.filter((p) => p.row === 1)).toHaveLength(3);
    expect(SECTION2_PRODUCTS.filter((p) => p.row === 2)).toHaveLength(3);
    expect(SECTION2_PRODUCTS.filter((p) => p.row === 3)).toHaveLength(3);
    expect(SECTION2_PRODUCTS.every((p) => p.section === 'section-2')).toBe(true);
  });

  it('defines 8 products across 3-3-2 rows in Section 3 with member pricing', () => {
    expect(SECTION3_PRODUCTS).toHaveLength(8);
    expect(SECTION3_PRODUCTS.filter((p) => p.row === 1)).toHaveLength(3);
    expect(SECTION3_PRODUCTS.filter((p) => p.row === 2)).toHaveLength(3);
    expect(SECTION3_PRODUCTS.filter((p) => p.row === 3)).toHaveLength(2);
    expect(SECTION3_PRODUCTS.every((p) => p.section === 'section-3')).toBe(true);
    expect(SECTION3_PRODUCTS.every((p) => Boolean(p.memberPrice))).toBe(true);
  });

  it('references 25 unique non-empty asset files under public/', () => {
    expect(ALL_MATERIAL_ASSET_PATHS).toHaveLength(25);
    const uniquePaths = new Set(ALL_MATERIAL_ASSET_PATHS);
    expect(uniquePaths.size).toBe(25);

    for (const webPath of uniquePaths) {
      expect(webPath.startsWith('/images/material-demo/')).toBe(true);
      const diskPath = path.join(PUBLIC_DIR, webPath.replace(/^\/+/, ''));
      expect(fs.existsSync(diskPath), `Missing asset on disk: ${diskPath}`).toBe(true);
      const stat = fs.statSync(diskPath);
      expect(stat.isFile()).toBe(true);
      expect(stat.size).toBeGreaterThan(0);
    }
  });
});

describe('clampPointerOffset', () => {
  it('clamps out-of-range and non-finite pointer offsets to [-0.5, 0.5]', () => {
    expect(clampPointerOffset(0)).toBe(0);
    expect(clampPointerOffset(-0.35)).toBe(-0.35);
    expect(clampPointerOffset(0.35)).toBe(0.35);
    expect(clampPointerOffset(-1.2)).toBe(-0.5);
    expect(clampPointerOffset(2.4)).toBe(0.5);
    expect(clampPointerOffset(Number.NaN)).toBe(0);
    expect(clampPointerOffset(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe('computeCardTransforms', () => {
  it('computes deep 3D diorama with larger popout and scale for home-1', () => {
    const inactive = computeCardTransforms('home-1', false, 0, 0);
    expect(inactive.outerPerspective).toBe('720px');
    expect(inactive.stageTransform).toBe('rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)');
    expect(inactive.productTransform).toContain('translateZ(0px)');

    const topLeft = computeCardTransforms('home-1', true, -0.35, -0.35);
    const h3TopLeft = computeCardTransforms('home-3', true, -0.35, -0.35);

    expect(topLeft.outerPerspective).toBe('720px');
    expect(topLeft.stageTransformOrigin).toBe('center bottom');
    expect(topLeft.stageTransform).toBe(h3TopLeft.stageTransform);
    expect(topLeft.productTransform).toContain('translateZ(132px)');
    expect(topLeft.productTransform).toContain('scale(1.3)');
    expect(topLeft.infoTransform).toBe('translateZ(48px) translateY(-3px)');
  });

  it('computes static card with 3D article-only popout and larger scale for home-2', () => {
    const inactive = computeCardTransforms('home-2', false, 0, 0);
    expect(inactive.outerPerspective).toBe('720px');
    expect(inactive.stageTransform).toBe('none');

    const topLeft = computeCardTransforms('home-2', true, -0.35, -0.35);
    const bottomRight = computeCardTransforms('home-2', true, 0.35, 0.35);

    expect(topLeft.outerPerspective).toBe('720px');
    expect(topLeft.stageTransform).toBe('none');
    expect(bottomRight.stageTransform).toBe('none');
    expect(topLeft.productTransform).toContain('translateZ(132px)');
    expect(topLeft.productTransform).toContain('scale(1.3)');
    expect(topLeft.productTransform).not.toBe(bottomRight.productTransform);
    expect(topLeft.infoTransform).toBe('translateZ(48px) translateY(-3px)');
  });

  it('computes bottom-hinged diorama 3D perspective for home-3 distinct from home-2', () => {
    const h2 = computeCardTransforms('home-2', true, -0.35, -0.35);
    const h3TopLeft = computeCardTransforms('home-3', true, -0.35, -0.35);
    const h3BottomRight = computeCardTransforms('home-3', true, 0.35, 0.35);

    expect(h3TopLeft.outerPerspective).toBe('720px');
    expect(h3TopLeft.stageTransformOrigin).toBe('center bottom');
    expect(h3TopLeft.stageTransform).toContain('rotateX(12.5deg)');
    expect(h3TopLeft.stageTransform).toContain('rotateY(4.9deg)');
    expect(h3TopLeft.stageTransform).toContain('translateZ(-22px)');
    expect(h3BottomRight.stageTransform).toContain('rotateX(19.5deg)');
    expect(h3BottomRight.stageTransform).toContain('rotateY(-4.9deg)');

    expect(h3TopLeft.productTransform).toContain('translateZ(88px)');
    expect(h3TopLeft.productTransform).toContain('scale(1.16)');
    expect(h3TopLeft.infoTransform).toContain('translateZ(44px)');

    expect(h3TopLeft.stageTransform).not.toBe(h2.stageTransform);
    expect(h3TopLeft.productTransform).not.toBe(h2.productTransform);
    expect(h3TopLeft.stageTransform).not.toBe(h3BottomRight.stageTransform);
  });

  it('disables CSS transitions when reducedMotion is enabled', () => {
    const h1 = computeCardTransforms('home-1', true, 0, 0, true);
    const h2 = computeCardTransforms('home-2', true, 0.2, 0.2, true);
    const h3 = computeCardTransforms('home-3', true, 0.2, 0.2, true);

    expect(h1.stageTransition).toBe('none');
    expect(h2.stageTransition).toBe('none');
    expect(h3.stageTransition).toBe('none');
  });
});
