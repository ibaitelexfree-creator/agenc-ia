# MISSION 07C — WF7-R5 Validation Report

## 1. Decisión Final
**WF7-R5 PASS**

## 2. Identidad Git
- **Repositorio**: `C:/Users/User/Desktop/agenc-ia`
- **Rama**: `develop`
- **HEAD**: `814bdd41232830c5a4e7b12b59f15593224b3679`

## 3. Versiones Docker y Compose
- **Ejecutable Docker**: `C:\Users\User\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe`
- **Docker CLI**: `Docker version 29.7.2, build a7dcaa6`
- **`docker compose version`**: `docker: unknown command: docker compose` (el plugin no está registrado bajo `docker` CLI en este entorno)
- **`docker-compose --version`**: `Docker Compose version v5.3.1` (binario standalone Compose v2+)

## 4. Diagnóstico del Error Anterior (WF7-R4)
En WF7-R4 se invocó `docker compose -p ...`, pero en este entorno Windows el subcomando `compose` no está disponible bajo `docker.exe`, mientras que el ejecutable standalone `docker-compose` (`v5.3.1`) sí está disponible y soporta `--env-file` y `config`.

## 5. Comandos Ejecutados y Exit Codes
1. `docker --version; docker compose version; docker-compose --version` → exit code `0` (`docker-compose` v5.3.1 disponible).
2. `docker-compose -p getxo-develop -f docker-compose.develop.yml --env-file <TEMP_INTERP_ENV> config` (con `DEVELOP_ENV_FILE=<TEMP_RUNTIME_ENV>`) → exit code `0`.
3. `git diff --check` → exit code `0`.
4. `Get-FileHash -Algorithm SHA256` antes y después → exit code `0`.

## 6. Resolución de `--env-file` y `env_file`
- `--env-file` (`interp.env` ficticio) resolvió las variables de interpolación de `docker-compose.develop.yml` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `DEVELOP_ENV_FILE`).
- `DEVELOP_ENV_FILE` apuntó a `runtime.env` ficticio, y `docker-compose config` expandió `SUPABASE_SERVICE_ROLE_KEY=DUMMY_RUNTIME_SECRET_NOT_REAL` exclusivamente en la sección `environment:` del servicio `web-develop`.

## 7. Resultado de Cada Comprobación
- Servicio `web-develop` presente: **PASS**
- Proyecto `getxo-develop`: **PASS**
- `dockerfile: Dockerfile.develop`: **PASS**
- `n8n_default` preservada: **PASS**
- Sin referencias a `.env.develop` real: **PASS** (`HAS_REAL_ENV_DEVELOP=False`)
- Sin referencias a `.env.production`: **PASS** (`HAS_REAL_ENV_PROD=False`)
- Separación de secretos: `SUPABASE_SERVICE_ROLE_KEY` solo en `environment:` (desde `env_file`), ausente de `build.args`: **PASS**

## 8. Hashes SHA-256 (Idénticos Antes y Después)
| Archivo | SHA-256 |
|---|---|
| `.github/workflows/deploy-develop.yml` | `F385B1F55B8BE9B3866518DC1B1824446C5649BA159FD9279082DCBCC0856A9D` |
| `docker-compose.develop.yml` | `FD56394111CE57E913F79BF260F9A127522708625637C40C2C6EE37720B46B66` |
| `Dockerfile.develop` | `EB33D6D890B578D1131BBF51D43D6FD46EDBA2BB5F94DE4D97F85AE4B3E2C420` |
| `.dockerignore` | `34A91923BDDAA6CA736C42C7E1F4041E2209EFE6076BB2FA2BD9AFEE091E47FD` |
| `apps/getxobelaeskola-web/src/lib/supabase/env-validation.test.ts` | `B19800898E9FED0565F3CF19E1C6BA5FC623D2C4C7052F18E397C6BFCD875D1A` |
| `apps/getxobelaeskola-web/src/lib/supabase/env-validation.mjs` | `7882DB2354C3DD8C05ABE7EF32DFB8ABC52CD74C647EE4E1415CF3708A0A8E0A` |

## 9. Limpieza de Fixtures
`FIXTURE_CLEANED=True` (directorio `%TEMP%\wf7r5_compose_validation_*` eliminado tras la validación).

## 10. Validaciones No Ejecutadas y Riesgos Pendientes
- No se ejecutaron `build`, `up`, SSH, CI, VPS ni deploy (prohibidos en WF7-R5).
- Riesgo residual: el VPS usa `docker compose` (plugin v2) y no `docker-compose`; la sintaxis equivalente está validada, pero la ejecución real en VPS queda para una fase posterior autorizada.
