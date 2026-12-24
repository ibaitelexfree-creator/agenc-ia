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
    title: 'Tienda Náutica Home 3 (3D Diorama) | Getxo Bela Eskola',
    description:
      'Maqueta Home 3 de Tienda Náutica Getxo Bela Eskola: catálogo oficial Musto, accesorios y ropa técnica con escenario diorama 3D profundo.',
    alternates: getSeoAlternates('material/home-3', locale),
  };
}

export default function MaterialHome3Page() {
  return (
    <>
      <h1 className="sr-only font-sans text-[16px]">
        Tienda Náutica Getxo Bela Eskola - Home 3 (3D Diorama)
      </h1>
      <MaterialDemoPage variant="home-3" />
    </>
  );
}
