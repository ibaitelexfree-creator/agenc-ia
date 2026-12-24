# PHASE 33 — REMAINING TABLES SECURITY REVIEW

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22  
**Status:** Read-Only Audit Complete

1. **`public.legal_consents`:** `GRANT INSERT TO authenticated` — protected by `Users can insert own legal_consents` (`WITH CHECK (auth.uid() = user_id)`). **APPROVED.**
2. **`public.session_edits`:** `GRANT INSERT TO authenticated` — protected by `Service role or staff can insert session_edits` (`rol IN ('admin', 'instructor')`). **APPROVED.**
3. **`public.inscripciones`:** `GRANT SELECT TO authenticated` — protected by `Inscripciones propias` (`auth.uid() = perfil_id`). **APPROVED.**
