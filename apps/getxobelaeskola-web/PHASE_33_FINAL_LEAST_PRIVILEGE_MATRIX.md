# PHASE 33 — FINAL LEAST-PRIVILEGE MATRIX

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Date:** 2026-12-22

| ID | Table | Operation | Required by Application | Security Verified | Minimum Privilege | Decision | Confidence |
|---|---|---|---|---|---|---|---|
| G1 | `public.profiles` | `SELECT` | Yes (`leaderboard/route.ts`, Mission 08) | Yes (`auth.uid() = id`) | `GRANT SELECT ON public.profiles TO authenticated;` | **APPROVE WITH RESTRICTIONS** | HIGH |
| G2 | `public.legal_consents` | `INSERT` | Yes (Mission 08) | Yes (`auth.uid() = user_id`) | `GRANT INSERT ON public.legal_consents TO authenticated;` | **APPROVE FOR OPERATOR AUTHORIZATION** | HIGH |
| G3 | `public.stripe_audit_logs` | `SELECT` | Yes (Admin audit, Mission 08) | Yes (`rol = 'admin'` + trigger) | `GRANT SELECT ON public.stripe_audit_logs TO authenticated;` | **APPROVE FOR OPERATOR AUTHORIZATION** | HIGH |
| G4 | `public.session_edits` | `INSERT` | Yes (Staff edits, Mission 08) | Yes (`rol IN ('admin','instructor')`) | `GRANT INSERT ON public.session_edits TO authenticated;` | **APPROVE FOR OPERATOR AUTHORIZATION** | HIGH |
| G5 | `public.inscripciones` | `SELECT` | Yes (Student enrollments, Mission 08) | Yes (`auth.uid() = perfil_id`) | `GRANT SELECT ON public.inscripciones TO authenticated;` | **APPROVE FOR OPERATOR AUTHORIZATION** | HIGH |
