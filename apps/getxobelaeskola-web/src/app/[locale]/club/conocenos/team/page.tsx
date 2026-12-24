import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import StaggeredEntrance from '@/components/shared/StaggeredEntrance';

const TEAM_KEYS = [
    { id: 'angharad', number: '01', image: '/images/team/angharad.png' },
    { id: 'urko', number: '02', image: '/images/team/urko.png' },
    { id: 'eneko', number: '03', image: '/images/team/eneko.png' },
    { id: 'ander', number: '04', image: '/images/team/ander.png' },
    { id: 'alejandro', number: '05', image: '/images/team/alejandro.png' },
    { id: 'ibon', number: '06', image: '/images/team/ibon.png' },
    { id: 'rafael', number: '07', image: '/images/team/rafael.png' }
] as const;

export default async function TeamPage({
    params
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'team_page' });

    return (
        <main className="relative min-h-screen bg-nautical-deep text-foreground pt-24 sm:pt-32 pb-20 sm:pb-32 overflow-hidden">
            {/* Background Image */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <Image
                    src="/images/team/team-bg.jpg"
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover object-center opacity-20"
                />
                <div className="absolute inset-0 bg-nautical-deep/75" />
            </div>

            {/* Header Section */}
            <section className="container mx-auto px-4 sm:px-6 max-w-7xl mb-14 sm:mb-20 relative z-10">
                <Link
                    href={`/${locale}/club/conocenos`}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-sea-foam/70 hover:text-accent transition-colors mb-8 sm:mb-10"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>{t('back')}</span>
                </Link>

                <div className="space-y-4 max-w-3xl">
                    <span className="text-accent uppercase tracking-[0.35em] text-xs font-bold block">
                        {t('eyebrow')}
                    </span>
                    <h1 className="text-[clamp(2rem,4.5vw,3.75rem)] font-display leading-tight tracking-tight text-sea-foam font-bold">
                        {t('title')}
                    </h1>
                </div>
            </section>

            {/* Team Members List */}
            <section className="container mx-auto px-4 sm:px-6 max-w-7xl space-y-16 sm:space-y-24 relative z-10">
                {TEAM_KEYS.map((member, index) => {
                    const isEven = index % 2 === 1;
                    const name = t(`members.${member.id}.name`);
                    const role = t(`members.${member.id}.role`);
                    const bio = [
                        t(`members.${member.id}.bio1`),
                        t(`members.${member.id}.bio2`),
                        t(`members.${member.id}.bio3`)
                    ];

                    return (
                        <StaggeredEntrance
                            key={member.id}
                            className="grid lg:grid-cols-12 gap-8 lg:gap-14 items-start border-t border-sea-foam/10 pt-12 sm:pt-16"
                        >
                            {/* Photo Column */}
                            <div className={`lg:col-span-5 ${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
                                <div className="relative aspect-[4/5] max-w-md mx-auto lg:max-w-none border border-sea-foam/20 shadow-2xl overflow-hidden rounded-lg sm:rounded-none bg-nautical-deep/60">
                                    <Image
                                        src={member.image}
                                        alt={name}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 45vw, 40vw"
                                        className="object-cover object-top"
                                    />
                                </div>
                            </div>

                            {/* Bio Column */}
                            <div className={`lg:col-span-7 space-y-5 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}>
                                <div className="space-y-2">
                                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold text-sea-foam tracking-tight">
                                        {member.number}. {name}
                                    </h2>
                                    <p className="text-accent text-sm sm:text-base font-medium leading-relaxed">
                                        {role}
                                    </p>
                                </div>

                                <div className="space-y-4 pt-2">
                                    {bio.map((paragraph, pIdx) => (
                                        <p
                                            key={pIdx}
                                            className="text-foreground/85 font-light text-sm sm:text-base md:text-lg leading-relaxed"
                                        >
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>
                            </div>
                        </StaggeredEntrance>
                    );
                })}
            </section>
        </main>
    );
}
