'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { apiUrl } from '@/lib/api';
import { hasSessionHint } from '../../lib/auth/session-hint';


export default function Newsletter({ locale }: { locale: string }) {
    const t = useTranslations('newsletter');
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [subscribed, setSubscribed] = useState(false);

    useEffect(() => {
        if (!hasSessionHint()) {
            return;
        }

        let cancelled = false;

        const checkStatus = async () => {
            try {
                const res = await fetch(apiUrl('/api/newsletter/status'), {
                    cache: 'no-store',
                });
                if (res.status === 401 || !res.ok) {
                    return;
                }
                const data = await res.json();
                if (!cancelled && data?.subscribed === true) {
                    setSubscribed(true);
                }
            } catch {
                // Gracefully ignore transient errors so the form remains usable
            }
        };

        void checkStatus();

        return () => {
            cancelled = true;
        };
    }, []);

    if (subscribed) {
        return null;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

        setStatus('loading');

        try {
            const response = await fetch(apiUrl('/api/newsletter/subscribe'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, locale })
            });

            if (response.ok) {
                setStatus('success');
                setEmail('');
            } else {
                setStatus('error');
            }
        } catch (error) {
            console.error('Newsletter subscription error:', error);
            setStatus('error');
        }
    };

    return (
        <section className="newsletter-section w-full py-8 sm:py-12 md:py-16 xl:py-20 relative overflow-hidden bg-nautical-deep selection:bg-accent selection:text-nautical-black flex flex-col items-center justify-center">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-accent/5 blur-[80px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[240px] h-[240px] bg-brass-gold/5 blur-[70px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

            <div className="w-full max-w-[96%] sm:max-w-4xl md:max-w-5xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
                <div 
                  className="newsletter-card w-full mx-auto text-center border border-sea-foam/15 bg-sea-foam/[0.02] backdrop-blur-md rounded-2xl relative flex flex-col justify-center items-center shadow-xl shadow-black/20"
                  style={{ padding: 'clamp(2rem, 4vw, 4rem) clamp(1.25rem, 3.5vw, 3.5rem)' }}
                >
                    <header className="newsletter-header mb-6 sm:mb-8 relative z-10 w-full">
                        <div className="flex items-center justify-center gap-3 mb-2 sm:mb-4">
                            <div className="w-8 h-[1px] bg-accent/40" />
                            <span 
                              className="newsletter-eyebrow text-accent uppercase tracking-[0.4em] font-black whitespace-nowrap text-[11px] sm:text-xs md:text-sm"
                            >
                                {t('eyebrow')}
                            </span>
                            <div className="w-8 h-[1px] bg-accent/40" />
                        </div>

                        <h2 
                          className="newsletter-title font-display text-sea-foam mb-3 sm:mb-5 tracking-tight font-bold text-2xl sm:text-3xl md:text-4xl lg:text-5xl"
                          style={{ lineHeight: 1.15 }}
                        >
                            {t('title')}
                        </h2>
                        <p 
                          className="newsletter-subtitle text-sea-foam/70 font-light max-w-2xl lg:max-w-3xl mx-auto leading-relaxed italic text-sm sm:text-base md:text-lg"
                        >
                            {t('subtitle')}
                        </p>
                    </header>

                    <form onSubmit={handleSubmit} className="newsletter-form w-full max-w-2xl lg:max-w-3xl mx-auto relative z-10 mt-2 sm:mt-4">
                        <div className="newsletter-input-group flex flex-col sm:flex-row gap-3 p-2 bg-sea-foam/[0.04] border border-sea-foam/15 rounded-xl focus-within:border-accent/50 transition-premium backdrop-blur-md">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={t('email_placeholder')}
                                required
                                aria-label={t('email_aria_label')}
                                className="newsletter-input flex-grow w-full sm:w-auto min-w-0 bg-transparent px-4 py-3 text-sea-foam placeholder:text-sea-foam/40 focus:outline-none font-sans text-sm sm:text-base"
                            />
                            <button
                                type="submit"
                                disabled={status === 'loading'}
                                className="newsletter-button w-full sm:w-auto shrink-0 whitespace-nowrap bg-nautical-blue px-7 py-3 text-white uppercase tracking-[0.2em] font-black hover:bg-white hover:text-nautical-blue transition-premium disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-nautical-blue/15 rounded-lg flex items-center justify-center text-center cursor-pointer text-xs sm:text-sm"
                            >
                                {status === 'loading' ? '...' : t('button')}
                            </button>
                        </div>

                        {/* Status Messages - Refined */}
                        <div className="mt-4 h-4 flex justify-center">
                            {status === 'success' && (
                                <div className="flex items-center gap-2 animate-fade-in">
                                    <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                                    <p className="text-accent uppercase tracking-[0.3em] font-black" style={{ fontSize: 'clamp(0.7rem, 1vw, 0.8rem)' }}>
                                        {t('success')}
                                    </p>
                                </div>
                            )}
                            {status === 'error' && (
                                <p className="text-red-500 uppercase tracking-[0.3em] font-black animate-fade-in shadow-red-500/20" style={{ fontSize: 'clamp(0.7rem, 1vw, 0.8rem)' }}>
                                    {t('error')}
                                </p>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
}
