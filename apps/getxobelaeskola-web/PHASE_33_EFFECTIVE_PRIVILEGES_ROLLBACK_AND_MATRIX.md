# PHASE 33 — EFFECTIVE PRIVILEGES, ROLLBACK AND MATRIX

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22

| ID | Table | Operation | Decision | Confidence |
|---|---|---|---|---|
| G1 | `public.profiles` | `SELECT` | **APPROVE WITH RESTRICTIONS** | HIGH |
| G2 | `public.legal_consents` | `INSERT` | **APPROVE FOR OPERATOR AUTHORIZATION** | HIGH |
| G3 | `public.stripe_audit_logs` | `SELECT` | **APPROVE FOR OPERATOR AUTHORIZATION** | HIGH |
| G4 | `public.session_edits` | `INSERT` | **APPROVE FOR OPERATOR AUTHORIZATION** | HIGH |
| G5 | `public.inscripciones` | `SELECT` | **APPROVE FOR OPERATOR AUTHORIZATION** | HIGH |

**Rollback:** Individual `REVOKE` statements for each of G1–G5.
