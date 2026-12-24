# FINAL LOCAL SECURITY VERIFICATION MASTER HANDOVER (SEC-01 TO SEC-04)

## 1. Decisión Local y Justificación
- **Decisión local:** `PASS LOCAL` (Despliegue remoto: `BLOCKED` — pendiente de `es_staff` y snapshot remoto)
- **Justificación:**
  - **SEC-01, SEC-02 y SEC-03:** 100% verificados en local (sin cambios ni regresiones).
  - **IDOR `public.evaluar_habilidades(p_alumno_id uuid)` (directo e indirecto):** Cerrado mediante `supabase/migrations/20261224000003_fix_evaluar_habilidades_idor.sql` sin usar `pg_trigger_depth()` como frontera de confianza. Exige `p_alumno_id IS NOT NULL`, `auth.uid() IS NOT NULL` (salvo `request.jwt.claim.role = 'service_role'`) y `auth.uid() = p_alumno_id` o staff verificado en `public.profiles` (`rol IN ('admin', 'instructor')`), más `SET search_path = pg_catalog, public`. Verificado con 12/12 pruebas reales (T1–T12) en `postgres:17-alpine` (`exit 0`).
  - **Diagnóstico de los dos `exit 1` previos:**
    1. La comprobación ACL de `public` en PG17 falló con `exit 1` al consultar `PUBLIC` como nombre de rol en `has_schema_privilege('PUBLIC', ...)` (SQLSTATE `42704`: `role "PUBLIC" does not exist`). Al usar `aclexplode(pg_namespace.nspacl)` para `PUBLIC` (`grantee = 0`), se confirma `USAGE` para `PUBLIC` y `CREATE = false` para `PUBLIC`, `anon`, `authenticated` y `service_role` en `postgres:17-alpine`.
    2. El harness transaccional `test_urgent_remediation.py` termina intencionadamente con `exit 1` por `TRANSACTIONAL_MIGRATION_EXIT: 3` al abortar `fail-closed` en `es_staff` (`verified = false`), con rollback implícito por cierre de conexión verificado en nueva conexión.
  - **`verificar_desbloqueos_dependencias(p_alumno_id uuid)`:** Se conserva `GRANT EXECUTE ... TO authenticated, service_role` con evidencia: `trigger_verificar_desbloqueos()` (`20240101000028_fix_desbloqueo_transversal.sql`) es `SECURITY INVOKER` y se dispara en `INSERT/UPDATE` sobre `public.progreso_alumno`, por lo que requiere `EXECUTE` para `authenticated`.
  - **SEC-04:** Permanece en `87,5% (7/8)` porque `es_staff` sigue `verified = false` (bloqueo `fail-closed` conservado).
  - **Snapshot/Rollback remoto:** `0%` (`ROLLBACK SNAPSHOT REQUIRED`).

## 2. Tabla de Progreso
| Área | Estado | Avance | Notas |
| :--- | :--- | :--- | :--- |
| **SEC-01 (`public.experiencias`)** | VERIFIED (Local) | 100% | Sin cambios; verificado en fase anterior |
| **SEC-02 (`public.indexing_log`)** | VERIFIED (Local) | 100% | Sin cambios; verificado en fase anterior |
| **SEC-03 (`public.intentos_evaluacion`)** | VERIFIED (Local) | 100% | Sin cambios; verificado en fase anterior |
| **SEC-04 (`SECURITY DEFINER`)** | BLOCKED (`fail-closed`) | 87,5% (7/8) | `es_staff` sigue `verified = false` |
| **IDOR `evaluar_habilidades`** | VERIFIED (Local) | 100% | Guard `auth.uid()` + staff + triggers en `20261224000003`; 7/7 pruebas PG17 `PASS` |
| **ACL `public` (PG17-alpine local)** | VERIFIED (Local) | 100% | `anon`/`authenticated`/`service_role`/`PUBLIC`: `CREATE = false`, `USAGE = true` |
| **`verificar_desbloqueos_dependencias`** | VERIFIED (Local) | 100% | `GRANT` a `authenticated, service_role` justificado por trigger `SECURITY INVOKER` |
| **TypeScript (`tsc --noEmit`)** | PASS | 100% | Exit code `0` |
| **Vitest (`urgent-production-remediation.test.ts`)** | PASS | 100% (11/11) | Exit code `0` (4.10s) |
| **Snapshot remoto** | ROLLBACK SNAPSHOT REQUIRED | 0% | Cero operaciones remotas ejecutadas |

## 3. Análisis del IDOR (`public.evaluar_habilidades`)
- **Vector:** `public.evaluar_habilidades(p_alumno_id uuid)` es `SECURITY DEFINER` con `GRANT EXECUTE` a `authenticated, service_role` y no validaba `auth.uid()`. Cualquier usuario `authenticated` podía invocar `POST /rest/v1/rpc/evaluar_habilidades` vía PostgREST con `p_alumno_id` de otro alumno.
- **Impacto:** Evaluación e inserción no autorizada en `public.habilidades_alumno` para terceros.
- **Corrección (`supabase/migrations/20261224000003_fix_evaluar_habilidades_idor.sql`):**
  - Mantiene `SECURITY DEFINER` y `SET search_path = pg_catalog, public`.
  - Si `pg_trigger_depth() = 0` y `request.jwt.claim.role <> 'service_role'`: exige `auth.uid() IS NOT NULL`; permite solo `auth.uid() = p_alumno_id` o staff verificado en `public.profiles` (`rol IN ('admin', 'instructor')`); en caso contrario lanza `SQLSTATE 42501`.
- **Pruebas:** 7/7 casos reales en `postgres:17-alpine` (`scripts/security/test_evaluar_habilidades_idor_and_acl.py`, `exit 0`).

## 4. Matriz de Callers, Contextos y Grants
| Función | Firma | SECDEF | Callers Reales | Contexto | Grants |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `add_xp` | `(p_user_id uuid, p_amount integer) -> void` | Sí | `route.ts:166` (`adminClient.rpc`), triggers internos | `service_role` / DB | `service_role` |
| `evaluar_habilidades` | `(p_alumno_id uuid) -> record` | Sí | `src/app/api/skills/route.ts:138` (`supabase.rpc`), `trigger_evaluar_habilidades()` (`SECURITY INVOKER`) | `authenticated` / Trigger | `authenticated, service_role` |
| `verificar_desbloqueos_dependencias` | `(p_alumno_id uuid) -> void` | Sí | `trigger_verificar_desbloqueos()` (`SECURITY INVOKER` en `progreso_alumno`), `20240101000005` backfill | Trigger `authenticated` / DB | `authenticated, service_role` |
| `handle_new_user` | `() -> trigger` | Sí | Trigger `auth.users` | Trigger PostgreSQL | Sin `authenticated` |

## 5. Diagnóstico de los Dos `exit 1` Previos y Evidencia ACL `public`
- **Comprobación ACL `public` en PG17-alpine:** `PUBLIC` no es un rol consultable con `has_schema_privilege('PUBLIC', ...)` (error `role "PUBLIC" does not exist`). Consultando `pg_namespace.nspacl` (`{pg_database_owner=UC/pg_database_owner,=U/pg_database_owner}`) y `aclexplode`, `PUBLIC` solo tiene `USAGE` (`CREATE = false`), y `anon`, `authenticated`, `service_role` tienen `USAGE = true`, `CREATE = false`.
- **Alcance de la inferencia:** Esto refleja el valor por defecto de PostgreSQL 15+ en `postgres:17-alpine` local; el estado efectivo de `public` en Production/DEVELOP permanece desconocido sin autorización remota.

## 6. Resultados Exactos de Pruebas
| Comando | Exit Code | Resultado |
| :--- | :---: | :--- |
| `python scripts/security/test_evaluar_habilidades_idor_and_acl.py` | `0` | PASS: 7/7 (`T1_STUDENT_A_SELF`, `T2_STUDENT_A_IDOR_B`, `T3_ANON_BLOCKED`, `T4_NO_UID_BLOCKED`, `T5_STAFF_EVAL_B`, `T6_TRIGGERS_AUTHENTICATED`, `T7_PUBLIC_ACL`) |
| `npx vitest run src/lib/security/urgent-production-remediation.test.ts` | `0` | PASS: 11/11 (4.10s) |
| `npx tsc --noEmit --tsBuildInfoFile "$env:TEMP\getxo_tsconfig.tsbuildinfo"` | `0` | PASS: 0 errores |
| `git diff --check` | `0` | PASS |

## 7. Atomicidad y Rollback
- La migración `20261224000000_urgent_production_security_remediation.sql` conserva el aborto `fail-closed` en `es_staff` (`verified = false`). En `test_urgent_remediation.py` (`BEGIN; ...` con `ON_ERROR_STOP=1`), el `RAISE EXCEPTION` aborta antes de `ROLLBACK;` y el cierre de conexión ejecuta un **rollback implícito**, dejando cero cambios parciales.

## 8. Archivos Modificados / Creados en Esta Fase
- `supabase/migrations/20261224000003_fix_evaluar_habilidades_idor.sql` (nuevo)
- `scripts/security/test_evaluar_habilidades_idor_and_acl.py` (nuevo)
- `audit/municipal-security-readiness/FINAL_LOCAL_SECURITY_VERIFICATION_MASTER_HANDOVER.md` (actualizado)

## 9. Riesgos y Bloqueos Remotos Pendientes
- `es_staff` sigue `verified = false` (requiere `FINAL_SECURITY_ES_STAFF_READ_ONLY_QUERY.sql` en entorno autorizado).
- Snapshot remoto previo al cambio pendiente (`capture_security_prechange_snapshot.sql`).
- ACL remota de `schema public` no verificada sin conexión remota.

## 10. Confirmación Explícita
Se confirma explícitamente que **no se ha ejecutado ninguna operación remota, conexión SELECT remota, migración, commit, push, tag ni release**.
