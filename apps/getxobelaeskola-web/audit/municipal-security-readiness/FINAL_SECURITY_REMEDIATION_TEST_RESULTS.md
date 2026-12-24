# FINAL SECURITY REMEDIATION — TEST RESULTS

**Fecha:** 2026-12-24  
**Rama:** `develop`

---

## 1. Vitest
- **Comando:** `npx vitest run src/lib/security/urgent-production-remediation.test.ts`
- **Resultado:** **4/4 passed** (exit code `0`).

## 2. PostgreSQL 17 Desechable (`getxo-final-rls-test`)
- **Comando:** `python scripts/security/test_urgent_remediation.py`
- **Resultado:** **EXIT: 0** (todas las firmas exactas del manifiesto validadas; `anon_intentos_sel=f`, `auth_intentos_del=f`, `auth_idx_sel=f`, `anon_exp_count=1`, `user_a_intentos=1`, `staff_exp_count=3`, `staff_intentos_count=2`). Contenedor `getxo-final-rls-test` eliminado tras la prueba.
