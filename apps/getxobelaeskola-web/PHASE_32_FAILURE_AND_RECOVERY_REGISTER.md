# PHASE 32 — FAILURE AND RECOVERY REGISTER

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22

| ID | Stage | Error | Root Cause | Next Action |
|---|---|---|---|---|
| `ERR-32-01` | Mission 08 Test 2.2 (`authenticated`) | `permission denied for table profiles` | `authenticated` lacks `GRANT SELECT, UPDATE` on `public.profiles` (and other user-facing tables) in local baseline | Authorize `GRANT` baseline for `authenticated` on user-facing tables (`profiles`, `legal_consents`, `inscripciones`, `progreso_alumno`, `logros_alumno`, `certificados`, `cursos`) |
