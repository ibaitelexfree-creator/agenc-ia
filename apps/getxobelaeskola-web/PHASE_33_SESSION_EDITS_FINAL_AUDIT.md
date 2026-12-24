# PHASE 33 — SESSION EDITS FINAL AUDIT

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22

- **Policy:** `Service role or staff can insert session_edits` (`FOR INSERT TO authenticated, service_role WITH CHECK (auth.role() = 'service_role' OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol IN ('admin', 'instructor')))`).
- **Decision (G4):** `GRANT INSERT ON public.session_edits TO authenticated;` — **APPROVE FOR OPERATOR AUTHORIZATION**.
