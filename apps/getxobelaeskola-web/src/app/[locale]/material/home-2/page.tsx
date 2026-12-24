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
    title: 'Tienda Náutica Home 2 (3D Tilt) | Getxo Bela Eskola',
    description:
      'Maqueta Home 2 de Tienda Náutica Getxo Bela Eskola: catálogo oficial Musto, accesorios y ropa técnica con inclinación 3D interactiva al puntero.',
    alternates: getSeoAlternates('material/home-2', locale),
  };
}

export default function MaterialHome2Page() {
  return (
    <>
      <h1 className="sr-only font-sans text-[16px]">
        Tienda Náutica Getxo Bela Eskola - Home 2 (3D Tilt)
      </h1>
      <MaterialDemoPage variant="home-2" />
    </>
  );
}
