# URGENT SECURITY REMEDIATION — MASTER HANDOVER

## 1. Decisión final
**`PARTIAL`** — **NO AUTORIZADA para Production ni DEVELOP.**  
Motivos:
1. **`SEC-03` (`public.intentos_evaluacion`):** Se restringió `GRANT UPDATE` a `(respuestas_json, ultima_actividad)` para `authenticated` (protegiendo `puntuacion`, `puntos_obtenidos`, `puntos_totales`, `aprobado`, `estado`, `fecha_completado`, `alumno_id`), pero `src/app/api/evaluation/submit/route.ts` y `start/route.ts` aún ejecutan `UPDATE` sobre `estado`, `fecha_completado`, `tiempo_empleado_seg` y campos de puntuación usando el cliente `authenticated`. Requiere refactor de esas rutas a `service_role` o RPC en misión separada antes de desplegar.
2. **`es_staff`:** Permanece **`PENDING / BLOCKED`** (sin definición `CREATE FUNCTION` ni firma verificable en el repositorio local).
3. **Gates G6 / G8:** **`BLOCKED`** por falta de acceso al API Docker / PostgreSQL desechable autorizado.
4. **Artefacto antiguo:** `supabase/migrations/20261224000000_urgent_production_security_remediation.sql` sigue en el árbol local (su eliminación queda como tarea manual explícita).

## 2. Baseline y estado Git
- **Repositorio:** `C:/Users/User/Desktop/agenc-ia` (subdirectorio `apps/getxobelaeskola-web`)
- **Rama:** `develop`
- **Archivos modificados en esta revisión:**
  - `supabase/migrations/20261224000001_urgent_rls_tables_remediation.sql`
  - `supabase/migrations/20261224000002_urgent_security_definer_hardening.sql`
  - `src/lib/security/urgent-production-remediation.test.ts`
  - `URGENT_SECURITY_REMEDIATION_MASTER_HANDOVER.md`

## 3. SHA-256 iniciales y finales
- **Iniciales (inicio de esta revisión):**
  - `20261224000001_urgent_rls_tables_remediation.sql`: `EB6F32913B27AF79F6AAF96D188D30A49B1A4730053776214D53AEB0DDC678F1`
  - `20261224000002_urgent_security_definer_hardening.sql`: `4503B74441C04BED8123C2064964AF0C9D350F15D8B0F47DB3895C19EC894BE1`
  - `urgent-production-remediation.test.ts`: `52C8E6FEACCF0CCFE9FCFC59D36689F8293C5404D1234E5E7C3F26232A6E0D52`
  - `URGENT_SECURITY_REMEDIATION_MASTER_HANDOVER.md`: `0E3DE412D492087B6D5367E06307B9B4D431BCF20EEEC57683930A82BA081E5C`
- **Finales:**
  - `20261224000001_urgent_rls_tables_remediation.sql`: `D682619A246429310222F3DF7A4039D7F3870FBF3DDCA52F9182EB914504F9A0`
  - `20261224000002_urgent_security_definer_hardening.sql`: `2BF974938D41D75AD76E4081E6B9E68B2A600E5256242395886261AE121B71B0`
  - `urgent-production-remediation.test.ts`: `375A02251AFAC357D1A2F96C8E5DB61D42E90DA72BFB4C38E079E86770CEFDFF`

## 4. Cambios exactos en Fase A y Fase B
- **Fase A (`20261224000001`):** Sustituido `GRANT SELECT, INSERT, UPDATE ON public.intentos_evaluacion TO authenticated;` por `GRANT SELECT, INSERT ON public.intentos_evaluacion TO authenticated;` + `GRANT UPDATE (respuestas_json, ultima_actividad) ON public.intentos_evaluacion TO authenticated;`.
- **Fase B (`20261224000002`):** Sustituido el `GRANT EXECUTE ... TO authenticated, service_role` genérico por grants mínimos por función basados en callers verificados (`add_xp` solo `service_role`; `completar_desafio_diario`, `evaluar_habilidades`, `merge_respuestas_autosave`, `registrar_actividad_alumno` solo `authenticated`; `handle_new_user` y `verificar_desbloqueos_dependencias` sin `GRANT EXECUTE`).

## 5. Matriz de columnas de `public.intentos_evaluacion` (`SEC-03`)
| Columna | Existe | Uso real encontrado | Actor que necesita escribir | Permiso mínimo propuesto | Evidencia |
|---|---|---|---|---|---|
| `alumno_id` | Sí | `INSERT` al iniciar intento | `authenticated` (solo `INSERT`) | `INSERT` (protegido por `WITH CHECK (auth.uid() = alumno_id)` en `INSERT` y `UPDATE`) | `20240101000003_academia_fase3_evaluacion.sql`, `start/route.ts` |
| `respuestas_json` | Sí | `autosave` fallback y `submit` | `authenticated` | `UPDATE (respuestas_json)` | `autosave/route.ts:66`, `submit/route.ts:47` |
| `ultima_actividad` | Sí | `autosave` fallback y `start` | `authenticated` | `UPDATE (ultima_actividad)` | `20240101000011`, `autosave/route.ts:68`, `start/route.ts:139` |
| `estado`, `fecha_completado`, `tiempo_empleado_seg` | Sí | `submit/route.ts:48-50`, `start/route.ts:122` | Backend (`service_role` / RPC; hoy usa `authenticated`) | **Excluido** de `authenticated` `UPDATE` (bloqueo documentado) | `submit/route.ts:46-52` |
| `puntuacion`, `puntos_obtenidos`, `puntos_totales`, `aprobado` | Sí | `submit/route.ts:71-76` | Backend (`service_role` / RPC; hoy usa `authenticated`) | **Excluido** de `authenticated` `UPDATE` (bloqueo documentado) | `submit/route.ts:69-77` |

## 6. Matriz de operaciones/callers de `public.indexing_log` (`SEC-02`)
| Operación | Caller identificado | Rol efectivo | Evidencia | Grant requerido | Estado |
|---|---|---|---|---|---|
| `SELECT` / `INSERT` / `UPDATE` / `DELETE` | Ninguno en `src/` ni `supabase/functions/` | N/A | `Select-String` / `git grep` sin coincidencias fuera de migración/rollback | Ninguno por rutina (`REVOKE ALL` a `PUBLIC, anon, authenticated`) | `PARTIAL / BLOCKED` (sin acceso a UI n8n ni catálogo remoto) |

> **Aclaración obligatoria:** `BYPASSRLS` en `service_role` **no** equivale a privilegios ACL de tabla; no se ha demostrado el ACL efectivo remoto y la tabla no se ha probado en PostgreSQL por bloqueo de G6/G8.

## 7. Matriz de callers y ACL mínimo de las siete funciones (`SEC-04`)
| Función | Caller real | Contexto de ejecución | `authenticated` necesita `EXECUTE` | `service_role` necesita `EXECUTE` | ACL mínimo propuesto |
|---|---|---|---|---|---|
| `add_xp` | `src/app/api/peer-review/route.ts:166` | `adminClient.rpc(...)` | No | Sí | `service_role` |
| `completar_desafio_diario` | `src/app/api/daily-challenge/route.ts:79` | `supabase.rpc(...)` | Sí | No | `authenticated` |
| `evaluar_habilidades` | `src/app/api/skills/route.ts:138` | `supabase.rpc(...)` | Sí | No | `authenticated` |
| `handle_new_user` | Trigger `on_auth_user_created` (`auth.users`) | Trigger `AFTER INSERT` | No | No | Sin `GRANT EXECUTE` (solo `REVOKE`) |
| `merge_respuestas_autosave` | `src/app/api/evaluation/autosave/route.ts:42` | `supabase.rpc(...)` | Sí | No | `authenticated` |
| `registrar_actividad_alumno` | `src/components/academy/ActivityTracker.tsx:19` | `supabase.rpc(...)` | Sí | No | `authenticated` |
| `verificar_desbloqueos_dependencias` | Ninguno en `src/` ni `supabase/functions/` | Sin callers locales | No demostrado | No demostrado | Sin `GRANT EXECUTE` |

## 8. Revisión de `public.experiencias` (`SEC-01`)
- `src/app/[locale]/experiences/page.tsx` y `src/lib/data/experiences.ts` realizan únicamente `SELECT` (`anon`/`authenticated`).
- `GRANT SELECT` a `anon, authenticated` y `GRANT INSERT, UPDATE, DELETE` a `authenticated` con política `experiencias_staff_all` (`admin`/`instructor`) es coherente con el diseño de catálogo público + gestión por staff.
- Políticas históricas eliminadas: `"experiencias_public_read"`, `"experiencias_admin_all"`, `"Tenant Read experiencias"`. No se puede afirmar que no existan otras políticas en remoto sin validación PostgreSQL autorizada.

## 9. Evidencia local, inferencias y estado remoto desconocido
- **Evidencia local:** Esquema de `intentos_evaluacion`, callers en `src/app/api/evaluation/`, `peer-review`, `daily-challenge`, `skills`, `ActivityTracker`, ausencia de callers de `indexing_log` y `verificar_desbloqueos_dependencias`, tests Vitest y hashes SHA-256.
- **Inferencia:** Que `service_role` no requiere `GRANT` explícito adicional en `indexing_log` si no hay callers locales.
- **Estado remoto desconocido:** Catálogo real de `pg_proc`, `pg_policies`, `information_schema.role_table_grants` y estado de aplicación en Production/DEVELOP.

## 10. Resultados exactos de tests
- `npx vitest run src/lib/security/urgent-production-remediation.test.ts`: exit `0`, `1 passed (1)` — `11 passed (11)` (aserciones estáticas; **no** son pruebas PostgreSQL).
- `git diff --check`: exit `0`.

## 11. Gates G6/G8 y `es_staff`
- **G6/G8:** `BLOCKED` (sin acceso a Docker / PostgreSQL desechable autorizado; prohibido usar `getxo-sec-test` y `agenc-ia-pg-test`).
- **`es_staff`:** `PENDING / BLOCKED` (sin firma ni cuerpo verificables localmente; sin DDL ni `RAISE EXCEPTION`).

## 12. Declaración inequívoca
**No hubo cambios remotos, `git push`, despliegue ni cambios de infraestructura.**
