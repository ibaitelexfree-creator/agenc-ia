# MISSION 07C-WF7-R1 — BUILD-CONTEXT & COMPOSE ENVIRONMENT AUDIT

**Decisión:** **WF7-R1 PARTIAL**  
**Repositorio:** `ibaitelexfree-creator/agenc-ia` (`C:\Users\User\Desktop\agenc-ia`)  
**Rama:** `develop`  
**HEAD autorizado:** `814bdd41232830c5a4e7b12b59f15593224b3679` (diferencia vs `a2e5abbd`: `814bdd41 ci: add manual Tailscale SSH connectivity test for develop`)

---

## 1. Resumen y Resolución de Discrepancias (Fase 2)

- **Identidad:** Rama `develop` y `HEAD` `814bdd41232830c5a4e7b12b59f15593224b3679` confirmados.
- **Resolución del `exit code 1` de WF6:** En WF6, `git worktree add --detach` excluyó correctamente los archivos `untracked`/`ignored`, pero `Remove-Item -Recurse -Force $tmp` falló con `exit code 1` porque el shell seguía ubicado dentro de `$tmp\repo` (`InvalidOperationException: directory in use`). Reproducido en WF7-R1 usando `Push-Location`/`Pop-Location` con **exit code 0** (`GIT_VERSION=git version 2.52.0.windows.1`, `WT_FILES=.gitignore, app.txt, nested\mod.txt`, `CLEANUP_OK`).

---

## 2. Hashes SHA-256 Verificados (Fase 1)

| Archivo | SHA-256 | Estado vs WF6 |
| :--- | :--- | :--- |
| `.github/workflows/deploy-develop.yml` | `C879A5034042AFB19E3C9C730221DCAD3574522944FAD1C824D76470196698CD` | MATCH |
| `docker-compose.develop.yml` | `3FCB638319C7F8C22A98302C3DA62E39C793088F1FD8A34009600A3CC9DB535D` | MATCH |
| `docker-compose.yml` | `0607664A0D66815DD8212110EB9BAE2011C22AE88E67BDBD2452EF8A5655CC7D` | MATCH |
| `Dockerfile.develop` | `EB33D6D890B578D1131BBF51D43D6FD46EDBA2BB5F94DE4D97F85AE4B3E2C420` | MATCH |
| `.dockerignore` | `34A91923BDDAA6CA736C42C7E1F4041E2209EFE6076BB2FA2BD9AFEE091E47FD` | MATCH |
| `.gitignore` | `B19A3092017308583773F0A7D04EF355EB701CB539CDDB575062C7F6D33AA70A` | MATCH |
| `.gitattributes` | `2B7B52570898D8A2B5764510BFB187E79D3D9F6FD384C6330CCBD5508E1C7371` | MATCH (vs WF7) |
| `apps/getxobelaeskola-web/src/lib/supabase/env-validation.mjs` | `7882DB2354C3DD8C05ABE7EF32DFB8ABC52CD74C647EE4E1415CF3708A0A8E0A` | MATCH (vs WF7) |

---

## 3. Inventario, Semántica Compose y Secretos/Capas (Fases 3, 4 y 7)

- **Build inputs:** Todos los inputs de `web-develop` (`package.json`, `package-lock.json`, `apps/getxobelaeskola-web/**`, `Dockerfile.develop`, `docker-compose.develop.yml`) están versionados en Git; sin `.gitmodules` ni Git LFS.
- **Variables:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL` llegan vía `build.args` (públicas, embebidas en bundle Next.js). `SUPABASE_SERVICE_ROLE_KEY` y secretos runtime llegan vía `env_file: .env` (symlink a `../.env.develop`).
- **Semántica Compose:** `env_file: .env` inyecta variables al contenedor pero no sustituye la interpolación `${VAR}` de `build.args`; `--env-file` aporta interpolación CLI pero no reemplaza `env_file:` del servicio.
- **Capas Docker:** `Dockerfile.develop` ejecuta `COPY . .` (L18) antes de `rm -f .env*` (L38). Borrar en una capa posterior no elimina bytes de capas anteriores; `.dockerignore` es la frontera crítica.

---

## 4. Comparación de Arquitecturas y Diseño Recomendado (Fases 6 y 8)

| Criterio (0.0–10.0) | `git archive` | Worktree detached efímero | Allowlist | Checkout + detección |
| :--- | :---: | :---: | :---: | :---: |
| Determinismo | 10.0 | 10.0 | 8.0 | 5.0 |
| Aislamiento | 10.0 | 10.0 | 9.0 | 4.0 |
| Seguridad de secretos | 9.5 | 9.5 | 9.0 | 5.5 |
| Compatibilidad Compose | 7.0 | 9.0 | 6.0 | 9.5 |
| Complejidad | 7.5 | 8.5 | 4.0 | 9.0 |
| Mantenibilidad | 8.0 | 9.0 | 3.5 | 8.5 |
| Fiabilidad de cleanup | 9.0 | 9.0 | 8.5 | 10.0 |

**Arquitectura recomendada (`DESIGN PROPOSAL — REQUIRES LATER RUNTIME VALIDATION`):**
Worktree detached efímero por ejecución (`git worktree add --detach "$WT_DIR" "$TARGET_SHA"`) + `--env-file "$DEV_ENV_FILE"` en Compose + `env_file` apuntando a ruta explícita o symlink `.env` excluido por `.dockerignore`, con limpieza limitada a `git worktree remove --force "$WT_DIR"` tras `up -d --build`.

---

## 5. Validaciones Locales (Fase 9)

| Comando | Exit Code | Resultado |
| :--- | :---: | :--- |
| Fixture `git worktree` en `%TEMP%\wf7r1_fixture` | `0` | `WT_FILES=.gitignore, app.txt, nested\mod.txt`, `CLEANUP_OK` |
| `python -c "import yaml; ..."` | `0` | `YAML_SYNTAX_OK` |
| `npx vitest run src/lib/supabase/env-validation.test.ts` | `0` | `1 passed (25 tests)` |
| Docker build / Compose / SSH / CI | `N/A` | `NOT RUN — OUT OF SCOPE` |
