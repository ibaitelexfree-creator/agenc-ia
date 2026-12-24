# PHASE 33 — FINAL AUTHORIZATION MATRIX

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Date:** 2026-12-22

| Table | Operation | Application Requirement | RLS Validation | Minimum Grant | Decision |
|---|---|---|---|---|---|
| `public.profiles` | `SELECT` | `leaderboard/route.ts`, Mission 08 2.1/2.2 | `Users can view own profile` (`auth.uid() = id`) | `GRANT SELECT ON public.profiles TO authenticated;` | **APPROVE** |
| `public.profiles` | `UPDATE` | `leaderboard/settings/route.ts` | `Actualizar perfil propio` + `trg_prevent_profile_privilege_escalation` | Deferred (not needed for Mission 08) | **DEFER** |
| `public.legal_consents` | `INSERT` | Consent capture, Mission 08 2.3 | `Users can insert own legal_consents` (`auth.uid() = user_id`) | `GRANT INSERT ON public.legal_consents TO authenticated;` | **APPROVE** |
| `public.stripe_audit_logs` | `SELECT` | Admin audit view, Mission 08 3a–3c | `Admins can view stripe_audit_logs` (`rol = 'admin'`) | `GRANT SELECT ON public.stripe_audit_logs TO authenticated;` | **APPROVE** |
| `public.session_edits` | `INSERT` | Staff session edits, Mission 08 3a–3c | `Service role or staff can insert session_edits` (`rol IN ('admin','instructor')`) | `GRANT INSERT ON public.session_edits TO authenticated;` | **APPROVE** |
| `public.inscripciones` | `SELECT` | Student enrollments, Mission 08 4 | `Inscripciones propias` (`auth.uid() = perfil_id`) | `GRANT SELECT ON public.inscripciones TO authenticated;` | **APPROVE** |
