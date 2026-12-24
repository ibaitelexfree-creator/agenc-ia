# PHASE 29 — FAILURE AND RECOVERY REGISTER

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22

| ID | File / Stage | Error | Root Cause | Next Action |
|---|---|---|---|---|
| `ERR-29-01` | `20240101000002_academia_fase2_progreso.sql` | `relation "public.modulos" does not exist` | Requires `20240101000001_academia_fase1_niveles.sql` | Authorize and execute `20240101000001` before `20240101000002` |
| `ERR-29-02` | `20240101000030_gamification_xp.sql` | `relation "public.logros_alumno" does not exist` | Blocked by `ERR-29-01` (`logros_alumno` is in `20240101000002`) | Re-run trigger creation after `20240101000002` |
| `ERR-29-03` | `mission08_rls_and_rpc_security.sql` | `column "email" of relation "profiles" does not exist` | `mission08` setup `INSERT` references `profiles.email` not present in `schema.sql` | Align `mission08` setup `INSERT` with `public.profiles` columns |
