'use client';
import React, { Suspense, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { sanitizeReturnTo } from '@/lib/security/url-validator';

function RegisterSuccessContent({ locale }: { locale: string }) {
    const t = useTranslations('register_success');
    const tAuth = useTranslations('auth_form');
    const searchParams = useSearchParams();
    const router = useRouter();

    const returnTo = useMemo(() => {
        const raw = searchParams.get('returnTo');
        const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
        return sanitizeReturnTo(raw, origin);
    }, [searchParams]);

    return (
        <main className="min-h-[80vh] flex items-center justify-center p-4 bg-white !text-black" style={{ color: '#000000' }}>
            <div className="bg-white border border-black/15 p-8 rounded-sm w-full max-w-md shadow-2xl text-center space-y-8 animate-fade-in">
                
                {/* Visual Icon indicator */}
                <div className="flex justify-center">
                    <div className="w-16 h-16 rounded-full border border-accent flex items-center justify-center text-accent text-3xl font-light">
                        ✓
                    </div>
                </div>

                <header className="space-y-2">
                    <h1 className="text-3xl font-display italic !text-black" style={{ color: '#000000' }}>{t('title')}</h1>
                    <p className="text-sm !text-black/80 leading-relaxed font-light" style={{ color: '#111111' }}>{t('message')}</p>
                </header>

                <div className="flex flex-col gap-4 pt-4">
                    {returnTo && (
                        <button
                            onClick={() => router.push(returnTo)}
                            className="w-full btn btn-accent py-3 font-semibold tracking-wider text-xs uppercase"
                        >
                            {t('btn_continue')}
                        </button>
                    )}

                    <Link
                        href={`/${locale}/auth/login`}
                        className="w-full btn btn-accent py-3 font-semibold tracking-wider text-xs uppercase transition-all shadow-lg hover:shadow-accent/20 block text-center text-neutral-950 font-bold"
                    >
                        {tAuth('login_btn')}
                    </Link>

                    <button
                        onClick={() => router.push(`/${locale}/student/dashboard`)}
                        className="w-full btn border border-black/20 hover:border-accent py-3 font-semibold tracking-wider text-xs uppercase transition-colors !text-black"
                        style={{ color: '#000000' }}
                    >
                        {t('btn_dashboard')}
                    </button>

                    <button
                        onClick={() => router.push(`/${locale}`)}
                        className="w-full py-3 text-2xs uppercase tracking-widest !text-black/70 hover:!text-black transition-colors"
                        style={{ color: '#333333' }}
                    >
                        {t('btn_home')}
                    </button>
                </div>
            </div>
        </main>
    );
}

export default function RegisterSuccessPage({
    params: { locale }
}: {
    params: { locale: string }
}) {
    return (
        <Suspense fallback={<main className="min-h-[80vh] bg-white" />}>
            <RegisterSuccessContent locale={locale} />
        </Suspense>
    );
}
