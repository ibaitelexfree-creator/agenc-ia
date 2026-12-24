# PHASE 33 — AUTHENTICATED GRANT PROPOSAL

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Date:** 2026-12-22  
**Status:** Awaiting Operator Authorization

## 1. Proposed Minimum SQL Statements
```sql
GRANT SELECT ON public.profiles TO authenticated;
GRANT INSERT ON public.legal_consents TO authenticated;
GRANT SELECT ON public.stripe_audit_logs TO authenticated;
GRANT INSERT ON public.session_edits TO authenticated;
GRANT SELECT ON public.inscripciones TO authenticated;
```

## 2. Existing RLS Protections
- `profiles`: `Users can view own profile` (`auth.uid() = id`).
- `legal_consents`: `Users can insert own legal_consents` (`WITH CHECK (auth.uid() = user_id)`).
- `stripe_audit_logs`: `Admins can view stripe_audit_logs` (`rol = 'admin'`).
- `session_edits`: `Service role or staff can insert session_edits` (`rol IN ('admin', 'instructor')`).
- `inscripciones`: `Inscripciones propias` (`auth.uid() = perfil_id`).

## 3. Rollback Strategy
```sql
REVOKE SELECT ON public.profiles FROM authenticated;
REVOKE INSERT ON public.legal_consents FROM authenticated;
REVOKE SELECT ON public.stripe_audit_logs FROM authenticated;
REVOKE INSERT ON public.session_edits FROM authenticated;
REVOKE SELECT ON public.inscripciones FROM authenticated;
```
