'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Anchor, ArrowDown, Sailboat, Waves, Wind, type LucideIcon } from 'lucide-react';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import styles from '../GuardaMaterial.module.css';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

type MaterialId = 'velero' | 'windsurf' | 'piragua_normal' | 'piragua_grande';

interface MaterialCategoryConfig {
  id: MaterialId;
  image: string;
  Icon: LucideIcon;
}

const MATERIAL_CATEGORIES: MaterialCategoryConfig[] = [
  {
    id: 'velero',
    image: '/images/420.jpg',
    Icon: Sailboat,
  },
  {
    id: 'windsurf',
    image: '/images/windsurf-board-mooring.jpg',
    Icon: Wind,
  },
  {
    id: 'piragua_normal',
    image: '/images/kayak-1-person.webp',
    Icon: Waves,
  },
  {
    id: 'piragua_grande',
    image: '/images/double-canoe-mooring.jpg',
    Icon: Anchor,
  },
];

const gridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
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
};

export default function MaterialCarousel() {
  const t = useTranslations('guarda_material.carousel');
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeId, setActiveId] = useState<MaterialId>('velero');

  const categories = MATERIAL_CATEGORIES.map((category) => ({
    ...category,
    title: t(`items.${category.id}.title`),
    tag: t(`items.${category.id}.tag`),
    priceBadge: t(`items.${category.id}.price_badge`),
    summary: t(`items.${category.id}.summary`),
    specs: t(`items.${category.id}.specs`),
  }));

  const activeCategory = categories.find((item) => item.id === activeId) ?? categories[0];
  const ActiveIcon = activeCategory.Icon;

  return (
    <section className={styles.materialCarousel} aria-labelledby="material-carousel-heading">
      <div className={styles.sectionInner}>
        <motion.div
          className={styles.sectionHeaderCentered}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
        >
          <p className={styles.sectionEyebrow}>{t('eyebrow')}</p>
          <h2 id="material-carousel-heading" className={styles.sectionTitle}>
            {t('title')}
          </h2>
          <p className={styles.sectionSubtitle}>{t('subtitle')}</p>
        </motion.div>

        <motion.div
          className={styles.materialGrid}
          variants={prefersReducedMotion ? undefined : gridVariants}
          initial={prefersReducedMotion ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
          role="group"
          aria-label={t('select_label')}
        >
          {categories.map((item) => {
            const isActive = item.id === activeCategory.id;
            const CategoryIcon = item.Icon;

            return (
              <motion.button
                key={item.id}
                type="button"
                className={`${styles.materialCardBtn} ${isActive ? styles.materialCardActive : ''}`}
                variants={prefersReducedMotion ? undefined : cardVariants}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { y: -4, transition: { type: 'spring', stiffness: 320, damping: 24 } }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                onClick={() => setActiveId(item.id)}
                aria-pressed={isActive}
              >
                {isActive && (
                  <motion.span
                    layoutId="material-active-ring"
                    className={styles.materialActiveRing}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 380, damping: 30 }
                    }
                    aria-hidden="true"
                  />
                )}

                <div className={styles.materialImageWrap}>
                  <div className={styles.materialImageInner}>
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 767px) 100vw, (max-width: 1100px) 50vw, 25vw"
                      className={`${styles.fillImage} object-cover object-center`}
                    />
                  </div>
                  <span className={styles.materialPricePill}>{item.priceBadge}</span>
                </div>

                <div className={styles.materialCardBody}>
                  <span className={styles.materialCategoryTag}>
                    <CategoryIcon size={14} aria-hidden="true" />
                    <span>{item.tag}</span>
                  </span>
                  <h3 className={styles.materialCardTitle}>{item.title}</h3>
                  <p className={styles.materialCardSummary}>{item.summary}</p>
                </div>
              </motion.button>
            );
          })}
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.article
            key={activeCategory.id}
            className={styles.spotlightPanel}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
            aria-live="polite"
          >
            <div className={styles.spotlightGrid}>
              <div className={styles.spotlightMedia}>
                <Image
                  src={activeCategory.image}
                  alt={activeCategory.title}
                  fill
                  sizes="(max-width: 1100px) 100vw, 52vw"
                  className={`${styles.fillImage} object-cover object-center`}
                />
              </div>

              <div className={styles.spotlightContent}>
                <div className={styles.spotlightMetaRow}>
                  <span className={styles.spotlightTag}>
                    <ActiveIcon size={15} aria-hidden="true" />
                    <span>{activeCategory.tag}</span>
                  </span>
                  <span className={styles.spotlightPriceBadge}>{activeCategory.priceBadge}</span>
                </div>

                <h3 className={styles.spotlightTitle}>{activeCategory.title}</h3>
                <p className={styles.spotlightSummary}>{activeCategory.summary}</p>
                <p className={styles.spotlightSpecs}>{activeCategory.specs}</p>

                <div className={styles.spotlightFooter}>
                  <span className={styles.spotlightIncluded}>{t('included_label')}</span>
                  <a href="#tarifas" className={styles.spotlightLink}>
                    <span>{t('select_label')}</span>
                    <ArrowDown size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  );
}
