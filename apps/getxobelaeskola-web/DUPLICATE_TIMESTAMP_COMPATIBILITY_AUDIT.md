# DUPLICATE TIMESTAMP COMPATIBILITY AUDIT

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  

## 1. Duplicate Timestamp Groups (8 Groups)

Supabase CLI 3.7.0 parses the leading numeric prefix before `_` as the migration `version` in `supabase_migrations.schema_migrations`:

| Parsed Version | File Count | Files / Scope |
|---|---|---|
| `20240101000003` | 2 | `academia_fase3_evaluacion.sql`, `fix_phase2_rls.sql` |
| `20240101000004` | 2 | `progreso_academico_recalculo.sql`, `update_evaluaciones_schema.sql` |
| `20240101000032` | 2 | `refactor_progress_calculation.sql`, `support_specific_level_badges.sql` |
| `20240101000050` | 2 | `fix_boats_schema.sql`, `premium_stripe_audit.sql` |
| `20240523000000` | 13 | `add_badges_and_update_logic.sql` … `update_bitacora_logbook.sql` |
| `20260219000000` | 2 | `fix_habilidades_slugs.sql`, `fix_recursive_unlock_bug.sql` |
| `20260222000000` | 4 | `atomic_course_registration.sql`, `create_bitacora_rutas.sql`, `create_forum_tables.sql`, `multi_tenancy.sql` |
| `20260222` | 14 | `add_bitacora_photos.sql` … `token_metering.sql` |

## 2. Supabase CLI 3.7.0 Compatibility Assessment

- Duplicate version prefixes cause **primary-key / version-tracking ambiguity** in `supabase_migrations.schema_migrations` and non-deterministic tie-breaking if timestamps collide.
- In `supabase/migrations/`, 41 files share a duplicate version prefix across these 8 groups.
