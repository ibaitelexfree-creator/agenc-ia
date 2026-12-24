# MISSION 07C-WF6 — DETERMINISTIC BUILD CONTEXT AUDIT

**Repository:** `ibaitelexfree-creator/agenc-ia` (`C:\Users\User\Desktop\agenc-ia`)  
**Branch / HEAD:** `develop` @ `a2e5abbd4d526eb1f9355a23d545135593c76a76`  
**Previous Mission:** `MISSION_07C-WF5` (`WF5 PARTIAL — BUILD-CONTEXT OR INFRASTRUCTURE BLOCKERS REMAIN`)  
**WF6 Decision:** **WF6 DESIGN ONLY — IMPLEMENTATION BLOCKED BY UNRESOLVED BUILD REQUIREMENTS**

---

## 1. Mission Scope & Safety Boundaries

WF6 evaluated `git archive` vs. detached `git worktree` for a deterministic Docker build context, inventoried build inputs, proved worktree file-selection using a dummy fixture, and evaluated `.env.develop` handling. No `git commit`, `git push`, `workflow_dispatch`, SSH, VPS, Docker runtime, database, or N8n/PostgreSQL/Redis/Traefik operation was performed. No repository files were modified.

---

## 2. Baseline Hashes (WF6)

| File | SHA-256 |
| :--- | :--- |
| `.github/workflows/deploy-develop.yml` | `C879A5034042AFB19E3C9C730221DCAD3574522944FAD1C824D76470196698CD` |
| `docker-compose.develop.yml` | `3FCB638319C7F8C22A98302C3DA62E39C793088F1FD8A34009600A3CC9DB535D` |
| `docker-compose.yml` | `0607664A0D66815DD8212110EB9BAE2011C22AE88E67BDBD2452EF8A5655CC7D` |
| `Dockerfile.develop` | `EB33D6D890B578D1131BBF51D43D6FD46EDBA2BB5F94DE4D97F85AE4B3E2C420` |
| `.dockerignore` | `34A91923BDDAA6CA736C42C7E1F4041E2209EFE6076BB2FA2BD9AFEE091E47FD` |
| `.gitignore` | `B19A3092017308583773F0A7D04EF355EB701CB539CDDB575062C7F6D33AA70A` |

---

## 3. Workstream A — Build-Input Inventory

| Input / Category | Tracked by Git? | Required at Build? | Source / Path | Risk or Handling |
| :--- | :--- | :--- | :--- | :--- |
| Root & app manifests | Yes | Yes | `package.json`, `package-lock.json`, `apps/getxobelaeskola-web/package.json` | Copied in Stage 1 (`deps`) & Stage 2 (`builder`) |
| Application source & assets | Yes | Yes | `apps/getxobelaeskola-web/src/**`, `public/**`, `messages/**` | Copied via `COPY . .` in `Dockerfile.develop` |
| Compose & Dockerfile | Yes | Yes | `docker-compose.develop.yml`, `Dockerfile.develop` | Build definition |
| Submodules (`.gitmodules`) | N/A | No | Not present (`Test-Path .gitmodules` = `False`) | No submodule risk |
| Git LFS (`.gitattributes`) | Yes | No | `.gitattributes` has only `eol=lf` rules; no `filter=lfs` | No LFS risk |
| Public build args | No | Yes | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL` | Supplied by Compose from `../.env.develop` |
| Runtime secrets | No | No | `../.env.develop` (`.env` symlink) | Must stay outside image layers; `.dockerignore` excludes `.env*` |

---

## 4. Workstream B — `git archive` vs. Detached `git worktree`

| Criterion | `git archive` | Detached `git worktree` | Evidence / Caveat |
| :--- | :--- | :--- | :--- |
| Exact SHA reproducibility | 10.0 | 10.0 | Both materialize exact `$TARGET_SHA` |
| Excludes ignored/untracked files | 10.0 | 10.0 | Verified in dummy fixture for worktree |
| Submodule support | N/A (not used) | N/A (not used) | `.gitmodules` absent |
| Git LFS support | N/A (not used) | N/A (not used) | No `filter=lfs` in `.gitattributes` |
| Compose relative-path compatibility | 7.0 | 9.0 | Both require `.env` beside `docker-compose.develop.yml` or `--env-file` |
| Build-input completeness | 9.5 | 9.5 | All tracked inputs included |
| Safe cleanup | 9.0 | 9.0 | `rm -rf` temp dir / `git worktree remove` |
| Workflow complexity | 7.5 | 8.5 | Worktree integrates natively with Git |
| Fail-closed behavior | 9.0 | 9.0 | Both fail closed on non-zero exit |

**Selected Strategy:** Detached `git worktree` (Option B), **DESIGN ONLY** — not implemented in WF6 because `docker-compose.develop.yml` expects `env_file: - .env` beside the Compose file, which cannot be resolved cleanly from an arbitrary `mktemp -d` worktree without either symlinking `.env` into the worktree or updating `docker-compose.develop.yml` (prohibited in WF6).

---

## 5. Workstream C — Dummy Fixture Proof

- **Fixture:** Created in `%TEMP%\wf6_dummy_fixture` with tracked `src.txt`, `nested/app.txt`, `.gitignore`, plus untracked `untracked.txt` and ignored `secret.ignored`, `.env`, `dummy.key`, `dist/out.js`.
- **Result:** `git worktree add --detach` produced `WT_FILES=.gitignore, src.txt, nested\app.txt`. All untracked, ignored, and secret-shaped dummy files were excluded.

---

## 6. Workstream D–G — `.env.develop`, Workflow & Validations

- **`.env.develop`:** Must remain outside the Docker build context. Moving Compose execution to a temporary worktree requires either `--env-file` + updating `docker-compose.develop.yml` `env_file`, or a controlled symlink excluded by `.dockerignore`.
- **Existing Protections:** `security-gate` (`needs: [security-gate]`), `AUTHORIZED_SHA="a2e5abbd4d526eb1f9355a23d545135593c76a76"`, detached checkout, `cancel-in-progress: false`, and full 40-char SHA action pinning all verified locally.
- **Local Validations:**
  - `python -c "import yaml; ..."` → Exit code `0` (`YAML_SYNTAX_OK`)
  - `npx vitest run src/lib/supabase/env-validation.test.ts` → Exit code `0` (`1 passed (25 tests)`)

---

## 7. Readiness & Risk Matrices

| Area | Local Evidence | Remote Evidence | Status | Required Next Action |
| :--- | :--- | :--- | :--- | :--- |
| Build-Input Inventory | No submodules/LFS; all inputs tracked | Host `$DEV_DIR` unverified | PASS — LOCALLY VERIFIED | Approve worktree + `.env` design |
| Dummy Fixture Proof | Worktree excluded all dummy ignored/untracked files | N/A | PASS — LOCALLY VERIFIED | N/A |
| Workflow & Concurrency | `cancel-in-progress: false`, SHA pinned | Not run | PASS — LOCALLY VERIFIED | Human approval |
| SSH (`76.13.52.6:22`) | Not tested | `i/o timeout` unresolved | BLOCKED | Operator firewall/SSH check |
| Traefik Network | `n8n_default` shared locally | Live VPS topology unknown | PARTIAL — REMOTE VERIFICATION REQUIRED | Inspect VPS & migrate to `traefik_proxy` |

| Risk | Severity | Evidence | Impact | Required Approval |
| :--- | :--- | :--- | :--- | :--- |
| `76.13.52.6:22: i/o timeout` | Critical | Prior run failure | Blocks all SSH deployments | Infrastructure Operator |
| Shared `n8n_default` | High | Compose files | `web-develop` shares network with prod & N8n | Infrastructure Architect |
| Ignored files in `COPY . .` | Medium | `Dockerfile.develop` L18 | Non-`.dockerignore`d ignored files enter build context | Tech Lead |
