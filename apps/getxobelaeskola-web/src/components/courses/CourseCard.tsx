'use client';

import Link from 'next/link';
import NauticalImage from '@/components/ui/NauticalImage';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';

interface CourseCardProps {
    course: {
        slug: string;
        nombre_es: string;
        nombre_eu: string;
        subtitulo_es?: string;
        subtitulo_eu?: string;
        descripcion_es: string;
        descripcion_eu: string;
        precio: number;
        precio_texto?: string;
        duracion_h: number;
        duracion_h_texto?: string;
        duracion_dias?: string;
        edad_minima?: string;
        nivel: string;
        imagen_url: string;
    };
    locale: string;
}

export default function CourseCard({ course, locale }: CourseCardProps) {
    const t = useTranslations('courses');
    const tData = useTranslations('courses_data');

    const hasTranslation = tData.has(`${course.slug}.name`);
    const rawName = hasTranslation
        ? tData(`${course.slug}.name`)
        : (locale === 'es' ? course.nombre_es : (locale === 'eu' ? course.nombre_eu : course.nombre_es)) || course.nombre_es || 'Curso sin nombre';
    const name = rawName.replace(/beginner/gi, '').trim();

    // Subtítulo / Nivel solicitado por el usuario (ej: "Iniciación", "Equipo de Entrenamiento", "Avanzado", etc.)
    const subTitle = tData.has(`${course.slug}.subtitle`)
        ? tData(`${course.slug}.subtitle`)
        : (locale === 'eu' && course.subtitulo_eu ? course.subtitulo_eu : course.subtitulo_es)
            || (course.nivel ? t(`levels.${course.nivel}`, { defaultValue: course.nivel }) : '');

    const priceText = tData.has(`${course.slug}.price_text`)
        ? tData(`${course.slug}.price_text`)
        : (course as any).precio_texto;

    const durationText = tData.has(`${course.slug}.duration`)
        ? tData(`${course.slug}.duration`)
        : (course.duracion_dias || course.duracion_h_texto);

    const ageText = tData.has(`${course.slug}.min_age`)
        ? tData(`${course.slug}.min_age`)
        : course.edad_minima;

    const courseUrl = `/${locale}/servicios/cursos/${course.slug}`;

    return (
        <Link href={courseUrl} className="block w-full h-full">
            <motion.div 
                whileHover={{ y: -8 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="group relative glass-card overflow-hidden cursor-pointer flex flex-col w-full h-full min-h-[300px] sm:min-h-[320px] lg:min-h-[340px] justify-between rounded-xl border border-sea-foam/10"
            >
                {/* Top Border Reveal Accent */}
                <div className="absolute top-0 left-0 w-1 h-0 bg-accent group-hover:h-full transition-all duration-700 z-20" />

                <div className="h-full flex flex-col justify-between w-full">
                    {/* Image Container with Cinematic Zoom */}
                    <div className="relative w-full h-[45%] min-h-[140px] sm:min-h-[160px] overflow-hidden course-card-img-container flex-shrink-0">
                        <NauticalImage
                            src={course.imagen_url}
                            category="veleros"
                            alt={name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover w-full h-full inset-0 transition-transform duration-[2s] ease-out group-hover:scale-110"
                        />
                        {/* Overlays */}
                        <div className="absolute inset-0 premium-gradient-overlay z-10" />
                    </div>

                    {/* Content Area - Generous Padding & Readable Typography */}
                    <div className="p-3.5 sm:p-5 lg:p-6 relative z-10 flex flex-col justify-between flex-grow overflow-hidden h-[55%] space-y-2">
                        <div className="space-y-1.5">
                            {/* Línea Superior: Categoría / Nivel en MAYÚSCULAS con el precio a la derecha */}
                            <div className="flex justify-between items-baseline border-b border-sea-foam/10 pb-1.5 gap-2">
                                <span className="text-[11px] sm:text-xs text-technical uppercase tracking-normal sm:tracking-tight font-semibold line-clamp-1 opacity-90 text-accent">
                                    {subTitle || (course.nivel ? t(`levels.${course.nivel}`, { defaultValue: course.nivel }) : 'Getxo Bela Eskola')}
                                </span>
                                <div className="flex items-baseline gap-0.5 flex-shrink-0">
                                    {priceText ? (
                                        <span className="text-sm sm:text-base lg:text-lg font-display text-accent italic font-semibold">
                                            {priceText}
                                        </span>
                                    ) : course.precio > 0 ? (
                                        <span className="text-base sm:text-xl lg:text-2xl font-display text-sea-foam italic">
                                            {course.precio}<span className="text-brass-gold text-xs sm:text-sm ml-0.5">€</span>
                                        </span>
                                    ) : null}
                                </div>
                            </div>

                            {/* Título de abajo: en minúsculas con primera mayúscula */}
                            <h3 className="text-sm sm:text-base lg:text-lg font-display text-sea-foam italic group-hover:text-accent transition-colors duration-500 leading-snug pt-1 line-clamp-2">
                                {name}
                            </h3>

                            {/* Tags complementarios: Duración y Edad */}
                            {(durationText || ageText) && (
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                    {durationText && (
                                        <span className="inline-flex items-center text-[10px] sm:text-[11px] font-technical uppercase tracking-wider px-2 py-0.5 rounded bg-sea-foam/5 border border-sea-foam/15 text-sea-foam/80">
                                            ⏱️ {durationText}
                                        </span>
                                    )}
                                    {ageText && (
                                        <span className="inline-flex items-center text-[10px] sm:text-[11px] font-technical uppercase tracking-wider px-2 py-0.5 rounded bg-sea-foam/5 border border-sea-foam/15 text-sea-foam/80">
                                            👤 {ageText}
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="pt-2 relative z-10">
                            <div className="w-full inline-flex items-center justify-between py-1 px-0 border-t border-sea-foam/10 group-hover:border-accent transition-all duration-700">
                                <span className="text-xs uppercase tracking-[0.15em] font-bold text-sea-foam group-hover:text-accent transition-colors">
                                    {t('view_more')}
                                </span>
                                <span className="text-sm sm:text-base translate-x-0 group-hover:translate-x-2 transition-transform duration-700 opacity-0 group-hover:opacity-100 italic font-light text-accent">→</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Background Texture Decor */}
                <div className="absolute inset-0 bg-mesh opacity-0 group-hover:opacity-10 transition-opacity duration-1000 pointer-events-none" />
            </motion.div>
        </Link>
    );
}
