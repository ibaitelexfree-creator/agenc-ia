'use client';

import React from 'react';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import type { MaterialDemoVariant } from './materialDemoData';
import { MaterialDemoShell } from './MaterialDemoShell';
import { Section1CatalogHero } from './Section1CatalogHero';
import { Section2AccessoriesGrid } from './Section2AccessoriesGrid';
import { Section3TechnicalApparel } from './Section3TechnicalApparel';

export interface MaterialDemoPageProps {
  variant: MaterialDemoVariant;
}

export function MaterialDemoPage({ variant }: MaterialDemoPageProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <MaterialDemoShell activeVariant={variant}>
      <Section1CatalogHero variant={variant} reducedMotion={prefersReducedMotion} />
      <Section2AccessoriesGrid variant={variant} reducedMotion={prefersReducedMotion} />
      <Section3TechnicalApparel variant={variant} reducedMotion={prefersReducedMotion} />
    </MaterialDemoShell>
  );
}
