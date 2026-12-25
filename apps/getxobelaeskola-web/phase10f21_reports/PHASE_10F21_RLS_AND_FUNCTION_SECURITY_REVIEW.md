# PHASE 10F-21: RLS AND FUNCTION SECURITY REVIEW

**Scope:** Security review of RLS enablement, policies, and `SECURITY DEFINER` functions in `canonical_schema.sql`.  
**Methodology:** Parsed all `ENABLE ROW LEVEL SECURITY`, `CREATE POLICY`, and `CREATE FUNCTION` statements.  
**Classification:** Every finding is classified as `CONFIRMED FROM DUMP`, `POTENTIAL`, or `NOT VERIFIABLE FROM THIS DUMP`.

## 1. RLS Findings
- **Tables WITHOUT RLS (3 tables) — `CONFIRMED FROM DUMP`:**
  - `public.experiencias`
  - `public.indexing_log`
  - `public.intentos_evaluacion`
  - *Risk (`POTENTIAL`):* If `anon` or `authenticated` roles hold `SELECT`/`INSERT`/`UPDATE` grants on these tables, data is exposed without row-level filtering.
- **Tables WITH RLS Enabled but 0 Policies (7 tables) — `CONFIRMED FROM DUMP`:**
  - `public.api_cache`, `public.legal_consents`, `public.order_items`, `public.orders`, `public.reviews`, `public.stripe_events_log`, `public.weather_history`.
  - *Note:* Default-deny applies to non-bypass roles, which may be intentional for service-role-only tables (`stripe_events_log`, `api_cache`) or may block legitimate client access (`orders`, `reviews`).
- **Broad Policies (`USING (true)` or `WITH CHECK (true)`) (27 policies) — `CONFIRMED FROM DUMP`:**
  - 27 of 75 policies use `true` in `USING` or `WITH CHECK`. Whether these are intentional public-read catalogs or overly permissive write policies depends on the `TO <role>` clause and command (`SELECT` vs `ALL`/`INSERT`/`UPDATE`).

## 2. `SECURITY DEFINER` Function Findings
- **12 `SECURITY DEFINER` functions — `CONFIRMED FROM DUMP`:**
  - **2 with explicit `search_path` (`pg_catalog, public`):** `public.generar_numero_certificado()`, `public.get_or_create_weekly_challenge()`.
  - **10 WITHOUT `SET search_path` (`POTENTIAL` search_path hijacking risk):**
    - `public.add_xp(uuid, integer)`
    - `public.completar_desafio_diario(uuid, integer)`
    - `public.es_staff()`
    - `public.evaluar_habilidades(uuid)`
    - `public.handle_new_user()`
    - `public.merge_respuestas_autosave(uuid, uuid, jsonb, timestamptz)`
    - `public.registrar_actividad_alumno(uuid)`
    - `public.trigger_verificar_desbloqueos()`
    - `public.update_updated_at_column()`
    - `public.verificar_desbloqueos_dependencias(uuid)`

## 3. Explicit Limitations (`NOT VERIFIABLE FROM THIS DUMP`)
Because `canonical_schema.sql` was generated with `--no-owner --no-privileges`, **object ownership, `GRANT`s, role memberships, `BYPASSRLS` attributes, and runtime RLS enforcement CANNOT be validated from this dump.**

## 4. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase B/Security: RLS & Function Review | 100% | 0.0h |
