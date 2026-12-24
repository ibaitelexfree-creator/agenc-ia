# MIGRATION REMEDIATION OPTIONS COMPARISON

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  

## Option Evaluation (0.0 – 10.0)

| Criterion | A: Reorder/Rename `20240101000000` | B: Split Table & FK Creation | C: Minimal Pre-Migration (`20240101000000` before) | D: Baseline Squash / Schema Dump from Prod |
|---|---|---|---|---|
| **Clean-install compatibility** | 5.0 (still hits `profiles` at #3) | 6.0 (still hits `profiles` at #3) | 6.5 (still hits `profiles` at #3) | **9.5** (resolves `cursos`, `profiles`, and 43 FK issues) |
| **Existing DB compatibility** | 3.0 (history divergence risk) | 4.0 (modifies `20240101000000`) | 7.0 (new version, but `20240101000000` untouched) | **8.5** (if reconciled with `schema_migrations`) |
| **Migration history risk** | High (renaming breaks applied version) | Medium-High (edits applied file) | Low-Medium | Medium (requires `migration repair` on existing DBs) |
| **Data-loss risk** | Low (0) | Low (0) | Low (0) | Low (0, schema-only) |
| **Duplicate-object risk** | Medium (`"Lectura pública cursos"`) | Low-Medium | Low | Low |
| **Rollback complexity** | Low | Low | Low | Medium |
| **Future DEVELOP impact** | Poor (more blockers remain) | Poor (more blockers remain) | Moderate | **High** (unblocks clean DEVELOP init) |
| **Overall Score** | **4.2 / 10.0** | **5.0 / 10.0** | **6.2 / 10.0** | **8.5 / 10.0 (Recommended)** |

## Recommendation

**Option D (Verified Baseline / Schema Consolidation after reading Production `schema_migrations`)** is recommended, because fixing `20240101000000_fix_missing_cursos.sql` alone (Options A/B/C) will immediately hit **42 additional unresolved `REFERENCES` defects** (starting with `public.profiles` in `20240101000002_academia_fase2_progreso.sql`).
