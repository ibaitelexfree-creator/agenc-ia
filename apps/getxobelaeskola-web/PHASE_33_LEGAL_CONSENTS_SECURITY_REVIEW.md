# PHASE 33 — LEGAL CONSENTS SECURITY REVIEW

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22  
**Status:** Read-Only Verification Complete

- **Columns:** `id`, `user_id`, `full_name`, `email`, `dni`, `ip_address`, `legal_text`, `consent_type`, `reference_id`, `created_at`.
- **Policy:** `Users can insert own legal_consents` (`FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id)`).
- **Decision (G2):** `GRANT INSERT ON public.legal_consents TO authenticated;` — **APPROVE FOR OPERATOR AUTHORIZATION**.
