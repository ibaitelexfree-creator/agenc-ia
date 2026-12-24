import Link from 'next/link';
import { Metadata } from 'next';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    const titles: Record<string, string> = {
        es: 'Servicios | Getxo Bela Eskola',
        eu: 'Zerbitzuak | Getxo Bela Eskola',
        en: 'Services | Getxo Bela Eskola',
        fr: 'Services | Getxo Bela Eskola',
    };
    return {
        title: titles[locale] || titles.es,
    };
}

const SERVICE_LINKS = [
    { slug: 'cursos', labelEs: 'Cursos de Vela', labelEu: 'Bela Ikastaroak', labelEn: 'Sailing Courses' },
    { slug: 'alquileres', labelEs: 'Alquiler de Embarcaciones', labelEu: 'Ontzien Alokairua', labelEn: 'Boat Rentals' },
    { slug: 'team-building', labelEs: 'Team Building', labelEu: 'Team Building', labelEn: 'Team Building' },
    { slug: 'udalekuak', labelEs: 'Udalekuak / Campus', labelEu: 'Udalekuak', labelEn: 'Summer Camps' },
    { slug: 'centros-escolares', labelEs: 'Centros Escolares', labelEu: 'Ikastetxeak', labelEn: 'School Programs' },
    { slug: 'cumpleanos', labelEs: 'Cumpleaños', labelEu: 'Urtebetetzeak', labelEn: 'Birthdays' },
    { slug: 'socias', labelEs: 'Socias y Club', labelEu: 'Bazkideak eta Kluba', labelEn: 'Membership & Club' },
    { slug: 'tienda', labelEs: 'Tienda', labelEu: 'Denda', labelEn: 'Shop' },
];

export default function ServiciosPage({ params: { locale } }: { params: { locale: string } }) {
    const isEu = locale === 'eu';
    const isEn = locale === 'en';

    const heading = isEu ? 'Zerbitzuak' : isEn ? 'Services' : 'Servicios';

    return (
        <main className="min-h-screen bg-white text-black pt-28 sm:pt-32 md:pt-36 pb-16 sm:pb-20 md:pb-24 px-4 sm:px-6 lg:px-8">
            <div className="container mx-auto max-w-5xl">
                <header className="mb-10">
                    <span className="text-red-600 uppercase tracking-[0.2em] sm:tracking-[0.4em] text-xs sm:text-sm font-bold mb-3 block">
                        Getxo Bela Eskola
                    </span>
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-black mb-6 italic">
                        {heading}
                    </h1>
                    <div className="w-24 h-px bg-red-600/40" />
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {SERVICE_LINKS.map((item) => (
                        <Link
                            key={item.slug}
                            href={`/${locale}/servicios/${item.slug}`}
                            className="block p-6 border border-gray-200 rounded-lg hover:border-red-600 transition-colors"
                        >
                            <h2 className="text-lg font-bold text-black">
                                {isEu ? item.labelEu : isEn ? item.labelEn : item.labelEs}
                            </h2>
                        </Link>
                    ))}
                </div>
            </div>
        </main>
    );
}
