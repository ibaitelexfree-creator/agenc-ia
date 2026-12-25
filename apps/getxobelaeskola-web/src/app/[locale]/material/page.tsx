import type { Metadata } from 'next';
import { MaterialDemoPage } from '@/components/material-demo/MaterialDemoPage';
import { getSeoAlternates } from '@/lib/seo';

export function generateStaticParams() {
  return [{ locale: 'es' }, { locale: 'eu' }, { locale: 'en' }, { locale: 'fr' }];
}

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  return {
    title: 'Tienda Náutica · Material | Getxo Bela Eskola',
    description:
      'Tienda Náutica Getxo Bela Eskola: catálogo oficial Musto, accesorios y ropa técnica.',
    alternates: getSeoAlternates('material', locale),
  };
}

export default function MaterialPage() {
  return (
    <>
      <h1 className="sr-only font-sans text-[16px]">
        Tienda Náutica Getxo Bela Eskola
      </h1>
      <MaterialDemoPage variant="home-3" />
    </>
  );
}
