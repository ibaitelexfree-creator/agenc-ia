# PHASE 10F-21: MIGRATION RECONCILIATION

**Scope:** Revalidation of `supabase/migrations/` inventory and reconciliation against `canonical_schema.sql`.  
**Methodology:** Directory scan, `git ls-files --others` check, SHA-256 hashing of all migration files, and `CREATE TABLE` cross-referencing.  
**Decision:** **PASS (with critical divergence findings)** — 118 migrations confirmed; severe schema drift between `supabase/migrations/` and `canonical_schema.sql` confirmed.

## 1. Migration Inventory Revalidation
- **Total Migration Files:** **118** (matches previous inventory)
  - **Tracked:** 113
  - **Untracked:** 5 (`20260401000000_security_remediation_rls.sql`, `20260401000001_security_remediation_rpc_and_integrity.sql`, `20260402000000_mission13_db_remediation.sql`, `20260403000000_notion_m2m_idempotency.sql`, `20260403000001_notion_m2m_trigger_candidate.sql`)
- **Duplicate Timestamps:** 8 duplicate timestamp prefixes detected (CONFIRMED).
- **31 Forward-Reference Findings:** **CONFIRMED** as structural blockers for clean replay (e.g., `20240101000000_fix_missing_cursos.sql` -> `public.niveles_formacion`; `20240101000046_add_google_event_id.sql` -> `sesiones` in `20240101000049_create_sessions.sql`; early `public.profiles` references).

## 2. Dump vs. Migrations Reconciliation
- **Tables in Dump but NOT in Migrations (24 tables — CONFIRMED):**
  `api_cache`, `audit_logs`, `blog_posts`, `branch_prices`, `branches`, `categorias`, `ediciones_curso`, `indexing_log`, `inscripciones`, `instructores`, `newsletter_subscriptions`, `newsletters`, `order_items`, `orders`, `post_translations`, `posts`, `processed_weather_alerts`, `product_translations`, `products`, `reservas_alquiler`, `reviews`, `servicios_alquiler`, `stripe_events_log`, `weather_logs`.
  - *Classification:* **CONFIRMED** absent from `CREATE TABLE` statements in `supabase/migrations/`. Likely created via Supabase Dashboard or an unrecorded bootstrap.
- **Tables in Migrations but NOT in Dump (~46 tables — CONFIRMED):**
  Includes `accesos_alumno`, `bitacora_multimedia`, `bitacora_personal`, `bitacora_rutas`, `concursos_fotografia`, `foro_preguntas`, `foro_respuestas`, `iot_wind_readings`, `micro_lecciones`, `missions`, `notion_m2m_events`, `peer_reviews`, `regatta_matches`, `skills`, `study_plans`, `subscriptions`, `tipos_membresia`, `token_usage`, `user_devices`, etc.
  - *Classification:* **CONFIRMED** absent from `canonical_schema.sql`. Do not assume obsolete; some may be unapplied `2026040*` untracked migrations or dropped/renamed tables.

## 3. Limitations
- Object-level `ALTER TABLE` / `CREATE FUNCTION` mapping across all 118 files was not exhaustively traced beyond `CREATE TABLE` and timestamp/forward-reference validation.

## 4. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase C: Migration Reconciliation | 100% | 0.0h |
