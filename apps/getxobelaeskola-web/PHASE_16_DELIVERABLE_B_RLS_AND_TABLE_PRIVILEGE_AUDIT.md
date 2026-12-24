# PHASE 16 — DELIVERABLE B: RLS AND TABLE PRIVILEGE AUDIT

**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

---

## 1. Privilege & Policy Remediation Requirements
1. **Revoke `TRUNCATE`:** `REVOKE TRUNCATE ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;`
2. **Revoke Excessive `anon` Writes:** `anon` must not hold `INSERT/UPDATE/DELETE` on `profiles`, `inscripciones`, `reservas_alquiler`, `orders`, `stripe_events_log`, `legal_consents`, `intentos_evaluacion`.
3. **Newsletter Least-Privilege:**
   - `newsletters`: `SELECT` for published/public if needed, `ALL` restricted to `es_staff()` / `service_role`.
   - `newsletter_subscriptions`: `INSERT` only for `anon`/`authenticated` (with email validation), `SELECT`/`UPDATE`/`DELETE` restricted to `service_role` / `es_staff()`.
4. **Enable RLS:** Enable RLS on `experiencias`, `indexing_log`, `intentos_evaluacion` with ownership/staff policies.
