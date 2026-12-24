# MISSION 07C — WF7-R3 Implementation Report

## 1. Decisión Exacta
**WF7-R3 PARTIAL**

Motivo: La implementación local en `.github/workflows/deploy-develop.yml` y `docker-compose.develop.yml` está completa, el parseo YAML pasa, la prueba de `git worktree` en fixture temporal pasa, y 24/25 tests de `env-validation.test.ts` pasan. Sin embargo, 1 aserción estática en `apps/getxobelaeskola-web/src/lib/supabase/env-validation.test.ts:702` falla porque busca la cadena literal exacta `docker compose -p getxo-develop -f docker-compose.develop.yml up -d --build web-develop` sin `--env-file "$CANON_DEV_ENV"`, y dicho archivo de test está fuera del alcance autorizado de WF7-R3.

## 2. Identidad del Repo, Rama y HEAD
- **Repositorio**: `ibaitelexfree-creator/agenc-ia` (`https://github.com/ibaitelexfree-creator/agenc-ia.git`)
- **Top-level**: `C:/Users/User/Desktop/agenc-ia`
- **Rama**: `develop`
- **HEAD inicial**: `814bdd41232830c5a4e7b12b59f15593224b3679`
- **HEAD final**: `814bdd41232830c5a4e7b12b59f15593224b3679` (sin commits, checkout ni reset)

## 3. Estado Inicial del Working Tree
El working tree presentaba cambios preexistentes (archivos modificados `M` y untracked `??` en `apps/getxobelaeskola-web/`, `.github/workflows/`, `.agent/`, etc.). Todos los cambios preexistentes fueron preservados intactos; no se ejecutó `git clean`, `git reset --hard` ni `git checkout --`.

## 4. Hashes SHA-256 Iniciales y Finales
| Archivo | SHA-256 Inicial | SHA-256 Final |
|---|---|---|
| `.github/workflows/deploy-develop.yml` | `C879A5034042AFB19E3C9C730221DCAD3574522944FAD1C824D76470196698CD` | `F385B1F55B8BE9B3866518DC1B1824446C5649BA159FD9279082DCBCC0856A9D` |
| `docker-compose.develop.yml` | `3FCB638319C7F8C22A98302C3DA62E39C793088F1FD8A34009600A3CC9DB535D` | `FD56394111CE57E913F79BF260F9A127522708625637C40C2C6EE37720B46B66` |

Archivos de soporte verificados sin cambios:
- `docker-compose.yml`: `0607664A0D66815DD8212110EB9BAE2011C22AE88E67BDBD2452EF8A5655CC7D`
- `Dockerfile.develop`: `EB33D6D890B578D1131BBF51D43D6FD46EDBA2BB5F94DE4D97F85AE4B3E2C420`
- `.dockerignore`: `34A91923BDDAA6CA736C42C7E1F4041E2209EFE6076BB2FA2BD9AFEE091E47FD`
- `.gitignore`: `B19A3092017308583773F0A7D04EF355EB701CB539CDDB575062C7F6D33AA70A`
- `.gitattributes`: `2B7B52570898D8A2B5764510BFB187E79D3D9F6FD384C6330CCBD5508E1C7371`

## 5. Diff Explicado por Archivo
- **`docker-compose.develop.yml`**:
  - `env_file` cambiado de `.env` a `${DEVELOP_ENV_FILE:-../.env.develop}` para resolver el archivo de entorno runtime fuera del worktree cuando `DEVELOP_ENV_FILE` se pasa explícitamente, manteniendo compatibilidad con `../.env.develop` si se ejecuta desde `$DEV_DIR`.
- **`.github/workflows/deploy-develop.yml`**:
  - Eliminado `AUTHORIZED_SHA` estático obsoleto; `validate-sha` acepta `inputs.commit_sha` (en `workflow_dispatch` si no está vacío) o `github.sha` (en `push`), valida formato hexadecimal de 40 caracteres (`^[0-9a-f]{40}$`) y registra el SHA inmutable.
  - En `deploy`, se valida `TARGET_SHA` (40-char hex), existencia del commit (`git cat-file -e`) y ancestría en `origin/develop` (`git merge-base --is-ancestor`).
  - Se elimina `git checkout --detach` sobre `$DEV_DIR` y se elimina la creación de symlink `.env -> ../.env.develop` dentro del checkout.
  - Se crea un worktree detached efímero en `${TMPDIR:-/tmp}/getxo-develop-worktree.XXXXXX` con `chmod 700` y `trap cleanup_worktree EXIT` que sale del directorio, ejecuta `git -C "$DEV_DIR" worktree remove --force "$WORKTREE_DIR"` (con fallback `rm -rf "$WORKTREE_DIR"` solo sobre esa ruta) y falla explícitamente si el directorio persiste.
  - Se verifican `rev-parse HEAD`, `git status --porcelain --untracked-files=all` y `rev-parse --show-toplevel` dentro del worktree.
  - Se ejecuta `env-validation.mjs` desde `$WORKTREE_DIR`.
  - Se ejecuta `DEVELOP_ENV_FILE="$CANON_DEV_ENV" docker compose -p getxo-develop -f docker-compose.develop.yml --env-file "$CANON_DEV_ENV" up -d --build web-develop` desde `$WORKTREE_DIR`.

## 6. Diseño de Worktree Implementado
- Directorio temporal único fuera del checkout principal (`mktemp -d "${TMPDIR:-/tmp}/getxo-develop-worktree.XXXXXX"`).
- `git -C "$DEV_DIR" worktree add --detach "$WORKTREE_DIR" "$TARGET_SHA"`.
- Verificación de `HEAD == TARGET_SHA`, working tree limpio y `show-toplevel == CANON_WORKTREE`.
- Cleanup garantizado vía `trap cleanup_worktree EXIT` sin usar `git worktree prune` global ni tocar `$DEV_DIR`.

## 7. Estrategia de SHA Inmutable
- `push`: usa `github.sha`.
- `workflow_dispatch`: usa `inputs.commit_sha` si se proporciona, o `github.sha` por defecto.
- Validación estricta `^[0-9a-f]{40}$` en `security-gate` y en `deploy`, más verificación de objeto commit y ancestría en `origin/develop` en VPS.

## 8. `--env-file` vs `env_file`
- `--env-file "$CANON_DEV_ENV"` suministra a Docker Compose las variables de interpolación del YAML (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_APP_URL`).
- `env_file: ${DEVELOP_ENV_FILE:-../.env.develop}` inyecta las variables runtime dentro del contenedor `web-develop`, incluyendo `SUPABASE_SERVICE_ROLE_KEY`, sin exponerlo en `build.args`.

## 9. Rutas y Bases de Resolución
- `CANON_DEV_ENV`: ruta canónica absoluta a `../.env.develop` resuelta desde `$DEV_DIR` mediante `readlink -f`.
- `docker compose` se ejecuta con `cd "$WORKTREE_DIR"`, por lo que `build.context: .` y `build.dockerfile: Dockerfile.develop` resuelven al worktree limpio, mientras `--env-file "$CANON_DEV_ENV"` y `DEVELOP_ENV_FILE="$CANON_DEV_ENV"` apuntan al archivo externo en el host.

## 10. Tratamiento de `.env.develop` y Symlinks
- Se exige que `../.env.develop` sea un archivo regular, no vacío y no symlink, aislado de producción (`$REF_APP_DIR/.env`, `../.env.production`, `../.env`).
- No se crea ningún symlink `.env` ni se copia `.env.develop` dentro del worktree.

## 11. Protección del Build Context
- El contexto Docker es `$WORKTREE_DIR` (solo archivos trackeados del SHA exacto).
- `.dockerignore` (sin modificar) excluye `.env` y `.env.*` preservando `*.example`.
- `SUPABASE_SERVICE_ROLE_KEY` no aparece en `build.args` ni en `Dockerfile.develop`.

## 12. Validaciones Ejecutadas
1. **Identidad y hashes**: `git rev-parse`, `git branch`, `git status`, `Get-FileHash` — exit code 0.
2. **Parser YAML**: `python -c "import yaml; yaml.safe_load(...)"` sobre ambos archivos — exit code 0 (`YAML_PARSE_OK`).
3. **Fixture `git worktree` temporal**: creación detached, verificación `HEAD`/`status`/`toplevel` y limpieza en `$env:TEMP` — exit code 0 (`CLEANUP_EXISTS=False`).
4. **Tests unitarios**: `npx vitest run src/lib/supabase/env-validation.test.ts` — exit code 1 (24/25 passed; 1 failed en línea 702 por cambio de comando `docker compose` al añadir `--env-file`).

## 13. Validaciones No Ejecutadas y Motivo
- `docker compose config` / `docker build` / `docker compose up`: prohibidos explícitamente en WF7-R3 (no usar daemon Docker ni Compose runtime).
- SSH, Tailscale, GitHub Actions, VPS: prohibidos explícitamente en WF7-R3.

## 14. Evidencia de Cumplimiento de Restricciones
No se ejecutaron comandos `docker`, `ssh`, `scp`, `gh`, ni conexiones remotas. Toda la misión se ejecutó localmente en `C:\Users\User\Desktop\agenc-ia`.

## 15. Riesgos Residuales
- `env-validation.test.ts:702` requiere actualización en una misión autorizada para reflejar `--env-file "$CANON_DEV_ENV"`.
- El comportamiento runtime de `docker compose --env-file` + `DEVELOP_ENV_FILE` en el VPS aún no ha sido validado con Docker real.

## 16. Archivos Modificados y Creados
Modificados:
- `.github/workflows/deploy-develop.yml`
- `docker-compose.develop.yml`

Creados:
- `apps/getxobelaeskola-web/MISSION_07C_WF7R3_IMPLEMENTATION_REPORT.md`
- `apps/getxobelaeskola-web/MISSION_07C_WF7R3_MASTER_HANDOVER.md`

## 17. Requisitos para Autorización Posterior
1. Autorizar la actualización de `apps/getxobelaeskola-web/src/lib/supabase/env-validation.test.ts:702` para aceptar `--env-file "$CANON_DEV_ENV"`.
2. Autorizar una misión independiente de validación local de `docker compose config` / build (sin VPS ni deploy).
