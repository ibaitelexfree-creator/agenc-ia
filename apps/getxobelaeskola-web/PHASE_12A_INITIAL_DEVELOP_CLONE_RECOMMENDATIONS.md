# PHASE 12A — INITIAL DEVELOP CLONE RECOMMENDATIONS

1. **Database Structure:** Create a new isolated DEVELOP Supabase project and apply the reconciled DDL-only schema (no production data).
2. **Initial Data:** Copy only Category A/B public/reference tables (`cursos`, `modulos`, `unidades_didacticas`, `niveles_formacion`, `habilidades`, `logros`, `servicios_alquiler`) after review.
3. **Exclude by Default:** All Category D–H tables (`profiles`, `auth.users`, `inscripciones`, `reservas_alquiler`, `subscriptions`, `newsletter_subscriptions`, `stripe_audit_logs`).
4. **Synthetic Fixtures:** Seed synthetic test users, test enrollments, and Stripe `sk_test_`/`pk_test_` fixtures.
5. **Auth & Storage:** Independent DEVELOP Auth and Storage buckets.
- **Status:** **PASS** (design only; no modifications made).
