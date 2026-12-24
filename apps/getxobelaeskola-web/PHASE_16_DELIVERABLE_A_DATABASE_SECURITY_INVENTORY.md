# PHASE 16 — DELIVERABLE A: DATABASE SECURITY INVENTORY

**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

---

## 1. Tables with RLS Disabled (Production Catalog)
1. `public.experiencias` — Public experience catalog; requires RLS enabled with public `SELECT` for active items and `es_staff()`/`service_role` for writes.
2. `public.indexing_log` — Internal SEO/indexing log; requires RLS enabled with `service_role` / `es_staff()` only (no `anon` or student `authenticated` access).
3. `public.intentos_evaluacion` — Sensitive academic evaluation attempts (questions, answers, scores); requires RLS enabled with `auth.uid() = alumno_id` for `SELECT` and `es_staff()`/`service_role` for grading/admin.

## 2. Publicly Permissive Newsletter Policies
- `public.newsletters`: `ALL` policy for `{public}` with `USING (true)` — allows unauthorized read/modify/delete if grants permit.
- `public.newsletter_subscriptions`: `INSERT` and `ALL` policies for `{public}` with `USING (true)` — exposes subscriber emails.

## 3. Excessive Table Privileges (`anon` & `authenticated`)
Production catalog queries confirmed `anon` and `authenticated` hold `SELECT, INSERT, UPDATE, DELETE, TRUNCATE` on 11+ sensitive tables including `profiles`, `legal_consents`, `orders`, `stripe_events_log`, `reservas_alquiler`, `inscripciones`. **`TRUNCATE` is not governed by RLS** and must be revoked from `PUBLIC`, `anon`, and `authenticated`.
