# MIGRATION HISTORY RECONCILIATION MASTER HANDOVER

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  
**Final Decision:** **PARTIAL** — All 43 `REFERENCES`-before-`CREATE` occurrences and 8 duplicate timestamp groups are verified from the repository, but Production and DEVELOP `schema_migrations` remain `UNKNOWN` without remote read-only authorization.

---

## 1. Consolidated Findings

- **43 `REFERENCES`-before-`CREATE` occurrences:** All 43 are **CONFIRMED ORDERING DEFECTS** across 3 tables: `public.niveles_formacion` (1), `public.profiles` (41), and `public.reservas_alquiler` (1, never created in the 121 migrations).
- **8 Duplicate Timestamp Groups:** 41 files share duplicate version prefixes, creating CLI 3.7.0 version-tracking ambiguity.
- **Recommended Path:** **Option C (8.7 / 10.0)** — Verified Schema Baseline from an authorized, reconciled Production reference.

## 2. Next Authorization Requirement (Remote Read-Only Query)

To unblock Option C, separate authorization is requested to run **SELECT-only** queries against Production (`xbledhifomblirxurtyv`) and DEVELOP (`wdxdxwwnvaekpttvchpy`):

- **Target Project 1:** `xbledhifomblirxurtyv` (Production)
  - **Proposed SQL:** `SELECT version, name FROM supabase_migrations.schema_migrations ORDER BY version;`
  - **Information Returned:** Exact list of applied migration versions and names (no user/business data, no secrets).
  - **Why Necessary:** Resolves which files in the 4 duplicate `202401010000xx` pairs and 3 `20260315*` entries are actually applied in Production.
  - **Safety:** Strictly `SELECT`-only; cannot modify data or schema.
- **Target Project 2:** `wdxdxwwnvaekpttvchpy` (DEVELOP)
  - **Proposed SQL:** `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;`
  - **Information Returned:** List of tables in `public` schema to confirm whether DEVELOP is empty.
  - **Safety:** Strictly `SELECT`-only; cannot modify data or schema.
