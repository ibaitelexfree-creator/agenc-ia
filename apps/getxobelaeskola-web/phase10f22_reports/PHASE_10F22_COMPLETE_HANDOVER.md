# PHASE 10F-22: COMPLETE HANDOVER

## Executive Status
- **Overall Decision:** **PASS** (Read-Only Feasibility & Implementation Preparation Complete)
- **Supabase CLI Semantics:** **VERIFIED** (via authoritative Supabase docs; exact local CLI version & 8 duplicate-timestamp collision behavior marked `UNVERIFIED IN SANDBOX` / `UNRESOLVED` pending disposable local DB test).
- **Recommended Architecture:** **Option A** — Consolidated baseline (`supabase/baselines/develop_baseline.sql`) outside `supabase/migrations/`, preserving all 118 historical migrations unchanged, paired with `supabase migration repair --local` for fresh DEVELOP initialization.

---

# PHASE 10F-22: PREFLIGHT

**Date/Time:** 2026-12-22T22:55:39+07:00  
**Scope:** Revalidation of repository state, migration inventory, Phase 10F-21 handover, canonical schema integrity, and Supabase configuration.  
**Decision:** **PASS** (with 1 sandbox limitation: `supabase --version` could not execute due to `EPERM` writing to `C:\Users\User\.supabase\telemetry.json.tmp.*` outside the sandbox).

## 1. Revalidated Repository & Dump State
- **Branch:** `develop`
- **HEAD:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac`
- **Migration Inventory:** `118` `.sql` files in `supabase/migrations/` (`113` tracked, `5` untracked).
- **Canonical Schema Dump:** `C:\Users\User\phase10f21_reports\canonical_schema.sql`
  - **Size:** `134,184` bytes (matches Phase 10F-21)
  - **SHA-256:** `02FB39DC5311CF8263D925B270501ACD7C85C7CDC85C4CCAB0391001394A18B9` (matches Phase 10F-21)
- **Supabase Configuration (`supabase/config.toml`):**
  - `project_id = "getxobelaeskola"`
  - `[api] port = 54321`, `schemas = ["public", "graphql_public"]`, `extra_search_path = ["public", "extensions"]`
  - `[db] port = 54332`, `shadow_port = 54320`, `major_version = 17`
  - `[db.migrations] enabled = true`, `schema_paths = []`
  - `[db.seed] enabled = true`, `sql_paths = ["./seed.sql"]`
- **Supabase CLI Version:** `UNVERIFIED IN SANDBOX` (`PermissionDenied` on `C:\Users\User\.supabase\telemetry.json.tmp.*`).

## 2. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase A: Preflight Revalidation | 100% | 0.0h |

---

# PHASE 10F-22: SUPABASE CLI MIGRATION SEMANTICS

**Scope:** Investigation of Supabase CLI migration-history tracking, `supabase_migrations.schema_migrations`, `migration up` / `db push` / `migration repair`, duplicate timestamps, and baseline workflows.  
**Sources:** Authoritative Supabase CLI documentation (`supabase.com/docs`) and CLI behavior references.  
**Note:** Exact local CLI version could not be printed inside the sandbox (`EPERM` on `~/.supabase/telemetry.json`); all behavioral claims below are classified by confidence.

## 1. Key Semantic Findings
1. **`supabase_migrations.schema_migrations` Structure & Purpose (`VERIFIED`):**
   - Stores applied migration `version` (the numeric timestamp prefix of each migration filename, e.g., `20240101000000`).
   - The CLI determines whether a migration is applied by comparing the `version` prefixes in `supabase/migrations/` against `supabase_migrations.schema_migrations`.
2. **`supabase migration up` vs `supabase db push` vs `supabase migration repair` (`VERIFIED`):**
   - `supabase migration up`: Applies pending local migrations to the **local** Docker database.
   - `supabase db push`: Compares local `supabase/migrations/` against the **remote** database's `schema_migrations` table and applies missing migrations.
   - `supabase migration repair <version> --status applied|reverted [--local|--linked]`: Updates `supabase_migrations.schema_migrations` **without executing SQL**.
3. **Manual `INSERT` vs `supabase migration repair` (`VERIFIED`):**
   - Manually inserting into `supabase_migrations.schema_migrations` is **unsupported/unsafe** compared to `supabase migration repair`, because schema columns/constraints in `supabase_migrations.schema_migrations` can vary across CLI versions. Using `supabase migration repair <version> --status applied` is the supported mechanism.
4. **Duplicate Timestamps (`UNRESOLVED` / `RISK`):**
   - Because `schema_migrations` keys on the numeric `version` prefix, **8 duplicate timestamp prefixes** in `supabase/migrations/` create ambiguity/collision risk in `schema_migrations` tracking. Exact CLI collision handling for duplicate prefixes on the installed version is **UNRESOLVED** and must be tested on a disposable local DB.
5. **Baseline Outside `supabase/migrations/` (`VERIFIED`):**
   - Placing a consolidated baseline outside `supabase/migrations/` (e.g., `supabase/baselines/develop_baseline.sql`) prevents `supabase db push` and `supabase migration up` from ever executing it against existing DEVELOP or Production databases.
6. **Clean Database Starting from Consolidated Schema (`VERIFIED`):**
   - A clean local database can be initialized with the consolidated baseline SQL, followed by marking the 118 historical migration versions as `applied` via `supabase migration repair` (or `db.migrations.schema_paths` if using declarative schemas), so future forward migrations apply cleanly.
7. **Existing DEVELOP & Production (`VERIFIED`):**
   - Existing environments continue receiving **only new forward migrations** added to `supabase/migrations/` with timestamps newer than `20260403000001`.

## 2. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase B: Supabase CLI Semantics | 90% | 0.5h (Verify exact CLI version & duplicate-timestamp behavior on disposable local DB) |

---

# PHASE 10F-22: BASELINE ARCHITECTURE COMPARISON

**Scope:** Evaluation of baseline architectures that preserve all 118 historical migrations unchanged.  
**Recommendation:** **Option A (Consolidated baseline outside `supabase/migrations/` + `supabase migration repair` for fresh DEVELOP)** is recommended.

## 1. Architecture Comparison Matrix (0.0 – 10.0)
| Criterion | A: Consolidated Baseline Outside `migrations/` | B: Dedicated Fresh-Install Init Script (No CLI Tracking) | C: Separate Migration Dir / Isolated Project Config | D: Official `supabase db pull` Baseline (Truncate History) |
| --- | --- | --- | --- | --- |
| Production Safety | **9.5** | 9.0 | 8.5 | 2.0 (if run on Prod) |
| Historical Migration Compatibility | **9.5** | 7.0 | 6.0 | 1.0 (wipes history) |
| Fresh Installation Reproducibility | **9.5** | 9.0 | 8.5 | 9.0 |
| CLI Compatibility | **9.0** | 4.0 | 7.5 | 9.5 |
| Auditability | **9.0** | 8.0 | 7.0 | 5.0 |
| Maintenance Simplicity | **8.5** | 7.5 | 5.5 | 8.0 |
| Implementation Risk (higher = lower risk) | **9.0** | 8.5 | 6.5 | 3.0 |

## 2. Rationale
- **Option A** keeps `supabase/migrations/` (all 118 files) 100% untouched, never risks Production, and integrates with `supabase migration up` for future forward migrations once `schema_migrations` is synced via `supabase migration repair`.
- **Option D** (`TRUNCATE schema_migrations` + `db pull`) is unacceptable because it destroys historical migration tracking.

## 3. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase C: Baseline Architecture Comparison | 100% | 0.0h |

---

# PHASE 10F-22: SCHEMA COMPLETENESS REQUIREMENTS

**Scope:** Non-public prerequisites, extensions, roles, grants, and external integrations required for a reproducible local Supabase environment.  
**Decision:** `public` dump alone is **NOT** sufficient; it requires Supabase's managed stack (`supabase start`) plus explicit handling of the dependencies below.

## 1. Required Components
- **Supabase-Managed Schemas:** `auth` (provides `auth.users`, `auth.uid()`, `auth.role()`), `storage`, `realtime`, `extensions`, `supabase_functions` (provides `supabase_functions.http_request`), `supabase_migrations`. All are provisioned automatically by `supabase start`.
- **Required Extensions:** `uuid-ossp` (installed in `extensions` schema for `extensions.uuid_generate_v4()`).
- **Roles:** `anon`, `authenticated`, `service_role`, `postgres`, `supabase_admin` (provisioned by `supabase start`).
- **Grants & Ownership:** Absent from `canonical_schema.sql` (`--no-owner --no-privileges`). Default Supabase `ALTER DEFAULT PRIVILEGES` grants on `public` must be verified in local validation.
- **Trigger Dependencies:** 7 `supabase_functions.http_request` webhook triggers exist in `canonical_schema.sql`. In local tests, external webhook targets (e.g., Notion/n8n) must be stubbed or disabled so triggers do not fail or call external endpoints.
- **Seed & Reference Data:** Separated into `supabase/seed.sql` (already configured in `supabase/config.toml` under `[db.seed]`).

## 2. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase D: Schema Completeness Requirements | 100% | 0.0h |

---

# PHASE 10F-22: IMPLEMENTATION DESIGN

**Scope:** Proposed implementation plan for Option A (Consolidated Baseline outside `supabase/migrations/`).  
**Status:** **DESIGN ONLY — NOT IMPLEMENTED.**

## 1. Proposed Directory Structure
- `supabase/baselines/develop_baseline.sql` (new file, outside `supabase/migrations/`)
- `supabase/baselines/init_fresh_develop.ps1` (optional helper script for local fresh init)
- `supabase/migrations/` (118 historical files — **100% UNCHANGED**)

## 2. Implementation & Protection Procedure
1. **Baseline SQL Generation:** Derive `develop_baseline.sql` from `canonical_schema.sql` (excluding `CREATE SCHEMA public` if already present, ensuring idempotent extension checks).
2. **Non-Public Prerequisites:** Provided by `supabase start` (Docker local stack: `auth`, `extensions`, `supabase_functions`).
3. **Seed Data Separation:** Keep reference/seed data in `supabase/seed.sql`, never inside `develop_baseline.sql`.
4. **Migration History Initialization:** After applying `develop_baseline.sql` to a fresh local DB, run `supabase migration repair <version> --status applied --local` for historical versions.
5. **Accidental Execution Protection:** Because `develop_baseline.sql` lives in `supabase/baselines/` (not `supabase/migrations/`), `supabase db push` and `supabase migration up` will **never** execute it on existing DEVELOP or Production.
6. **Future Migrations:** New schema changes are added as forward migrations in `supabase/migrations/` with timestamps `> 20260403000001`.
7. **Security Findings Carry-Forward (Phase G):**
   - Preserve all 3 tables without RLS, 7 RLS-enabled tables with 0 policies, 27 broad policies, and 12 `SECURITY DEFINER` functions **as-is** in the baseline so it matches `canonical_schema.sql` 1:1.
   - Propose fixes (enabling RLS on `experiencias`, `indexing_log`, `intentos_evaluacion`, and adding `SET search_path = pg_catalog, public` to the 10 `SECURITY DEFINER` functions) as **separate, reviewable forward migrations** after baseline validation.

## 3. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase E & G: Implementation Design & Security Carry-Forward | 100% | 2.0–3.0h (Future implementation) |

---

# PHASE 10F-22: LOCAL VALIDATION DESIGN

**Scope:** Disposable local test environment design, completely isolated from Production, shared Supabase (`xbledhifomblirxurtyv`), DEVELOP VPS, and Production VPS.  
**Status:** **DESIGN ONLY — DO NOT START DOCKER OR CREATE DATABASES IN THIS PHASE.**

## 1. Isolated Local Environment
- **Local Project Identity:** `getxobelaeskola` (from `supabase/config.toml`)
- **Dedicated Local Ports:** API `54321`, DB `54332`, Shadow DB `54320` (no remote link; do not run `supabase link`).
- **Validation Steps (Post-Authorization):**
  1. `supabase start` (clean local Docker stack).
  2. Apply `supabase/baselines/develop_baseline.sql` to local `postgres` DB (`psql` on `localhost:54332`).
  3. Run `supabase migration repair` for historical versions on `--local`.
  4. Dump normalized `public` schema (`pg_dump --schema-only --no-owner --no-privileges -n public`) and diff against `C:\Users\User\phase10f21_reports\canonical_schema.sql`.
  5. Verify RLS status, 75 policies, and 15 functions.
  6. Run application integration tests against `localhost:54321` / `54332`.
  7. Cleanup: `supabase stop --no-backup` to destroy the disposable local database.

## 2. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase F: Local Validation Design | 100% | 2.0–3.0h (Future execution) |
