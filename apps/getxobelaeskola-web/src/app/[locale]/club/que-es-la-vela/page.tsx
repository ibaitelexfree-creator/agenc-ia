import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { pickMessages } from "@/lib/i18n/namespaces";
import { DM_Serif_Display, Inter } from "next/font/google";
import VelaHero from "@/components/vela/VelaHero";
import VelaFilosofia from "@/components/vela/VelaFilosofia";
import VelaCTA from "@/components/vela/VelaCTA";
import { Metadata } from "next";

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const isEu = locale === 'eu';
  const isEn = locale === 'en';
  const isFr = locale === 'fr';

  let title = "Qué es la Vela | GetxoBelaEskola";
  let description = "La vela combina técnica, calma y una conexión profunda con la mar. Descubre cómo cada persona puede encontrar su propio lugar en el agua.";

  if (isEu) {
    title = "Zer da Bela | GetxoBelaEskola";
    description = "Belak teknika, lasaitasuna eta itsasoarekin konexio sakona uztartzen ditu. Ezagutu nola aurki dezakeen pertsona bakoitzak bere lekua uretan.";
  } else if (isEn) {
    title = "What is Sailing | GetxoBelaEskola";
    description = "Sailing combines technique, calm, and a deep connection with the sea. Discover how everyone can find their own place on the water.";
  } else if (isFr) {
    title = "Qu'est-ce que la Voile | GetxoBelaEskola";
    description = "La voile allie technique, calme et connexion profunda avec la mer. Découvrez comment chacun peut trouver sa place sur l'eau.";
  }

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: "/images/home-hero-sailing-action.webp", width: 1200, height: 630 }],
    },
  };
}

export default async function QueEsLaVelaPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const messages = await getMessages({ locale });
  const pageMessages = pickMessages(messages, ["que_es_la_vela"]);

  return (
    <NextIntlClientProvider messages={pageMessages} locale={locale} timeZone="Europe/Madrid">
      <div className={`${dmSerif.variable} ${inter.variable} bg-white`} style={{ fontFamily: "var(--font-inter)" }}>
        {/* ═══ HERO CENTRADO CON MODAL 'LEER MÁS' ═══ */}
        <VelaHero />

        {/* ═══ SECCIÓN FILOSOFÍA (6 TARJETAS) ═══ */}
        <VelaFilosofia />

        {/* ═══ SECCIÓN FINAL CTA ═══ */}
        <VelaCTA />
      </div>
    </NextIntlClientProvider>
  );
}

