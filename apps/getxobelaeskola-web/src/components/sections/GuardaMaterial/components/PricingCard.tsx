'use client';

import Link from 'next/link';
import { motion, type Variants } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Anchor, ArrowUpRight, CheckCircle2, Sailboat, Waves, Wind, type LucideIcon } from 'lucide-react';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import styles from '../GuardaMaterial.module.css';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

type PlanId = 'velero' | 'windsurf' | 'piragua_normal' | 'piragua_grande';

interface PlanConfig {
  id: PlanId;
  Icon: LucideIcon;
  featured?: boolean;
}

const PRICING_PLANS: PlanConfig[] = [
  { id: 'velero', Icon: Sailboat, featured: true },
  { id: 'windsurf', Icon: Wind },
  { id: 'piragua_normal', Icon: Waves },
  { id: 'piragua_grande', Icon: Anchor },
];

const gridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_OUT_EXPO },
  },
};

export default function PricingCard() {
  const t = useTranslations('guarda_material.pricing');
  const locale = useLocale();
  const prefersReducedMotion = usePrefersReducedMotion();

  const currency = t('currency');
  const includedItems = [t('item1'), t('item2'), t('item3'), t('item4')];
  const generalContactHref = `/${locale}/contacto/localizacion?servicio=guarda-material`;

  return (
    <section
      id="tarifas"
      className={styles.pricingSection}
      aria-labelledby="pricing-section-heading"
    >
      <div className={styles.sectionInner}>
        <motion.div
          className={styles.sectionHeaderCentered}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
        >
          <p className={styles.sectionEyebrow}>{t('eyebrow')}</p>
          <h2 id="pricing-section-heading" className={styles.sectionTitle}>
            {t('title')}
          </h2>
          <p className={styles.sectionSubtitle}>{t('subtitle')}</p>
        </motion.div>

        <motion.div
          className={styles.pricingGrid}
          variants={prefersReducedMotion ? undefined : gridVariants}
          initial={prefersReducedMotion ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
        >
          {PRICING_PLANS.map(({ id, Icon, featured }) => {
            const name = t(`plans.${id}.name`);
            const amount = t(`plans.${id}.amount`);
            const period = t(`plans.${id}.period`);
            const priceLabel = t(`plans.${id}.price_label`);
            const badge = t(`plans.${id}.badge`);
            const detail = t(`plans.${id}.detail`);
            const planHref = `/${locale}/contacto/localizacion?servicio=guarda-material&tipo=${id}`;

            return (
              <motion.article
                key={id}
                className={`${styles.pricingCard} ${featured ? styles.pricingCardFeatured : ''}`}
                variants={prefersReducedMotion ? undefined : cardVariants}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { y: -6, transition: { type: 'spring', stiffness: 320, damping: 24 } }
                }
              >
                <div>
                  <div className={styles.pricingCardTop}>
                    <span className={styles.pricingIconBadge} aria-hidden="true">
                      <Icon size={20} strokeWidth={2} />
                    </span>
                    <span className={styles.pricingBadge}>{badge}</span>
                  </div>

                  <h3 className={styles.pricingPlanName}>{name}</h3>

                  <div className={styles.pricingCardPrice} aria-label={priceLabel}>
                    <span className={styles.pricingCardAmount}>{amount}</span>
                    <div className={styles.pricingCardUnit}>
                      <span className={styles.pricingCardCurrency}>{currency}</span>
                      <span className={styles.pricingCardPeriod}>/{period}</span>
                    </div>
                  </div>

                  <hr className={styles.pricingCardDivider} />

                  <p className={styles.pricingPlanDetail}>{detail}</p>
                </div>

                <Link href={planHref} className={styles.pricingCardCta}>
                  <span>{t('cta')}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </motion.article>
            );
          })}
        </motion.div>

        <motion.div
          className={styles.includedStrip}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
        >
          <div className={styles.includedHeader}>
            <h3 className={styles.includedHeading}>{t('included_heading')}</h3>
            <Link href={generalContactHref} className={styles.pricingMainCta}>
              <span>{t('cta')}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <ul className={styles.includedGrid}>
            {includedItems.map((item, index) => (
              <li key={index} className={styles.includedItem}>
                <CheckCircle2 size={18} className={styles.includedIcon} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <p className={styles.pricingCardNote}>{t('note')}</p>
        </motion.div>
      </div>
    </section>
  );
}
