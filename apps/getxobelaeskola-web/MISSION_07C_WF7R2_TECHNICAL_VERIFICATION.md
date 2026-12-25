# MISSION 07C-WF7-R2 — TECHNICAL VERIFICATION

**Decisión:** **WF7-R2 PARTIAL**  
**Repositorio:** `ibaitelexfree-creator/agenc-ia` (`C:\Users\User\Desktop\agenc-ia`)  
**Rama / HEAD autorizado:** `develop` @ `814bdd41232830c5a4e7b12b59f15593224b3679`

---

## 1. Fase 0 — Identidad y Hashes SHA-256

Todos los hashes coinciden (`MATCH`) con WF7-R1:
- `.github/workflows/deploy-develop.yml`: `C879A5034042AFB19E3C9C730221DCAD3574522944FAD1C824D76470196698CD`
- `docker-compose.develop.yml`: `3FCB638319C7F8C22A98302C3DA62E39C793088F1FD8A34009600A3CC9DB535D`
- `docker-compose.yml`: `0607664A0D66815DD8212110EB9BAE2011C22AE88E67BDBD2452EF8A5655CC7D`
- `Dockerfile.develop`: `EB33D6D890B578D1131BBF51D43D6FD46EDBA2BB5F94DE4D97F85AE4B3E2C420`
- `.dockerignore`: `34A91923BDDAA6CA736C42C7E1F4041E2209EFE6076BB2FA2BD9AFEE091E47FD`
- `.gitignore`: `B19A3092017308583773F0A7D04EF355EB701CB539CDDB575062C7F6D33AA70A`
- `.gitattributes`: `2B7B52570898D8A2B5764510BFB187E79D3D9F6FD384C6330CCBD5508E1C7371`
- `apps/getxobelaeskola-web/src/lib/supabase/env-validation.mjs`: `7882DB2354C3DD8C05ABE7EF32DFB8ABC52CD74C647EE4E1415CF3708A0A8E0A`

---

## 2. Fase 1 — Evidencia WF7-R1 y Discrepancia WF6

- **WF7-R1:** Fases 0, 1, 2, 5 y 9 respaldadas por comandos reales (`git rev-parse`, `Get-FileHash`, fixture `%TEMP%\wf7r1_fixture`, `yaml.safe_load`, `vitest`); Fases 3, 4, 6, 7 y 8 basadas en análisis estático e informes previos.
- **Exit code 1 de WF6:** Clasificado como **`REPRODUCED IN FIXTURE`**. `git worktree add --detach` y las aserciones pasaron; `Remove-Item -Recurse -Force $tmp` devolvió `1` porque PowerShell seguía dentro de `$tmp\repo`.

---

## 3. Fases 2–5 — Inventario Compose, Variables, Rutas y Capas

- **`web-develop` (`docker-compose.develop.yml`):** `build.context: .`, `build.dockerfile: Dockerfile.develop`, `env_file: .env`, `networks: [n8n_default]`, `expose: ["3000"]`.
- **Variables:**
  - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`: `build.args` (interpolación Compose `${VAR:?...}`) + `ARG`/`ENV` en `Dockerfile.develop` (públicas, embebidas en bundle Next.js).
  - `SUPABASE_SERVICE_ROLE_KEY`: secreto runtime inyectado vía `env_file: .env` (nunca en `build.args`).
- **`.env` y rutas:** En local `.env` no existe (`Test-Path .env = False`). En VPS, `deploy-develop.yml` crea `ln -sf ../.env.develop .env`.
- **Capas:** `Dockerfile.develop` ejecuta `COPY . .` (L18) antes de `rm -f .env*` (L38). `.dockerignore` excluye `.env` y `.env.*` (preservando `*.example`), siendo la frontera crítica.

---

## 4. Fases 6–8 — Revisión Crítica del Diseño, Riesgos y Plan

- **Diseño `worktree detached efímero + --env-file`:** **`UNVERIFIED — REQUIRES LATER AUTHORIZED RUNTIME TEST`**. El worktree garantiza ausencia de `untracked`/`ignored`, pero mover Compose a un directorio temporal rompe `../.env.develop` y `env_file: .env` salvo que se pase `--env-file` y se ajuste `env_file` o se cree un symlink `.env` excluido por `.dockerignore`.
- **Riesgos principales:** `76.13.52.6:22: i/o timeout` (Crítico), red `n8n_default` compartida con producción y N8n (Alto), archivos `ignored` no excluidos por `.dockerignore` en `COPY . .` (Medio).
- **Plan por etapas:** (1) Validaciones estáticas locales → (2) Compose local aislado → (3) CI (`security-gate`) → (4) SSH/Tailscale y VPS DEVELOP → (5) Despliegue DEVELOP.

---

## 5. Fase 9 — Validaciones Ejecutadas

| Comando | Exit Code | Resultado |
| :--- | :---: | :--- |
| `python -c "import yaml; ..."` | `0` | `YAML_SYNTAX_OK` |
| `npx vitest run src/lib/supabase/env-validation.test.ts` | `0` | `1 passed (25 tests)` |
| Docker / Compose / SSH / CI | `N/A` | `NOT RUN — OUT OF SCOPE` |
