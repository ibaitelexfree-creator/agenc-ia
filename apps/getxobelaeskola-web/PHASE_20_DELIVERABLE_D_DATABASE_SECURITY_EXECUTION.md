# PHASE 20 — DELIVERABLE D: DATABASE SECURITY EXECUTION

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Status: BLOCKED (Runtime) / PASS (Static)
- **Unit/Static:** `src/lib/security/mission13-db-remediation.test.ts` passed (`6/6`).
- **Live PostgreSQL Execution:** **BLOCKED** — `experiencias`, `indexing_log`, `intentos_evaluacion`, `newsletters`, `newsletter_subscriptions`, sensitive table grants, and `SECURITY DEFINER` RPCs (`add_xp`, `evaluar_habilidades`, `merge_respuestas_autosave`, `registrar_actividad_alumno`, `verificar_desbloqueos_dependencias`) could not be executed against PostgreSQL.
