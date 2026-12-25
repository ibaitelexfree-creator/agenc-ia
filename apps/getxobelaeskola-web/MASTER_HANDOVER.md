# MASTER HANDOVER — Getxo Bela Eskola (`develop` Environment & Isolation)

## 1. Current Status Summary
- **Overall Project Completion:** ~90%
- **DEVELOP Environment Completion:** **60%**
  - **Completed:** Supabase DEVELOP project `wdxdxwwnvaekpttvchpy` (`https://wdxdxwwnvaekpttvchpy.supabase.co`) is created; 121 migrations audited; 8 duplicate timestamp groups (41 files) documented; timestamp remediation plan prepared; 5-file seed allowlist verified; `../.env.develop` template & validation ready.
  - **Blocked:** Production migration content for the 4 applied duplicate groups (`20240101000003`, `20240101000004`, `20240101000032`, `20240101000050`) and 3 prod-only migrations (`20260315153235`, `20260315170000`, `20260315170001`) is **UNKNOWN** locally; DEVELOP schema freshness (`wdxdxwwnvaekpttvchpy`) is **UNVERIFIED** from sandbox.
- **Infrastructure / Security Completion:** **85%** (production isolation guards active; external integrations disabled in DEVELOP template).
- **Remaining Hours:** **~1.5 hours** (verify prod history & DEVELOP freshness, apply approved timestamp remediation, run `supabase db push --dry-run` & `db push` on `wdxdxwwnvaekpttvchpy`, load 5-file seed allowlist, provision `../.env.develop` on VPS, and deploy).

## 2. Exact Next Action
1. From an authorized host terminal, verify `wdxdxwwnvaekpttvchpy` is fresh (`public` schema empty) and check production `schema_migrations` (read-only) to confirm which colliding versions are already recorded.
2. Authorize and apply Strategy B timestamp remediation for unapplied colliding files.
3. Run `supabase link --project-ref wdxdxwwnvaekpttvchpy` and `supabase db push --dry-run`.

References:
- [DEVELOP_MIGRATION_TIMESTAMP_REMEDIATION_PLAN.md](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/DEVELOP_MIGRATION_TIMESTAMP_REMEDIATION_PLAN.md)
- [DEVELOP_MIGRATION_COLLISION_FORENSIC_AUDIT.md](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/DEVELOP_MIGRATION_COLLISION_FORENSIC_AUDIT.md)
- [DEVELOP_SUPABASE_PROVISIONING_REPORT.md](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/DEVELOP_SUPABASE_PROVISIONING_REPORT.md)

---

## SEC-03: Consistencia Transaccional y Concurrencia Real (`intentos_evaluacion`)

### 1. Decisión Global
- **PARTIAL**: La lógica transaccional server-only (`submit_intento_evaluacion`), el retorno booleano atómico de `merge_respuestas_autosave`, y el hardening de `submit`, `start` y `autosave` están implementados y verificados con tests unitarios mockeados (8/8 passed), ESLint (0 errors) y `git diff --check` (0). Sin embargo, **los tests de integración/locking reales contra PostgreSQL desechable autorizado siguen `BLOCKED`** (no se dispone de instancia PostgreSQL desechable autorizada en este entorno; los contenedores `getxo-sec-test` y `agenc-ia-pg-test` están protegidos).

### 2. Resumen del defecto original y solución implementada
- **Defecto original**: `submit` realizaba un `UPDATE` previo de `respuestas_json`, luego llamaba a `calcular_puntuacion_intento`, y finalmente ejecutaba un `UPDATE` condicional. Dos peticiones concurrentes podían intercalarse y calcular la nota de A sobre respuestas de B. Además, `start` no comprobaba el resultado de la actualización de expiración ni filtraba por `estado = 'en_progreso'` al actualizar `ultima_actividad`, y `autosave` usaba una RPC `VOID` con fallback inseguro ante cualquier error.
- **Solución implementada**:
  - Nueva migración local [20261224000003_sec03_evaluation_transactional_consistency.sql](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/supabase/migrations/20261224000003_sec03_evaluation_transactional_consistency.sql):
    - `public.submit_intento_evaluacion(UUID, UUID, JSONB, INT)` (`SECURITY DEFINER`, `SET search_path = pg_catalog, public, pg_temp`, `service_role` only): bloquea la fila con `SELECT ... FOR UPDATE`, verifica ownership (`alumno_id`), estado `en_progreso`, valida claves contra `preguntas_json`, calcula puntuación y persiste `respuestas_json`, `estado = 'completado'`, `fecha_completado`, `tiempo_empleado_seg`, `puntos_obtenidos`, `puntos_totales`, `puntuacion` y `aprobado` en una única transacción.
    - `public.merge_respuestas_autosave(UUID, UUID, JSONB, TIMESTAMPTZ)` actualizado para devolver `BOOLEAN` (`FOUND`) y validar `auth.uid()`.
  - `submit/route.ts`: validación estricta de `tiempo_empleado_seg` (entero `0..86400`, sin `NaN`/`Infinity`/strings), invocación única a `submit_intento_evaluacion`, separación de efectos secundarios post-commit en `try/catch`.
  - `start/route.ts`: comprobación de resultado y re-lectura de estado tras expiración; filtro `id`, `alumno_id`, `estado = 'en_progreso'` y verificación de fila afectada al actualizar `ultima_actividad`.
  - `autosave/route.ts`: verificación de `merged === false`; fallback restringido únicamente a error de RPC inexistente (`42883` / `PGRST202`).

### 3. Diagrama del flujo transaccional final (`submit`)
```text
POST /api/evaluation/submit
  ├─ Auth (supabase.auth.getUser) -> 401 si no autenticado
  ├─ Validación payload (intento_id, respuestas object, tiempo_empleado_seg entero 0..86400) -> 400
  └─ supabaseAdmin.rpc('submit_intento_evaluacion') [Transacción única]
       ├─ SELECT ... FROM intentos_evaluacion WHERE id = p_intento_id FOR UPDATE
       ├─ NOT FOUND -> 404 | alumno_id <> user.id -> 403 | estado <> 'en_progreso' -> 409
       ├─ Validar claves de p_respuestas ⊆ preguntas_json -> 400
       ├─ Calcular puntuación canónica sobre v_respuestas_finales
       └─ UPDATE intentos_evaluacion SET estado='completado', puntuacion=..., respuestas_json=... -> 200
            └─ Post-commit (try/catch aislado): progreso, racha, logros, SRS
```

### 4. Tabla de avance porcentual
| Área | Avance | Estado |
| :--- | :--- | :--- |
| SEC-01 | — | Intacto (fuera de alcance SEC-03) |
| SEC-02 | — | Intacto (fuera de alcance SEC-03) |
| SEC-03 (Implementación local: código + migración + unit tests mockeados; sin certificación PG) | 90% | PARTIAL (no certificado en PostgreSQL) |
| SEC-04 | — | Fuera de alcance SEC-03 |
| `es_staff` | 0% | PENDING/BLOCKED (sin definición verificable) |
| G6 / G8 (PostgreSQL real) | 0% | BLOCKED — harness corregido / no ejecutado |
| Validación global | — | PARTIAL (histórico no verificado; pendiente G6/G8) |

### 5. Archivos modificados y nuevas migraciones locales
- [20261224000003_sec03_evaluation_transactional_consistency.sql](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/supabase/migrations/20261224000003_sec03_evaluation_transactional_consistency.sql) (nueva)
- [submit/route.ts](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/src/app/api/evaluation/submit/route.ts)
- [start/route.ts](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/src/app/api/evaluation/start/route.ts)
- [autosave/route.ts](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/src/app/api/evaluation/autosave/route.ts)
- [evaluation-routes.test.ts](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/src/app/api/evaluation/evaluation-routes.test.ts)
- [MASTER_HANDOVER.md](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/MASTER_HANDOVER.md)

### 6. Firma exacta de RPC nuevas/modificadas y grants
- `public.submit_intento_evaluacion(p_intento_id UUID, p_alumno_id UUID, p_respuestas JSONB, p_tiempo_empleado_seg INT DEFAULT 0) RETURNS TABLE(status TEXT, puntos_obtenidos INT, puntos_totales INT, puntuacion DECIMAL(5,2), aprobado BOOLEAN, respuestas_finales JSONB)`
  - `SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp`
  - `REVOKE ALL ... FROM PUBLIC, anon, authenticated; GRANT EXECUTE ... TO service_role;`
- `public.merge_respuestas_autosave(p_intento_id UUID, p_alumno_id UUID, p_respuestas JSONB, p_timestamp TIMESTAMPTZ DEFAULT NOW()) RETURNS BOOLEAN`
  - `SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp`
  - `REVOKE ALL ... FROM PUBLIC, anon, service_role; GRANT EXECUTE ... TO authenticated;`

### 7. Tests ejecutados, comandos, exit codes y resultados
- `npx vitest run src/app/api/evaluation/evaluation-routes.test.ts` -> **Exit 0** (1 file, **8 passed / 8 total**, mocked unit tests).
- `npx eslint src/app/api/evaluation/submit/route.ts src/app/api/evaluation/start/route.ts src/app/api/evaluation/autosave/route.ts src/app/api/evaluation/evaluation-routes.test.ts` -> **Exit 0** (0 errors, 7 pre-existing warnings).
- `git diff --check` -> **Exit 0**.

### 8. Tests pendientes y motivo
- Tests de integración y concurrencia real (`SELECT ... FOR UPDATE`, rollback ante fallo de cálculo/escritura, no-lost-update en `autosave`, `G6/G8`) contra PostgreSQL desechable autorizado: **BLOCKED** por ausencia de instancia PostgreSQL desechable autorizada.

### 9. Evidencia de rollback ante errores
- En `submit_intento_evaluacion`, toda la validación, cálculo y `UPDATE` ocurren en una única función PL/pgSQL transaccional; cualquier excepción SQL revierte la transacción completa y `estado` nunca queda en `completado` sin puntuación.

### 10. Riesgos de efectos secundarios e idempotencia
- Los efectos secundarios post-commit (`recalcular_progreso_alumno`, `incrementar_racha_quizzes`/`resetear_racha_quizzes`, `srs_user_questions`) están aislados en `try/catch` para no invalidar el submit confirmado, pero `incrementar_racha_quizzes` no es idempotente si se reejecutara fuera del flujo normal (mitigado porque solo se ejecuta cuando `submit_intento_evaluacion` devuelve `OK`, lo cual ocurre una única vez por intento).

### 11. Confirmación de migraciones remotas
- **Confirmado**: Ninguna migración se ha aplicado remotamente (`supabase db push`, `migration up`, etc. no ejecutados).

### 12. Confirmación de límites de seguridad
- **Confirmado**: No se han tocado Production, DEVELOP, GitHub, VPS, Docker, firewall, DNS, SSH ni secretos. No se han utilizado los contenedores protegidos `getxo-sec-test` ni `agenc-ia-pg-test`.

### 13. Bloqueos y siguiente acción concreta
- **Bloqueo**: Sin instancia PostgreSQL desechable autorizada para G6/G8.
- **Siguiente acción concreta**: Provisionar una instancia PostgreSQL 15 desechable y aislada (fuera de `getxo-sec-test` y `agenc-ia-pg-test`) y ejecutar las pruebas de concurrencia real sobre `submit_intento_evaluacion` y `merge_respuestas_autosave`.

### 14. SHA-256 de archivos modificados
*(Calculados tras guardar; ver sección de informe final)*

### 15. Estimación de horas restantes
- **NO ESTIMABLE CON LA EVIDENCIA DISPONIBLE** (depende de la disponibilidad del entorno PostgreSQL desechable autorizado y resolución de `es_staff` / `n8n`).

### Actualización SEC-03 (Equivalencia de puntuación, identidad fail-closed y TypeScript)
- **Equivalencia de puntuación**: `submit_intento_evaluacion` reproduce exactamente el algoritmo canónico de `public.calcular_puntuacion_intento` (`v_respuestas_finales->>v_pregunta_id::TEXT = v_pregunta.respuesta_correcta`, `ROUND((v_puntos_obtenidos::DECIMAL / v_puntos_totales::DECIMAL) * 100, 2)`, umbral `>= v_nota_aprobado`) y aborta con `INVALID_PREGUNTAS` si alguna pregunta asignada no existe en `public.preguntas`.
- **[SUPERSEDED / HISTORICAL] Identidad fail-closed en `merge_respuestas_autosave` (versión previa)**: exigía `service_role` (`current_user = 'service_role'` o `request.jwt.claim.role = 'service_role'`) o bien `auth.uid() IS NOT NULL AND auth.uid() = p_alumno_id`. Esta política fue reemplazada por la política vigente (ver sección siguiente: `authenticated` only + `auth.uid()`).
- **TypeScript**: `npx tsc --noEmit --incremental false` → **Exit 0** (0 errores).
- **Validación**: `evaluation-routes.test.ts` → **Exit 0** (8/8 passed); `eslint` → **Exit 0** (0 errors, 7 warnings preexistentes); `git diff --check` → **Exit 0**.
- **Estado**: **PARTIAL** (tests PostgreSQL reales / `G6` / `G8` siguen `BLOCKED` por ausencia de instancia PostgreSQL desechable autorizada).

### Auditoría Estática Final y Plan Reproducible G6/G8 (PostgreSQL 15 Desechable)
- **Identidad `merge_respuestas_autosave` (actualizado)**: restringida exclusivamente a `authenticated` (`REVOKE ALL ... FROM PUBLIC, anon, service_role; GRANT EXECUTE ... TO authenticated;`) con comprobación fail-closed `auth.uid() IS NULL OR auth.uid() <> p_alumno_id` (sin depender de `current_user` ni `request.jwt.claim.role`).
- **Fallback `autosave/route.ts`**: eliminado el fallback inseguro; cualquier error RPC devuelve HTTP 500 de forma controlada.
- **Plan G6/G8 (sin provisionar infraestructura)**:
  1. **Versión y aislamiento**: PostgreSQL 15 desechable, puerto efímero aislado (no `54322`/`getxo-sec-test` ni `54329`/`agenc-ia-pg-test`), sin red compartida con Production/DEVELOP.
  2. **Esquema mínimo**: cargar roles (`anon`, `authenticated`, `service_role`), `auth.uid()` stub, `public.evaluaciones`, `public.preguntas`, `public.intentos_evaluacion`, `public.calcular_puntuacion_intento` y la migración `20261224000003_sec03_evaluation_transactional_consistency.sql`.
  3. **Fixtures**: 2 alumnos (`alumno_a`, `alumno_b`), 1 evaluación (`nota_aprobado = 70`), 3 preguntas con distinta puntuación.
  4. **Pruebas obligatorias**:
     - Dos `submit_intento_evaluacion` concurrentes sobre el mismo intento: exactamente uno `OK` y uno `NOT_IN_PROGRESS`; la nota almacenada coincide exactamente con las respuestas del ganador.
     - Dos `merge_respuestas_autosave` concurrentes con claves distintas: ambas claves preservadas sin lost update.
     - Rollback ante pregunta inexistente (`INVALID_PREGUNTAS`): `estado` permanece `en_progreso` y sin puntuación.
     - Identidad: `anon` denegado en ambas RPC; `authenticated` denegado en `submit_intento_evaluacion`; `auth.uid() IS NULL` o `alumno_b` denegado en `merge_respuestas_autosave`.
  5. **Criterios PASS/FAIL**: PASS solo si todas las aserciones SQL y de concurrencia pasan y la instancia desechable se destruye limpiamente tras la prueba.

### Harness G6/G8 Corregido (No Ejecutado — Sin Provisioning)
- **Estado G6/G8**: `0% BLOCKED — harness corregido, no ejecutado`.
- **Archivos del harness**:
  - [README.md](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/scripts/sec03-pg-test/README.md)
  - [01_bootstrap.sql](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/scripts/sec03-pg-test/01_bootstrap.sql)
  - [02_schema_and_canonical.sql](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/scripts/sec03-pg-test/02_schema_and_canonical.sql)
  - [03_fixtures_and_assertions.sql](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/scripts/sec03-pg-test/03_fixtures_and_assertions.sql)
  - [run_g6_g8.mjs](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/scripts/sec03-pg-test/run_g6_g8.mjs)
- **Matriz de cobertura del harness**:
  - Concurrencia real `submit_intento_evaluacion` (2 sesiones + barrera + timeout + verificación ganador): **Preparado | Validado estáticamente (`node --check`) | No ejecutado**.
  - Concurrencia real `merge_respuestas_autosave` (2 sesiones + barrera + claves distintas): **Preparado | Validado estáticamente (`node --check`) | No ejecutado**.
  - Roles en runtime (`SET LOCAL ROLE anon`, `authenticated`, `service_role`): **Preparado | Validado estáticamente (`node --check`) | No ejecutado**.
  - Identidad `auth.uid()` en runtime (NULL, ajeno, propietario): **Preparado | Validado estáticamente (`node --check`) | No ejecutado**.
  - Propietario no-privilegiado (`sec03_rpc_owner`: `NOLOGIN NOSUPERUSER NOBYPASSRLS`) y ACLs: **Preparado | Validado estáticamente | No ejecutado**.
  - Contratos de error (`NOT_FOUND`, `FORBIDDEN`, `INVALID_PREGUNTAS`, `INVALID_RESPUESTAS`): **Preparado | Validado estáticamente | No ejecutado**.
- **Limitaciones frente a Supabase real**:
  - `auth.uid()` es un stub controlado por sesión (`current_setting('test.auth_uid', true)`), no un JWT firmado por GoTrue/PostgREST.
  - No simula políticas RLS completas ni PostgREST; prueba roles PostgreSQL, `SECURITY DEFINER`, `search_path`, ACLs y concurrencia transaccional.
- **Confirmación**: No se ha creado, iniciado ni conectado ninguna instancia PostgreSQL ni infraestructura.

### Hardening Estático Final (Validación UUID/JSONB, Puntos y Pruebas Negativas)
- **Validación segura de `preguntas_json`** (en `submit_intento_evaluacion` y `merge_respuestas_autosave`): validación elemento por elemento con `jsonb_typeof(elem) = 'string'`, regex UUID estricta (`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`) y rechazo de duplicados antes de cualquier cast `::UUID`.
- **Comparación inequívoca de claves**: `v_key IS NULL OR NOT COALESCE(lower(v_key) = ANY(v_valid_ids), FALSE)` para evitar bypass por `NULL` en SQL.
- **Reglas de puntos y evaluación** (en `submit_intento_evaluacion`, respaldadas por `20240101000003_academia_fase3_evaluacion.sql`): exige `puntos IS NOT NULL AND puntos > 0` y `v_puntos_totales > 0` (`INVALID_PREGUNTAS`), y `nota_aprobado IS NOT NULL AND nota_aprobado >= 0 AND nota_aprobado <= 100` (`INVALID_EVALUACION`).
- **Pruebas negativas y positivas ampliadas** en [03_fixtures_and_assertions.sql](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/scripts/sec03-pg-test/03_fixtures_and_assertions.sql):
  - **Estrategia reutilizable de snapshots**: funciones temporales `pg_temp.assert_submit_unchanged` (10 campos: `estado`, `preguntas_json`, `respuestas_json`, `puntuacion`, `puntos_obtenidos`, `puntos_totales`, `aprobado`, `fecha_completado`, `tiempo_empleado_seg`, `ultima_actividad`) y `pg_temp.assert_autosave_unchanged` (5 campos: `respuestas_json`, `ultima_actividad`, `estado`, `alumno_id`, `preguntas_json`) usando `IS DISTINCT FROM` para evitar falsos negativos por `NULL`.
  - **Independencia por llamada en `submit`**: cada caso negativo (`4a` `NOT_FOUND`, `4b` pregunta inexistente, `4c` 10 tipos JSONB inválidos, `4d-1` clave extra, `4d-2` `p_respuestas` no-objeto, `4d-3` alumno ajeno, `4e` `puntos` NULL/0/negativo, `4f` `nota_aprobado` NULL) toma su propio snapshot de 10 campos antes de la llamada y lo valida inmediatamente después. (`evaluacion_id` inexistente está prevenido por la FK de `intentos_evaluacion.evaluacion_id -> evaluaciones(id)`).
  - **Independencia por llamada y cobertura JSONB en `autosave`**: cubre los 10 tipos JSONB inválidos (`[]`, `{}`, `["not-a-uuid"]`, `[null]`, `[123]`, `[{}]`, `[[]]`, `[true]`, `[""]`, duplicado) y cada caso negativo (`p_respuestas` no-objeto, clave extra, `auth.uid()` NULL, `auth.uid()` ajeno, intento inexistente con verificación de fila de control, e intento completado con snapshot propio de 5 campos), restaurando `test.auth_uid` explícitamente entre casos.
  - **Prueba positiva secuencial de merge**: `preguntas_json = [Q1, Q2, Q3]`, `respuestas_json` inicial `{Q3: 'c'}`, dos llamadas secuenciales (`Q1: 'a'`, `Q2: 'b'`) retornando `TRUE`, verificando `estado = 'en_progreso'`, `ultima_actividad >= v_t0` y `respuestas_json = {Q1: 'a', Q2: 'b', Q3: 'c'}` sin claves inesperadas. (La concurrencia real corresponde a G8 en `run_g6_g8.mjs`).
- **Auditoría estática de `run_g6_g8.mjs`**: usa exclusivamente `SEC03_TEST_PG_URL`, exige `localhost`/`127.0.0.1`, puerto `54399`, base `sec03_test`, rechaza hosts remotos/Supabase/puertos protegidos (`54322`, `54329`), no tiene fallback ni crea contenedores, aplica SQL en orden determinista, usa conexiones separadas para concurrencia, observa `wait_event_type = 'Lock'` en `pg_stat_activity`, aplica timeouts (`5000ms`) y limpia solo sus IDs propios.
- **Validaciones locales**: `node --check scripts/sec03-pg-test/run_g6_g8.mjs` → **Exit 0**; `git diff --check -- MASTER_HANDOVER.md` → **Exit 0** (`git diff --check` global → Exit 2 por conflicto preexistente en `src/components/rental/RentalCard.tsx`, fuera de alcance).
- **Estado G6/G8**: `0% BLOCKED — NOT EXECUTED` (pendiente de instancia PostgreSQL 15 desechable autorizada).
- **Confirmación**: Sin acceso ni cambios externos; PostgreSQL, Docker, Production y DEVELOP intactos.

### Ejecución Controlada SEC-03 G6/G8 en PostgreSQL 15 Desechable (2026-12-24)
- **Autorización**: Ejecución autorizada expresamente por el usuario exclusivamente en `127.0.0.1:54399`, base `sec03_test`, con instancia temporal desechable.
- **Provisión y Aislamiento**: Contenedor Docker temporal `postgres:15-alpine` (`--rm`, `--name sec03-pg15-temp`, sin volúmenes persistentes ni redes compartidas, puerto ligado exclusivamente a `127.0.0.1:54399:5432`).
  - Versión verificada: `PostgreSQL 15.20 on x86_64-pc-linux-musl, compiled by gcc (Alpine 15.2.0) 15.2.0, 64-bit`.
  - Base verificada: `sec03_test`.
  - Identificador temporal (segundo run exitoso): `02a8abc88132c18dbda66ffd2cb87a01628e371bffdbc9b7c0e78a9175e4b381` (primer run con fallo de fixture: `a91952e2b1536167e1a25bfddcbde559b67b16257b616eb328d8f1e5201016da`).
- **Fallo encontrado y corrección exclusiva del harness**:
  - En el primer run, `run_g6_g8.mjs:136` falló con `23503` (`intentos_evaluacion_alumno_id_fkey`) porque `03_fixtures_and_assertions.sql` limpia `profiles`, `evaluaciones` y `preguntas` al finalizar.
  - Se corrigió únicamente `scripts/sec03-pg-test/run_g6_g8.mjs` para reinsertar `profiles`, `evaluaciones` y `preguntas` (`ON CONFLICT (id) DO NOTHING`) antes de las pruebas runtime y limpiarlos en `finally`. No se modificó la migración ni el código de aplicación.
- **Resultados**:
  - `node --check scripts/sec03-pg-test/run_g6_g8.mjs` → **Exit 0**.
  - `node scripts/sec03-pg-test/run_g6_g8.mjs` → **Exit 0** (`G6/G8 PASS: Todas las aserciones SQL, roles, identidad y concurrencia pasaron.`).
  - **G6 POSTGRESQL 15 RUNTIME**: **PASS** (roles `anon`/`authenticated`/`service_role`, `sec03_rpc_owner`, `SECURITY DEFINER`, `search_path`, ACLs, `auth.uid()`, snapshots 10/5 campos, rollback, merge secuencial Q1/Q2/Q3).
  - **G8 POSTGRESQL CONCURRENCY RUNTIME**: **PASS** (conexiones `pg.Client` independientes, observación real de `wait_event_type = 'Lock'` en `pg_stat_activity` para `autosave` y `submit`, `OK` + `NOT_IN_PROGRESS` en `submit`, ambas claves preservadas en `autosave`).
  - **SEC-03 CERTIFICATION**: **SEC-03 LOCAL POSTGRESQL INTEGRATION PASS** (no equivale a certificación en Supabase Production/DEVELOP; `auth.uid()` es un stub de sesión y no reproduce JWT GoTrue/PostgREST ni políticas RLS completas).
- **Limpieza**: Contenedor temporal destruido (`CLEANUP_DONE=true`, `docker ps -a --filter name=sec03-pg15-temp` vacío, credenciales eliminadas del entorno).
- **Preservación**: Working tree preexistente preservado byte por byte; conflicto `UU` en `src/components/rental/RentalCard.tsx` intacto.

### Plan de Rendimiento — Estado Real Reevaluado (2026-12-24)
- **Rama / HEAD**: `develop` / `d634aa6380ca174c8778c453af93a01e20132cd6`.
- **Conflicto preexistente**: `UU src/components/rental/RentalCard.tsx` intacto (bloquea ediciones en `RentalCard.tsx` y puede afectar compilación/build).
- **Evidencia ejecutada**:
  - `npx vitest run src/lib/homepage-perf-regressions.test.ts` → **Exit 0** (4/4 passed; valida presencia/regresiones de `LazySeaVideo.tsx`).
- **Bloqueos / No medido**:
  - **Lighthouse / Baseline**: `BLOCKED / NOT MEASURED` (`lighthouse` CLI no instalado; `npm run build` se colgó >27 min en `instrumentationHook` y fue cancelado; `npx tsc --noEmit --incremental false` >30s cancelado; DEVELOP no accesible desde sandbox).
  - **Profiling API**: `BLOCKED / NOT MEASURED` (sin entorno runtime/DB autorizado para profiling real).
  - **Rental WebP**: `BLOCKED / PARTIAL` (`public/images/_r/*.webp` y `src/lib/imageManifest.json` ya existen, pero `RentalCard.tsx` está en conflicto `UU` y no debe editarse).
- **Confirmación**: Sin deploy, push, migraciones remotas ni cambios en Production/DEVELOP/infraestructura.


---

## Desbloqueo RentalCard + TSC/ESLint/Build + Lighthouse Local (2026-12-25)

### Estado Git inicial y resolución de `RentalCard.tsx`
- **Rama / HEAD:** `develop` @ `d634aa6380ca174c8778c453af93a01e20132cd6`
- **Conflicto preexistente:** `apps/getxobelaeskola-web/src/components/rental/RentalCard.tsx` figuraba como `UU` en el índice (`git ls-files -u` con stages `1` `8bf0f690`, `2` `eac9b22b`, `3` `b73145a8`). El archivo de trabajo ya tenía los marcadores resueltos conservando `Updated upstream` (`/images/atraque-velero.png`, `/images/atraque-windsurf.png`, `/images/windsurf-voucher.jpg`, `/images/windsurf-rental.jpg`, `/images/atraque-piragua.png`, `object-[center_70%]`), pero seguía sin marcarse como resuelto en el índice.
- **Acción:** Verificado `git diff --check` (exit `0`) y ejecutado `git add apps/getxobelaeskola-web/src/components/rental/RentalCard.tsx`. `git ls-files -u` quedó vacío.

### Validaciones locales
| Comprobación | Resultado | Duración | Exit code |
| :--- | :--- | :--- | :---: |
| `npx vitest run src/lib/homepage-perf-regressions.test.ts` | **PASS** (4/4) | `9.46s` | `0` |
| `npx eslint src/components/rental/RentalCard.tsx` | **PASS** (0 errors, 6 warnings preexistentes) | `10.00s` | `0` |
| `npx tsc --noEmit --incremental false` | **PASS** | `52.12s` | `0` |
| `npm run build` | **BLOCKED (Timeout 900s)** | `>900s` | Cancelado |

### Diagnóstico de `instrumentationHook` / `npm run build`
- `src/instrumentation.ts` únicamente configura `dns.setDefaultResultOrder('ipv4first')` y valida variables de entorno (`env-validation.mjs`) cuando `isDevelopTarget()` es verdadero.
- `npm run build` (`next build`, Next.js 14.2.35) quedó detenido sin salida tras imprimir `· instrumentationHook` durante más de 15 minutos (`900s`) y fue cancelado.

### Lighthouse local
- **Estado:** **BLOCKED / NOT MEASURED** (requiere `npm run build` válido para iniciar servidor de producción local en `127.0.0.1:3099`).
- **Navegadores detectados:** Chrome `159.0.8154.113`, Edge `159.0.4402.78`.
- **Métricas / INP de campo:** NO DISPONIBLE.

### Seguridad y límites
- No se accedió a Supabase Production ni DEVELOP, VPS, secretos, Docker ni servicios compartidos.
- No se modificó SEC-03 ni otros conflictos/archivos fuera de `RentalCard.tsx` (staging puntual) y `MASTER_HANDOVER.md`.
- Sin `commit` ni `push`.


---

## Diagnóstico del bloqueo de `next build` tras `instrumentationHook` (2026-12-25)

### Estado inicial confirmado
- **Rama / HEAD:** `develop` @ `d634aa6380ca174c8778c453af93a01e20132cd6`
- **Conflictos:** `git ls-files -u` vacío (`RentalCard.tsx` staged y sin conflictos).
- **`.next`:** tamaño medido de `2033.42 MB` (`~2.03 GB`).
- **Procesos previos:** `0` procesos `node` huérfanos al inicio.

### Evidencia diagnóstica (Fase 2)
1. **Perfilado de proceso (`task-79`, 45 s):** `node` (`PID 9288`) ejecutando `next build` permaneció vivo con consumo activo de CPU (`3.03 s` → `12.97 s` en 45 s), memoria estable (`113.8 MB`–`139.9 MB`) y `195` handles, sin procesos hijos bloqueados.
2. **Perfilado `inspector` nativo (`task-94`, 15 s):** las muestras activas de CPU tras `· instrumentationHook` se concentran en operaciones de sistema de archivos (`readFileUtf8`: `307`, `lstat`: `246`, `internalModuleStat`: `202`, `handleErrorFromBinding@node:internal/fs/promises:152`: `158`, `unlink@node:internal/fs/promises:1125`: `57`).
3. **Causa raíz probada (`PROVEN`):** `next build` no se bloquea en `src/instrumentation.ts` ni en red/OOM/deadlock; permanece activo ejecutando limpieza/escaneo (`lstat` + `unlink` vía `fs/promises`) sobre el directorio `.next` de `2033.42 MB` en Windows, superando el timeout de `900 s`.

### Estado de validaciones y Lighthouse
- **TSC (`npx tsc --noEmit --incremental false`):** PASS (`52.12 s`, exit `0`, sin cambios posteriores).
- **ESLint (`npx eslint src/components/rental/RentalCard.tsx`):** PASS (`10.00 s`, exit `0`, 0 errores, 6 warnings preexistentes).
- **Tests (`npx vitest run src/lib/homepage-perf-regressions.test.ts`):** PASS (`9.46 s`, exit `0`, 4/4).
- **Build (`npm run build`):** `BLOCKED / NOT PASS` (supera timeout por limpieza/escaneo de `.next` de `2.03 GB`).
- **Lighthouse (`/es`, `/es/rental`):** `BLOCKED / NOT MEASURED` (sin build de producción válido).
- **Procesos y puerto `3099`:** `CLEAN` (todos los procesos diagnósticos detenidos; puerto `3099` no utilizado).
- **Cambios de código:** `NONE` (solo actualización de `MASTER_HANDOVER.md`).
- **Límites:** Cero accesos remotos, cero secretos expuestos, cero cambios en `RentalCard.tsx`, `package.json`, lockfiles o `instrumentation.ts`.


---

## Limpieza controlada de `.next` y nuevo build de producción (2026-12-25)

### Fase 1–2: Preflight y limpieza de `.next`
- **Rama / HEAD:** `develop` @ `d634aa6380ca174c8778c453af93a01e20132cd6` (`git ls-files -u` vacío; staging de `RentalCard.tsx` preservado).
- **Ruta verificada:** `C:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web\.next` (`ReparsePoint: False`, `git check-ignore`: `.gitignore:13:.next/`, `0` procesos `node` activos, tamaño inicial `2033.42 MB`).
- **Limpieza:** Eliminada únicamente esa ruta exacta (`ExistsAfter: False`).

### Fase 3: Resultado de `npm run build`
- **Comando:** `npm run build` (`83.19 s`, `EXIT=1`, log en `$env:TEMP\getxo-build-clean.log`).
- **Comparación con ejecución anterior:** El bloqueo de `>900 s` tras `· instrumentationHook` desapareció por completo; Next.js avanzó a `Creating an optimized production build ...` en pocos segundos.
- **Primeros errores reales de compilación (preexistentes):**
  1. `./src/instrumentation.ts:1:1` — `Module not found: Can't resolve 'dns'`.
  2. `./src/middleware.ts:4:1` — `Module not found: Can't resolve './lib/supabase/env-validation.mjs'`.
- **Lighthouse (`/es`, `/es/rental`):** `BLOCKED / NOT MEASURED` (requiere `build` con exit `0`).
- **Procesos y puerto `3099`:** `CLEAN` (sin servidor ni navegador iniciados).
- **Límites:** Cero cambios en código de aplicación, `RentalCard.tsx`, `package.json`, `next.config.mjs`, `instrumentation.ts` o secretos/infraestructura.


---

## Reparación Build Getxo Bela Eskola (2026-12-25)

- **Ruta absoluta**: `C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web`
- **Rama / HEAD**: `develop` / `ba244d2ce06fa657a500053b89c3632d229f1240`
- **Causa `dns`**: PROVEN — Next.js 14.2.35 compila `src/instrumentation.ts` para Node.js y Edge Runtime; `await import('dns')` sin `/* webpackIgnore: true */` hace que webpack intente resolver `'dns'` en el bundle Edge. Se aplicó `await import(/* webpackIgnore: true */ 'dns')` en `src/instrumentation.ts`.
  - SHA-256 antes: `769980A7F76C860A5BC0FE39CE8505C2E16B59904AFF2A045A089785587E6CD1`
  - SHA-256 después: `074A1DB927E225EC3D77DAC7B04F6D59C522AD516AA8C5740BB6F642D764F908`
- **Causa `env-validation.mjs`**: NOT PROVEN — `src/lib/supabase/env-validation.mjs` existe en disco, está tracked en Git y es compatible con Edge Runtime.
- **Validaciones**:
  - `npx tsc --noEmit --incremental false`: PASS (exit code 0)
  - `npx eslint src/instrumentation.ts`: PASS (exit code 0)
  - `npx vitest run src/lib/supabase/env-validation.test.ts`: PASS (25/25 tests, exit code 0)
  - `npm run build`: BLOCKED / TIMEOUT tras 1200s (20 minutos) sin salida posterior a `instrumentationHook`; tarea cancelada.
- **Lighthouse**: BLOCKED (no ejecutado porque `npm run build` no terminó con exit code 0).
- **Protección**: `RentalCard.tsx` intacto; cero commits, pushes, staging adicional ni operaciones remotas.

- **Diagnóstico acotado 35s (`NEXT_TELEMETRY_DISABLED=1`)**: `next build` se detiene silenciosamente tras imprimir `instrumentationHook` (`DIAG_TIMEOUT_35S`), confirmando que el bloqueo ocurre en el arranque de la compilación en este entorno, antes de emitir errores de webpack.

- **Perfilado 60s (`task-92`)**: `npx.cmd next build` (PID `54292`) registró `CPU=0.015625s`, `WS=8.79 MB -> 8.74 MB`, `HANDLES=99` sin variación durante 60s, y `.next` permaneció en `982` archivos (`46 MB`).
- **Clasificación de cambios preexistentes**: `.github/workflows/fast-lane.yml`, `src/app/api/admin/newsletters/delete/route.ts`, `src/app/api/admin/newsletters/update/route.ts` y los 8 componentes TSX estaban ya en el working tree antes de esta misión (no modificados por esta misión).

- **Perfilado directo `node.exe` (`task-106`, 60s)**:
  - **PID real**: `29500` (`node --cpu-prof ../../node_modules/next/dist/bin/next build`)
  - **CPU acumulada**: `10.281s` (5s) → `155.312s` (60s) (~2.6 cores activos; **no** está en deadlock).
  - **Memoria**: `WS 167.03 MB -> 283.48 MB`, `PM 214.34 MB -> 346.73 MB`, `HANDLES=189`, `THREADS=17 -> 14`.
  - **`.next`**: `982` archivos (`46 MB`) sin cambios durante la ventana de 60s.
  - **Limpieza**: PID `29500` detenido tras 60s; sin procesos propios ni listeners restantes.

- **Perfilado CDP (`--inspect=127.0.0.1:9237`, sin `--cpu-prof`, cierre graceful `SIGINT`)**:
  - **PID real**: `58744` | **Endpoint CDP**: `ws://127.0.0.1:9237/c55bae7c-68ce-4c3d-97a6-d9dfe8ba9305`
  - **Artefacto**: `C:\Users\User\AppData\Local\Temp\getxo-next-build-profile-1798139612833.cpuprofile` (`1,443,813` bytes, `6489` nodos, `22427` muestras).
  - **Top funciones (self time)**: `idle` (16844.0 ms), `handleErrorFromBinding @ node:internal/fs/promises:152` (7978.9 ms), `readFileUtf8` (2852.9 ms), `unlink` (1107.7 ms + 640.6 ms), `readPackageJSON` (587.9 ms), `lstat` (403.4 ms), `unlinkPath @ next/dist/lib/recursive-delete.js:19` (231.3 ms).
  - **Causa demostrada**: `next build` no se bloquea en `instrumentationHook`; tras imprimir esa cabecera ejecuta `recursive-delete.js` (`unlink`/`lstat`) sobre `.next` en Windows, consumiendo la ventana en I/O de borrado recursivo.
  - **Cierre**: `CHILD_EXITED CODE=null SIG=SIGINT`; sin procesos ni listeners restantes; cero cambios de código; `RentalCard.tsx` intacto.


---

## Gate de Publicación a Producción (2026-12-25)
- **FINAL_DECISION**: `BLOCKED` (Gate 1 por working tree con cambios no atribuidos en `.github/workflows/fast-lane.yml` y `newsletters/*`; Gate 3 por `next build` sin exit code 0).
- **Rama / HEAD**: `develop` / `ba244d2ce06fa657a500053b89c3632d229f1240`.
- **Siguiente paso mínimo**: Decidir qué hacer con los cambios locales en `.github/workflows/fast-lane.yml` y `newsletters/*`, y desbloquear `next build` (exit code 0) antes de preparar el release.
