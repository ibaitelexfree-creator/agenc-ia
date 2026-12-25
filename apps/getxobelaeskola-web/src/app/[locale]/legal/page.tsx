import Link from 'next/link';
import { Metadata } from 'next';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    const titles: Record<string, string> = {
        es: 'Aviso Legal | Getxo Bela Eskola',
        eu: 'Lege Oharra | Getxo Bela Eskola',
        en: 'Legal Notice | Getxo Bela Eskola',
        fr: 'Mentions Légales | Getxo Bela Eskola',
    };
    return {
        title: titles[locale] || titles.es,
    };
}

export default function LegalPage({ params: { locale } }: { params: { locale: string } }) {
    const isEu = locale === 'eu';
    const isEn = locale === 'en';
    const isFr = locale === 'fr';

    const heading = isEu ? 'Lege Oharra' : isEn ? 'Legal Notice' : isFr ? 'Mentions Légales' : 'Aviso Legal';

    return (
        <main className="min-h-screen bg-white text-black pt-28 sm:pt-32 md:pt-36 pb-16 sm:pb-20 md:pb-24 px-4 sm:px-6 lg:px-8">
            <div className="container mx-auto max-w-4xl">
                <header className="mb-8 md:mb-10">
                    <span className="text-red-600 uppercase tracking-[0.2em] sm:tracking-[0.4em] md:tracking-[0.5em] text-xs sm:text-sm md:text-base font-bold mb-3 block break-words">
                        Getxo Bela Eskola
                    </span>
                    <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold text-black mb-6 italic leading-tight break-words">
                        {heading}
                    </h1>
                    <div className="w-24 h-px bg-red-600/40" />
                </header>

                <div className="space-y-6 text-base md:text-lg leading-relaxed text-gray-800">
                    <p>
                        Asociación club deportivo vela Pakea munduari itzulia (Getxo Bela Eskola) — Marqués de Arriluce e Ibarra Kalea, 3D, 48992 Getxo, Bizkaia (España).
                    </p>
                    <ul className="list-disc pl-6 space-y-2">
                        <li>
                            <Link href={`/${locale}/privacy`} className="text-red-600 hover:underline font-medium">
                                {isEu ? 'Pribatutasun Politika' : isEn ? 'Privacy Policy' : isFr ? 'Politique de Confidentialité' : 'Política de Privacidad'}
                            </Link>
                        </li>
                        <li>
                            <Link href={`/${locale}/cookies`} className="text-red-600 hover:underline font-medium">
                                {isEu ? 'Cookie Politika' : isEn ? 'Cookies Policy' : isFr ? 'Politique de Cookies' : 'Política de Cookies'}
                            </Link>
                        </li>
                        <li>
                            <Link href={`/${locale}/contact`} className="text-red-600 hover:underline font-medium">
                                {isEu ? 'Kontaktua' : isEn ? 'Contact' : isFr ? 'Contact' : 'Contacto'}
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
        </main>
    );
}
