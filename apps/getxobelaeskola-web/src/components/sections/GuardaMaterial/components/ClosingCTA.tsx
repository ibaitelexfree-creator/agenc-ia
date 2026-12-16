'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowRight, Compass } from 'lucide-react';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import styles from '../GuardaMaterial.module.css';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function ClosingCTA() {
  const t = useTranslations('guarda_material.closing');
  const locale = useLocale();
  const prefersReducedMotion = usePrefersReducedMotion();

  const contactHref = `/${locale}/contacto/localizacion?servicio=guarda-material`;

  return (
    <section className={styles.closingCta} aria-labelledby="closing-cta-heading">
      <motion.div
        className={styles.closingWaveWrap}
        animate={prefersReducedMotion ? undefined : { x: ['0%', '-2%', '0%'] }}
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 10, repeat: Infinity, ease: 'easeInOut' }
        }
        aria-hidden="true"
      >
        <svg
          className={styles.closingWave}
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path
            d="M0,60 C200,120 400,0 600,60 C800,120 1000,0 1200,60 L1200,120 L0,120 Z"
            fill="currentColor"
          />
        </svg>
      </motion.div>

      <motion.div
        className={styles.closingInner}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
      >
        <div className={styles.closingBadgeIcon} aria-hidden="true">
          <Compass size={24} strokeWidth={1.8} />
        </div>

        <p className={styles.closingEyebrow}>{t('eyebrow')}</p>

        <h2 id="closing-cta-heading" className={styles.closingCtaPhrase}>
          {t('phrase')}
        </h2>

        <p className={styles.closingSubtitle}>{t('subtitle')}</p>

        <Link href={contactHref} className={styles.closingCtaBtn}>
          <span>{t('btn')}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </motion.div>
    </section>
  );
}
