'use client';

import Image from 'next/image';
import { motion, type Variants } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { KeyRound, MapPin, ShieldCheck, Warehouse, Waves } from 'lucide-react';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import styles from '../GuardaMaterial.module.css';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const gridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_OUT_EXPO },
  },
  hover: {
    y: -4,
    transition: { type: 'spring', stiffness: 320, damping: 24 },
  },
};

const accentVariants: Variants = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 0, transition: { duration: 0.2, ease: EASE_OUT_EXPO } },
  hover: {
    scaleX: 1,
    transition: { duration: 0.3, ease: EASE_OUT_EXPO },
  },
};

export default function ValueProps() {
  const t = useTranslations('guarda_material.value_props');
  const prefersReducedMotion = usePrefersReducedMotion();

  const items = [
    {
      id: 'storage',
      Icon: Warehouse,
      headline: t('storage_title'),
      body: t('storage_desc'),
    },
    {
      id: 'access',
      Icon: KeyRound,
      headline: t('access_title'),
      body: t('access_desc'),
    },
    {
      id: 'facilities',
      Icon: Waves,
      headline: t('facilities_title'),
      body: t('facilities_desc'),
    },
    {
      id: 'security',
      Icon: ShieldCheck,
      headline: t('security_title'),
      body: t('security_desc'),
    },
  ];

  return (
    <section className={styles.valueProps} aria-labelledby="value-props-heading">
      <div className={styles.sectionInner}>
        <motion.div
          className={styles.sectionHeader}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
        >
          <p className={styles.sectionEyebrow}>{t('eyebrow')}</p>
          <h2 id="value-props-heading" className={styles.sectionTitle}>
            {t('title')}
          </h2>
          <p className={styles.sectionSubtitle}>{t('subtitle')}</p>
        </motion.div>

        <div className={styles.valueLayout}>
          <motion.div
            className={styles.valuePhotoPanel}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
          >
            <Image
              src="/images/material-slipway.jpg"
              alt={t('title')}
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className={`${styles.fillImage} object-cover object-center`}
            />
            <div className={styles.valuePhotoOverlay} aria-hidden="true" />
            <div className={styles.valuePhotoCaption}>
              <MapPin size={16} aria-hidden="true" />
              <span>{t('storage_title')}</span>
            </div>
          </motion.div>

          <motion.div
            className={styles.valueCardsGrid}
            variants={prefersReducedMotion ? undefined : gridVariants}
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
          >
            {items.map(({ id, Icon, headline, body }) => (
              <motion.article
                key={id}
                className={styles.valueCard}
                variants={prefersReducedMotion ? undefined : cardVariants}
                whileHover={prefersReducedMotion ? undefined : 'hover'}
              >
                <div className={styles.valueCardIcon} aria-hidden="true">
                  <Icon size={22} strokeWidth={2} />
                </div>
                <h3 className={styles.valueCardHeadline}>{headline}</h3>
                <p className={styles.valueCardBody}>{body}</p>
                <motion.div
                  className={styles.valueCardAccent}
                  variants={prefersReducedMotion ? undefined : accentVariants}
                  aria-hidden="true"
                />
              </motion.article>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
