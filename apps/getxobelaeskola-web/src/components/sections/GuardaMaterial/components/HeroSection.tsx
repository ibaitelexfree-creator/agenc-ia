'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform, type Variants } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Anchor, ArrowDown, ArrowUpRight, Clock, Waves } from 'lucide-react';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import styles from '../GuardaMaterial.module.css';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const titleContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.08,
    },
  },
};

const titleLineVariants: Variants = {
  hidden: { opacity: 0, y: '100%' },
  visible: {
    opacity: 1,
    y: '0%',
    transition: { duration: 0.7, ease: EASE_OUT_EXPO },
  },
};

export default function HeroSection() {
  const t = useTranslations('guarda_material.hero');
  const locale = useLocale();
  const prefersReducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.1]);

  const titleLines = [t('title_line1'), t('title_line2'), t('title_line3')];
  const contactHref = `/${locale}/contacto/localizacion?servicio=guarda-material`;

  return (
    <section ref={sectionRef} className={styles.heroSection}>
      <motion.div
        className={styles.heroBg}
        style={prefersReducedMotion ? undefined : { y: bgY, scale: bgScale }}
        aria-hidden="true"
      >
        <Image
          src="/images/about-own-pontoon.jpg"
          alt={t('eyebrow')}
          fill
          priority
          sizes="100vw"
          className={`${styles.fillImage} object-cover object-center`}
        />
      </motion.div>

      <div className={styles.heroOverlay} aria-hidden="true" />

      <div className={styles.heroContent}>
        <div className={styles.heroTextBlock}>
          <motion.p
            className={styles.heroEyebrow}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          >
            <Anchor size={14} aria-hidden="true" />
            <span>{t('eyebrow')}</span>
          </motion.p>

          <motion.h1
            className={styles.heroTitle}
            variants={prefersReducedMotion ? undefined : titleContainerVariants}
            initial={prefersReducedMotion ? false : 'hidden'}
            animate="visible"
          >
            {titleLines.map((line, index) => (
              <span key={index} className={styles.heroTitleLineMask}>
                <motion.span
                  className={styles.heroTitleLine}
                  variants={prefersReducedMotion ? undefined : titleLineVariants}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </motion.h1>

          <div className={styles.heroDivider} aria-hidden="true">
            <motion.span
              className={styles.heroDividerLine}
              initial={prefersReducedMotion ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.75, delay: 0.35, ease: EASE_OUT_EXPO }}
            />
          </div>

          <motion.p
            className={styles.heroSubtitle}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45, ease: EASE_OUT_EXPO }}
          >
            {t('subtitle')}
          </motion.p>

          <motion.div
            className={styles.heroActions}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55, ease: EASE_OUT_EXPO }}
          >
            <motion.a
              href="#tarifas"
              className={styles.heroPrimaryBtn}
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            >
              <span>{t('cta_rates')}</span>
              <ArrowDown size={17} aria-hidden="true" />
            </motion.a>

            <Link href={contactHref} className={styles.heroSecondaryBtn}>
              <span>{t('cta_contact')}</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </motion.div>

          <motion.div
            className={styles.heroTrustRow}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.65, ease: EASE_OUT_EXPO }}
          >
            <span className={styles.heroTrustBadge}>
              <Clock size={14} aria-hidden="true" />
              <span>{t('badge_access')}</span>
            </span>
            <span className={styles.heroTrustBadge}>
              <Waves size={14} aria-hidden="true" />
              <span>{t('badge_ramp')}</span>
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
