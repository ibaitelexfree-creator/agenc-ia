# MISSION 07C — WF7-R3 Master Handover

## 1. Contexto y Objetivo
WF7-R3 implementa localmente una estrategia reproducible de despliegue DEVELOP para `ibaitelexfree-creator/agenc-ia` (rama `develop`, HEAD `814bdd41232830c5a4e7b12b59f15593224b3679`) basada en:
- `git worktree` detached efímero asociado al SHA inmutable del evento.
- Separación explícita entre `--env-file` (interpolación Compose) y `env_file` (secretos runtime como `SUPABASE_SERVICE_ROLE_KEY`).
- Cero copia/symlink de `.env` dentro del build context.
- Limpieza fiable mediante `trap cleanup_worktree EXIT`.

## 2. Autorizaciones y Límites
- **Archivos modificables autorizados**: `.github/workflows/deploy-develop.yml`, `docker-compose.develop.yml`.
- **Informes autorizados**: `apps/getxobelaeskola-web/MISSION_07C_WF7R3_IMPLEMENTATION_REPORT.md`, `apps/getxobelaeskola-web/MISSION_07C_WF7R3_MASTER_HANDOVER.md`.
- **Prohibiciones respetadas**: Sin SSH, sin VPS, sin GitHub Actions, sin Docker/Compose runtime, sin commit/push/reset/clean, sin tocar `n8n_default` ni producción.

## 3. Cambios Exactos Realizados
- `docker-compose.develop.yml`: `env_file` actualizado de `.env` a `${DEVELOP_ENV_FILE:-../.env.develop}`.
- `.github/workflows/deploy-develop.yml`:
  - `validate-sha`: SHA inmutable (`github.sha` o `inputs.commit_sha`) validado con `^[0-9a-f]{40}$`.
  - `deploy`: worktree detached en `${TMPDIR:-/tmp}/getxo-develop-worktree.XXXXXX` con `trap cleanup_worktree EXIT`, verificación de `HEAD`/`status`/`show-toplevel`, validación de `../.env.develop` sin imprimir secretos, y `DEVELOP_ENV_FILE="$CANON_DEV_ENV" docker compose -p getxo-develop -f docker-compose.develop.yml --env-file "$CANON_DEV_ENV" up -d --build web-develop`.

## 4. Evidencias, Tests y Hashes
- **YAML Parse**: PASS (`YAML_PARSE_OK` en ambos archivos).
- **Fixture `git worktree`**: PASS (`CLEANUP_EXISTS=False`).
- **Vitest (`src/lib/supabase/env-validation.test.ts`)**: 24/25 PASS, 1 FAIL en línea 702 (`indexOf('docker compose -p getxo-develop -f docker-compose.develop.yml up -d --build web-develop')` no contempla `--env-file "$CANON_DEV_ENV"`).
- **Hashes finales**:
  - `.github/workflows/deploy-develop.yml`: `F385B1F55B8BE9B3866518DC1B1824446C5649BA159FD9279082DCBCC0856A9D`
  - `docker-compose.develop.yml`: `FD56394111CE57E913F79BF260F9A127522708625637C40C2C6EE37720B46B66`

## 5. Estado de Avance y Decisión
- **Estado**: **WF7-R3 PARTIAL**.
- **Pendiente**: Actualizar la aserción estática en `env-validation.test.ts:702` (requiere autorización) y validar `docker compose config` / build localmente en una misión independiente.

## 6. Siguiente Paso Recomendado
Solicitar autorización para:
1. Actualizar `apps/getxobelaeskola-web/src/lib/supabase/env-validation.test.ts:702` para que valide `--env-file "$CANON_DEV_ENV"`.
2. Ejecutar validación local de `docker compose -f docker-compose.develop.yml --env-file ... config` con archivo dummy sin secretos.

Referencia: [MISSION_07C_WF7R3_IMPLEMENTATION_REPORT.md](file:///C:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/MISSION_07C_WF7R3_IMPLEMENTATION_REPORT.md).
