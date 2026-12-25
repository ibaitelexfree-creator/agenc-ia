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
    title: 'Tienda Náutica Home 1 (Zoom) | Getxo Bela Eskola',
    description:
      'Maqueta Home 1 de Tienda Náutica Getxo Bela Eskola: catálogo oficial Musto, accesorios y ropa técnica con efecto zoom directo.',
    alternates: getSeoAlternates('material/home-1', locale),
  };
}

export default function MaterialHome1Page() {
  return (
    <>
      <h1 className="sr-only font-sans text-[16px]">
        Tienda Náutica Getxo Bela Eskola - Home 1 (Zoom)
      </h1>
      <MaterialDemoPage variant="home-1" />
    </>
  );
}
