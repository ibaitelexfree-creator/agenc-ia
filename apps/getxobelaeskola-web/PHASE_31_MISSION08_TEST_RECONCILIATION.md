# PHASE 31 — MISSION 08 TEST RECONCILIATION

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22  
**Original File:** `supabase/tests/mission08_rls_and_rpc_security.sql` (SHA-256: `6F54CC071EC21FCA50DF21B877BA3CDBC773C1C6902281DDE9DB9E8ECDFDC991`, untouched)

## 1. Reconciliations Applied in Test Copy
1. `public.profiles`: omitted `email` (stored in `auth.users.email`).
2. `public.cursos`: added `slug`, `nombre_eu`, `duracion_h`.
3. `public.legal_consents`: updated `INSERT` columns to `(user_id, full_name, email, dni, ip_address, legal_text, consent_type)`.
4. `public.session_edits`: updated `INSERT` columns to `(session_id, staff_id, field_name)`.
5. `anon` `SELECT` checks (1.1–1.4): wrapped in `EXCEPTION WHEN insufficient_privilege` to assert SQLSTATE `42501`.
