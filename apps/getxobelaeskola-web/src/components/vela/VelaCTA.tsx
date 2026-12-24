"use client";
import { motion } from "framer-motion";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";

export default function VelaCTA() {
  const t = useTranslations("que_es_la_vela");
  const params = useParams();
  const locale = (params?.locale as string) || "es";

  return (
    <section
      className="bg-[#F5F5F7] bg-cover bg-center bg-no-repeat py-16 sm:py-24 md:py-32 px-4 sm:px-6 relative overflow-hidden"
      style={{ backgroundImage: "url('/images/vela/cta-bg.png')" }}
    >
      {/* Light overlay for text readability */}
      <div className="absolute inset-0 bg-[#F5F5F7]/80 backdrop-blur-[1px] pointer-events-none" />
      <div className="max-w-4xl mx-auto text-center relative z-10">

        {/* Decorative divider line */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="h-px bg-[#E8E8ED] mb-12 sm:mb-20 origin-center"
        />

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-[#86868B] text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] mb-4 sm:mb-6 font-sans"
        >
          {t("cta_eyebrow")}
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="text-[#1D1D1F] leading-tight mb-4 sm:mb-6 font-bold"
          style={{
            fontFamily: "var(--font-dm-serif)",
            fontSize: "clamp(1.75rem, 4.5vw, 3.5rem)",
          }}
        >
          {t("cta_title")}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-[#86868B] text-sm sm:text-base md:text-lg mb-8 sm:mb-12 max-w-lg mx-auto font-sans"
        >
          {t("cta_subtitle")}
        </motion.p>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="flex flex-col gap-4 justify-center items-center"
        >
          {/* Texto en cursiva estilizado encima del botón */}
          <p className="text-[#0071E3] italic text-base sm:text-lg font-medium tracking-wide">
            {t("cta_button_start")}
          </p>

          {/* Botón azul principal */}
          <Link
            href={`/${locale}/courses`}
            className="w-full sm:w-auto inline-block bg-[#0071E3] text-white font-medium text-sm sm:text-base font-sans
                       px-8 sm:px-10 py-3.5 rounded-full hover:bg-[#0077ED] 
                       transition-all duration-200 shadow-[0_4px_16px_rgba(0,113,227,0.3)]
                       hover:shadow-[0_6px_24px_rgba(0,113,227,0.4)] hover:scale-[1.02] text-center"
          >
            {t("cta_button_all")}
          </Link>
        </motion.div>

      </div>
    </section>
  );
}
