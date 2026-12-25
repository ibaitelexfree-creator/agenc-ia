# PHASE 10F-21: COMPLETE HANDOVER

## Executive Status
- **Overall Decision:** **PASS** (Read-Only Analysis & Design Complete)
- **Canonical Dump:** `C:\Users\User\phase10f21_reports\canonical_schema.sql` (134,184 bytes, SHA-256 `02FB39DC5311CF8263D925B270501ACD7C85C7CDC85C4CCAB0391001394A18B9`)
- **Key Finding:** `supabase/migrations/` (118 files) has 31 forward-reference conflicts AND is missing 24 tables present in `canonical_schema.sql`. Option B (Consolidated Fresh DEVELOP Baseline, preserving historical migrations) is recommended.

---

# PHASE 10F-21: PREFLIGHT AND FILE INTEGRITY

**Date/Time:** 2026-12-22T22:49:42+07:00  
**Scope:** Read-only preflight verification of the repository state and canonical schema dump integrity.  
**Methodology:** Executed read-only Git status/branch/HEAD checks and PowerShell `Get-Item` / `Get-FileHash -Algorithm SHA256` on the exact canonical dump path.  
**Decision:** **PASS** — Canonical dump is accessible, non-empty, matches the expected 134,184-byte size, and resides outside Git.

## 1. Repository Context
- **Repository Root:** `C:/Users/User/Desktop/agenc-ia`
- **Active Workspace:** `c:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web`
- **Branch:** `develop` (revalidated)
- **HEAD:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (revalidated; matches previously reported HEAD)
- **Initial Git Status:** Saved to scratch for final comparison. Pre-existing modified and untracked files exist in the working tree; none were modified during this mission.

## 2. Canonical Schema Dump Integrity
- **Exact Path:** `C:\Users\User\phase10f21_reports\canonical_schema.sql`
- **Accessible:** Yes (readable)
- **Actual Byte Size:** `134,184` bytes (matches reported size of 134,184 bytes)
- **Last Modified Time:** `2026-12-22 22:45:27`
- **SHA-256:** `02FB39DC5311CF8263D925B270501ACD7C85C7CDC85C4CCAB0391001394A18B9`
- **Outside Git:** Confirmed (`C:\Users\User\phase10f21_reports\` is outside `C:\Users\User\Desktop\agenc-ia`).

## 3. Scope & Limitations
- The dump was generated with `pg_dump --schema-only --no-owner --no-privileges -n public`.
- **What can be validated:** `public` schema DDL (tables, columns, constraints, indexes, triggers, functions, RLS enablement, RLS policies, and explicit cross-schema references).
- **What cannot be validated:** Non-public schemas (`auth`, `storage`, `realtime`, `extensions`, `supabase_functions`, `supabase_migrations`), object ownership, `GRANT`/privilege statements, role memberships, runtime RLS enforcement, and DEVELOP/Production environment isolation.

## 4. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase A: Preflight & File Integrity | 100% | 0.0h |

---

# PHASE 10F-21: CANONICAL SCHEMA INVENTORY

**Scope:** Read-only structural inventory of `C:\Users\User\phase10f21_reports\canonical_schema.sql` (`public` schema only).  
**Methodology:** Automated regex/AST-style line-by-line parsing of DDL statements in `canonical_schema.sql`, cross-checked with targeted counts for constraints and foreign keys.  
**Decision:** **PASS** — Complete inventory of `public` schema objects extracted.

## 1. Exact Counts vs. Parser Estimates
| Object Category | Count | Precision | Notes |
| --- | --- | --- | --- |
| Tables (`public.*`) | 59 | Exact | All standard base tables |
| Partitioned Tables | 0 | Exact | None present |
| Views / Materialized Views | 0 / 0 | Exact | None present |
| Sequences | 0 | Exact | Identity/UUID defaults used |
| Functions | 15 | Exact | 12 `SECURITY DEFINER`, 3 `SECURITY INVOKER` |
| Procedures | 0 | Exact | None present |
| Types / Domains | 0 / 0 | Exact | None present |
| Primary Keys | 59 | Exact | 1 per table |
| Foreign Keys | 61 | Exact | Includes 5 references to `auth.users` |
| Unique Constraints | 33 | Exact | `ADD CONSTRAINT ... UNIQUE` |
| Check Constraints | ~33 | Estimate | `CHECK (` occurrences in DDL |
| Triggers | 16 | Exact | `CREATE TRIGGER` statements |
| RLS-Enabled Tables | 56 | Exact | 3 tables lack `ENABLE ROW LEVEL SECURITY` |
| RLS-Forced Tables | 0 | Exact | No `FORCE ROW LEVEL SECURITY` |
| RLS Policies | 75 | Exact | Across 49 tables (7 RLS tables have 0 policies) |
| Extensions in Dump | 0 | Exact | Excluded by `-n public`; referenced via `extensions.*` |

## 2. Non-Public Schema Dependencies Represented in Dump
Although `-n public` excludes non-public DDL, the `public` schema explicitly depends on:
- `auth.uid()` — 43 occurrences (RLS policies & functions)
- `extensions.uuid_generate_v4()` — 8 occurrences (column defaults)
- `supabase_functions.http_request` — 7 occurrences (webhook triggers)
- `auth.users` — 5 occurrences (foreign keys)
- `auth.role()` — 2 occurrences (RLS policies)

## 3. Limitations
- Grants, owners, and non-public schema definitions are absent from this dump and cannot be inventoried.

## 4. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase B: Canonical Schema Inventory | 100% | 0.0h |

---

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

---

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

---

# PHASE 10F-21: BASELINE STRATEGY DECISION

**Scope:** Evidence-based comparison of reconstruction strategies for fresh DEVELOP databases.  
**Decision:** **Option B (Consolidated Baseline for fresh DEVELOP while preserving historical migrations)** is strongly recommended. **Status: PROPOSAL ONLY — NOT IMPLEMENTED.**

## 1. Strategy Comparison Matrix (0.0 – 10.0)
| Criterion | Option A: Repair/Reorder Historical | Option B: Consolidated Fresh DEVELOP Baseline | Option C: Manual Replay Ignoring Errors |
| --- | --- | --- | --- |
| Historical Compatibility | 2.0 | **9.5** | 4.0 |
| Fresh-Install Reproducibility | 3.0 | **9.5** | 1.5 |
| Production Safety | 3.5 | **9.5** | 2.0 |
| Auditability | 4.0 | **9.0** | 1.0 |
| Maintenance Ease | 2.5 | **8.5** | 2.0 |
| Implementation Safety | 3.0 | **9.0** | 1.5 |

### Score Explanations
- **Option A (Repair/Reorder):** Fails on reproducibility (3.0) because 24 tables present in `canonical_schema.sql` do not exist in `supabase/migrations/` at all. Modifying 118 historical files risks breaking Production migration history (3.5).
- **Option B (Consolidated Baseline):** Preserves all 118 historical migrations untouched (9.5), provides a single deterministic starting point for fresh DEVELOP (9.5), and never touches Production (9.5).
- **Option C (Manual Replay Ignoring Errors):** Non-deterministic (1.5), masks silent failures, and produces broken/incomplete schemas.

## 2. Option B Design & Unresolved Questions
- **Baseline Location:** A dedicated, clearly separated directory (e.g., `supabase/baselines/develop_baseline.sql` or a dedicated fresh-init script) outside `supabase/migrations/` so `supabase db push` does not accidentally apply it to existing environments.
- **Single-File Feasibility:** One baseline can represent all 59 `public` tables, 15 functions, 16 triggers, 75 policies, and 61 FKs, **provided** non-public prerequisites (`auth.users`, `extensions.uuid_generate_v4()`, `supabase_functions.http_request`) exist in the target Supabase instance.
- **Seed/Reference Data:** Must be separated from DDL into a distinct `seed.sql` (not part of schema baseline).
- **CRITICAL UNRESOLVED QUESTION:** Do **not** assume inserting historical versions into `supabase_migrations.schema_migrations` is safe or supported. Exact Supabase CLI version semantics (`supabase migration repair` vs `schema_migrations` table structure) must be verified against authoritative Supabase CLI documentation/source and tested on a disposable local database in a separately authorized phase.
- **Existing Environments:** Existing DEVELOP and Production must continue receiving **only forward migrations** (`supabase/migrations/`).

## 3. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase D: Baseline Strategy Decision | 100% | 0.0h (Design) / 4.0–6.0h (Future Impl.) |

---

# PHASE 10F-21: FUTURE VALIDATION PLAN (DESIGN ONLY)

**Scope:** Design of a disposable local validation procedure for the proposed Option B baseline.  
**Status:** **DESIGN ONLY — NOT EXECUTED.** Requires explicit authorization before any implementation or local database execution.

## 1. Disposable Local Validation Procedure
1. **Isolated Environment:** Spin up a clean, disposable local Supabase stack (`supabase start` in an isolated workspace/project) with zero connection to `xbledhifomblirxurtyv` or Production.
2. **Apply Baseline (Post-Authorization):** Execute the proposed baseline SQL against the clean local database.
3. **Catalog & Schema Comparison:**
   - Export normalized `pg_dump --schema-only --no-owner --no-privileges -n public` from the local DB.
   - Diff against `canonical_schema.sql` (normalizing whitespace/comment/ordering differences).
   - Verify exact counts: 59 tables, 59 PKs, 61 FKs, 33 Unique, 15 functions, 16 triggers, 56 RLS-enabled tables, 75 policies.
4. **Non-Public Schema & Grant Verification:**
   - Explicitly verify `auth`, `storage`, `extensions`, and `supabase_functions` dependencies.
   - Validate `GRANT`s and `SECURITY DEFINER` `search_path` behavior (which could not be verified from `canonical_schema.sql`).
5. **Seed Data & Application Tests:**
   - Apply separated seed/reference data.
   - Run application integration/E2E tests against the local DB.
6. **Historical Migration Integrity:**
   - Verify `git diff supabase/migrations/` is empty (all 118 historical migrations unchanged).
7. **Environment Isolation Proof:**
   - Prove DEVELOP/Production isolation separately via environment config and CI/CD audit (cannot be proven from `canonical_schema.sql`).

## 2. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase E: Future Validation Plan (Design) | 100% | 4.0–6.0h (Execution in future phase) |

---

## Next Step & Authorization Gate
- **Recommended Next Phase:** Phase 10F-22 — Verify Supabase CLI `schema_migrations` semantics and implement/validate Option B baseline on a **disposable local database**.
- **Authorization Gate:** Explicit user authorization is required before creating any baseline SQL file or executing any local/remote database commands.
