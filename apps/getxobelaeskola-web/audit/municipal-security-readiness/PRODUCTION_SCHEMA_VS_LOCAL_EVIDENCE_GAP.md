# PRODUCTION SCHEMA VS LOCAL EVIDENCE GAP

**Target Project:** `xbledhifomblirxurtyv`  
**Date:** 2026-12-24  

## Key Comparisons

1. **Missing Early Tables:** `public.profiles` and `public.reservas_alquiler` both exist in Production (`Q1`), confirming they were created prior to or outside the broken local migration sequence.
2. **Security Posture Gap:** Production currently has `3` `public` tables with RLS disabled (`experiencias`, `indexing_log`, `intentos_evaluacion`) and `8` `SECURITY DEFINER` functions without `search_path` settings, because the `61` unapplied local hardening migrations (`20240523*`–`20260404*`) have not been applied to Production.
3. **Remaining Unknowns:** `Q9` (`role_table_grants`) returned `0` rows; function bodies were intentionally not inspected.
