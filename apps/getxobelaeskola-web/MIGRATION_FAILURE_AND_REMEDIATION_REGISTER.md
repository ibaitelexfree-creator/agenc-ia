# MIGRATION FAILURE AND REMEDIATION REGISTER

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  

## Failure #1: `20240101000000_fix_missing_cursos.sql`

- **Exact Migration:** `supabase/migrations/20240101000000_fix_missing_cursos.sql` (statement 0)
- **Failure Classification:** Schema Dependency / Migration Ordering Defect (`SQLSTATE 42P01`)
- **Root Cause:** `20240101000000_fix_missing_cursos.sql` defines `public.cursos` with `nivel_formacion_id UUID REFERENCES public.niveles_formacion(id) ON DELETE SET NULL`, but `public.niveles_formacion` is not created until `20240101000001_academia_fase1_niveles.sql`.
- **Security Impact:** Indirect — blocks clean-slate database initialization and prevents local/CI verification of all 120 subsequent migrations, including RLS, `SECURITY DEFINER`, and grant-hardening migrations.
- **Blocks DEVELOP Initialization:** **YES** — an empty DEVELOP database cannot be initialized from `supabase/migrations/` while this ordering defect exists.
- **Proposed Correction:** Reorder or split the foreign key dependency (e.g., rename/re-timestamp `20240101000000_fix_missing_cursos.sql` after `20240101000001_academia_fase1_niveles.sql`, or create `cursos` without the FK and add the FK after `niveles_formacion` exists).
- **Requires Separate Authorization:** **YES** (per mission rules, migration files were not modified during this rehearsal).
