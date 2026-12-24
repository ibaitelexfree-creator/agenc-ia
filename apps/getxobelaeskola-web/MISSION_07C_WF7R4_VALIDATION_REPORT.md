# MISSION 07C — WF7-R4 Validation Report

## 1. Decisión Exacta
**WF7-R4 PARTIAL**

Motivo: `env-validation.test.ts` pasa completamente (25/25 tests), el parseo YAML pasa y `git diff --check` pasa. Sin embargo, `docker compose config` no pudo ejecutarse en este entorno local porque el CLI `docker` disponible devolvió `unknown shorthand flag: 'p' in -p` (exit code 125), lo que indica ausencia del subcomando/plugin `docker compose` v2 en este entorno.

## 2. Identidad de Repositorio, Rama y HEAD
- **Repositorio**: `ibaitelexfree-creator/agenc-ia`
- **Top-level**: `C:/Users/User/Desktop/agenc-ia`
- **Rama**: `develop`
- **HEAD inicial y final**: `814bdd41232830c5a4e7b12b59f15593224b3679`

## 3. Estado Inicial del Working Tree
Working tree con cambios preexistentes preservados intactos (sin `git clean`, `git reset --hard` ni `git checkout --`).

## 4. Hashes SHA-256 Iniciales y Finales
| Archivo | SHA-256 Inicial | SHA-256 Final | Estado |
|---|---|---|---|
| `.github/workflows/deploy-develop.yml` | `F385B1F55B8BE9B3866518DC1B1824446C5649BA159FD9279082DCBCC0856A9D` | `F385B1F55B8BE9B3866518DC1B1824446C5649BA159FD9279082DCBCC0856A9D` | Solo lectura (intacto) |
| `docker-compose.develop.yml` | `FD56394111CE57E913F79BF260F9A127522708625637C40C2C6EE37720B46B66` | `FD56394111CE57E913F79BF260F9A127522708625637C40C2C6EE37720B46B66` | Solo lectura (intacto) |
| `apps/getxobelaeskola-web/src/lib/supabase/env-validation.test.ts` | `D88EC2EF2F668E1B06D371B96C1FFC5042AFB175733A25DB224B23396F156A76` | `B19800898E9FED0565F3CF19E1C6BA5FC623D2C4C7052F18E397C6BFCD875D1A` | Modificado |
| `apps/getxobelaeskola-web/src/lib/supabase/env-validation.mjs` | `7882DB2354C3DD8C05ABE7EF32DFB8ABC52CD74C647EE4E1415CF3708A0A8E0A` | `7882DB2354C3DD8C05ABE7EF32DFB8ABC52CD74C647EE4E1415CF3708A0A8E0A` | Solo lectura (intacto) |

## 5. Cambio Exacto Realizado en el Test
En `apps/getxobelaeskola-web/src/lib/supabase/env-validation.test.ts` (líneas 701–706), se reemplazó la búsqueda literal única `docker compose -p getxo-develop -f docker-compose.develop.yml up -d --build web-develop` por una expresión regular que valida el contrato completo WF7-R3 y se añadió la comprobación de que `SUPABASE_SERVICE_ROLE_KEY` no se pasa por `--build-arg`.

## 6. Qué Contrato Verifica Ahora la Prueba
1. Presencia de `DEVELOP_ENV_FILE="$CANON_DEV_ENV"`.
2. Comando `docker compose` con `-p getxo-develop`, `-f docker-compose.develop.yml`, `--env-file "$CANON_DEV_ENV"`, `up -d --build web-develop`.
3. Orden estricto: la validación de `assertValidDevelopAppUrl(...)` ocurre antes del comando `docker compose`.
4. Ausencia de `--build-arg` con `SUPABASE_SERVICE_ROLE_KEY`.

## 7. Comandos Ejecutados, Exit Codes y Resultados
1. `npx vitest run src/lib/supabase/env-validation.test.ts` → exit code `0` (`1 passed`, `25 passed`).
2. `python -c "import yaml; ..."` → exit code `0` (`YAML_PARSE_OK`).
3. `docker compose -p getxo-develop -f docker-compose.develop.yml --env-file <dummy> config` → exit code `125` (`unknown shorthand flag: 'p' in -p`). Fixtures temporales eliminados (`FIXTURE_CLEANED=True`).
4. `git diff --check -- apps/getxobelaeskola-web/src/lib/supabase/env-validation.test.ts` → exit code `0`.

## 8. Resultado YAML
`YAML_PARSE_OK` en `.github/workflows/deploy-develop.yml` y `docker-compose.develop.yml`.

## 9. Resultado Vitest
`Test Files: 1 passed (1)`, `Tests: 25 passed (25)`.

## 10. Resultado `docker compose config`
No ejecutable en este entorno (`exit code 125`: `unknown shorthand flag: 'p' in -p`). No se inició ningún contenedor ni se contactó ningún daemon.

## 11. Rutas de Fixtures Ficticios
Se creó un directorio temporal bajo `$env:TEMP\wf7r4_compose_<id>` con `interp.env` y `runtime.env` conteniendo únicamente valores dummy (`https://example.invalid`, `DUMMY_PUBLIC_ANON_KEY_NOT_REAL`, `pk_test_DUMMY_NOT_REAL`, `DUMMY_RUNTIME_SECRET_NOT_REAL`). El directorio fue eliminado tras la prueba (`FIXTURE_CLEANED=True`).

## 12. Secreto Dummy Runtime en Build Args
Verificado estáticamente en `docker-compose.develop.yml` y en `env-validation.test.ts`: `SUPABASE_SERVICE_ROLE_KEY` no aparece en `build.args` ni en `--build-arg`.

## 13. Integridad de Archivos WF7-R3
Confirmada por SHA-256 idéntico antes y después de WF7-R4.

## 14. Comprobación `git diff --check`
Exit code `0` sin errores de formato ni espacios finales.

## 15. Validaciones No Ejecutadas y Motivo
- `docker compose config`: no disponible el subcomando `docker compose` v2 en el CLI `docker` del entorno.
- Build, `up`, SSH, CI, VPS y deploy: prohibidos por alcance de WF7-R4.

## 16. Riesgos Residuales
- Falta confirmación en runtime de `docker compose config` con Compose v2 para verificar la interpolación real de `${DEVELOP_ENV_FILE:-../.env.develop}`.

## 17. Archivos Modificados y Creados
Modificado:
- `apps/getxobelaeskola-web/src/lib/supabase/env-validation.test.ts`

Creados:
- `apps/getxobelaeskola-web/MISSION_07C_WF7R4_VALIDATION_REPORT.md`
- `apps/getxobelaeskola-web/MISSION_07C_WF7R4_MASTER_HANDOVER.md`
