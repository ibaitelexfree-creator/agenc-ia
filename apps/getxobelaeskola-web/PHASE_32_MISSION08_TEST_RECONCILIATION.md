# PHASE 32 — MISSION 08 TEST RECONCILIATION

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22  
**Original File:** `supabase/tests/mission08_rls_and_rpc_security.sql` (SHA-256: `6F54CC071EC21FCA50DF21B877BA3CDBC773C1C6902281DDE9DB9E8ECDFDC991`, untouched)

Reconciled copy used Option A for `profiles` (omitting `email`), `cursos` (`slug`, `nombre_eu`, `duracion_h`), `legal_consents`, `session_edits`, and SQLSTATE `42501` assertions for `anon` `SELECT` checks.
