# PHASE 19 — DELIVERABLE D: DATABASE SECURITY RUNTIME

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Status: BLOCKED (Runtime)
- RLS-disabled tables (`experiencias`, `indexing_log`, `intentos_evaluacion`), public newsletter policies (`newsletters`, `newsletter_subscriptions`), sensitive table grants, and `SECURITY DEFINER` RPCs (`add_xp`, `evaluar_habilidades`, `merge_respuestas_autosave`, `registrar_actividad_alumno`, `verificar_desbloqueos_dependencias`) could **not** be runtime-tested in PostgreSQL because Docker/PostgreSQL is unavailable.
- Static/unit check `mission13-db-remediation.test.ts` passed (`6/6`).
