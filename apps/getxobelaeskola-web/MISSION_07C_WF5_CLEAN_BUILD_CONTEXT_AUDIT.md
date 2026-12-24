# MISSION 07C-WF5 — CLEAN BUILD CONTEXT AUDIT

**Repository:** `ibaitelexfree-creator/agenc-ia` (`C:\Users\User\Desktop\agenc-ia`)  
**Branch / HEAD:** `develop` @ `a2e5abbd4d526eb1f9355a23d545135593c76a76`  
**Previous Mission:** `MISSION_07C-WF4` (`WF4 PARTIAL — INFRASTRUCTURE OR BUILD-CONTEXT BLOCKERS REMAIN`)  
**WF5 Decision:** **WF5 PARTIAL — BUILD-CONTEXT OR INFRASTRUCTURE BLOCKERS REMAIN**

---

## 1. Mission Scope & Safety Boundaries

WF5 evaluated deterministic Docker build-context options, workflow integration, concurrency (`cancel-in-progress: false`), and future operator procedures. No `git commit`, `git push`, `workflow_dispatch`, SSH, VPS, Docker runtime, database, or N8n/PostgreSQL/Redis/Traefik operation was performed. No files were modified in WF5.

---

## 2. Baseline Hashes (WF5)

| File | SHA-256 |
| :--- | :--- |
| `.github/workflows/deploy-develop.yml` | `C879A5034042AFB19E3C9C730221DCAD3574522944FAD1C824D76470196698CD` |
| `docker-compose.develop.yml` | `3FCB638319C7F8C22A98302C3DA62E39C793088F1FD8A34009600A3CC9DB535D` |
| `docker-compose.yml` | `0607664A0D66815DD8212110EB9BAE2011C22AE88E67BDBD2452EF8A5655CC7D` |
| `Dockerfile.develop` | `EB33D6D890B578D1131BBF51D43D6FD46EDBA2BB5F94DE4D97F85AE4B3E2C420` |
| `.dockerignore` | `34A91923BDDAA6CA736C42C7E1F4041E2209EFE6076BB2FA2BD9AFEE091E47FD` |
| `.gitignore` | `B19A3092017308583773F0A7D04EF355EB701CB539CDDB575062C7F6D33AA70A` |

---

## 3. Workstream A — Deterministic Build Context & Ignored Files

- **Compose & Dockerfile:** `docker-compose.develop.yml` builds `web-develop` with `context: .` and `dockerfile: Dockerfile.develop`. Stage 2 (`builder`) executes `COPY . .` (line 18) before `rm -f .env*` (line 38). Deleting files in a later `RUN` layer does **not** remove their bytes from the earlier `COPY . .` layer.
- **`.gitignore` vs `.dockerignore`:** `.dockerignore` excludes `.env*` (preserving `*.example`), `node_modules`, `.next`, `*.sqlite*`, `*.pem`/`*.key`, `backups/`, `logs/`, `tmp/`, `.n8n_local/`, `.venv/`. However, `git status --porcelain --untracked-files=all` does not report `.gitignore`d files, so any `.gitignore`d file not in `.dockerignore` (e.g., `*_debug.json`, `mapping_data.json`, `*.ps1`, `orchestration/*.err`) can still enter the Docker build context on the VPS.
- **Options Evaluated:**
  - *Option A (`git archive`)*: Deterministic, excludes ignored/untracked files, but requires verifying no untracked build inputs or LFS/submodules are needed.
  - *Option B (Detached clean `git worktree`)*: Creates an isolated worktree at `$TARGET_SHA` without touching `$DEV_DIR`; safest for Compose relative paths once `.env` symlink is handled.
  - *Option C (Explicit allowlist)*: High maintenance risk.
  - *Option D (Pre-build ignored-file audit)*: Detection only; weaker than constructing a clean context.
- **Decision:** **DESIGN ONLY — MORE EVIDENCE REQUIRED** (Option B recommended for future approved implementation).

---

## 4. Workstream B & C — Workflow & Concurrency

- `security-gate` and `deploy` both validate `TARGET_SHA` against `a2e5abbd4d526eb1f9355a23d545135593c76a76`.
- `deploy` depends on `security-gate` (`needs: [security-gate]`) with no bypasses; all actions are pinned to full 40-char SHAs.
- `concurrency: group: deploy-develop, cancel-in-progress: false` (WF4 fix) prevents active deployments from being cancelled mid-flight while retaining at most one pending run.

---

## 5. Workstream D — Future Infrastructure Operator Plan

1. **SSH (`76.13.52.6:22: i/o timeout`):** Verify VPS status, provider firewall, host firewall, `sshd` socket, secrets, runner IP policy/bastion, and `fail2ban`.
2. **Private Checkout (`$DEV_DIR`):** Provision `$(dirname "$VPS_APP_DIR")/getxo-develop` with a dedicated read-only deploy key, strict host-key verification, and detached checkout at `a2e5abbd4d526eb1f9355a23d545135593c76a76`.
3. **Environment (`../.env.develop`):** Regular, non-empty, non-symlink file with isolated DEVELOP Supabase ref and `https://develop.controlmanager.cloud`.
4. **Traefik Network:** Inspect live `n8n_default` topology, create `traefik_proxy`, attach Traefik and `web-develop`, verify TLS/routing, then remove `web-develop` from `n8n_default`.

---

## 6. Local Validation Commands & Exit Codes

| Command | Exit Code | Result |
| :--- | :--- | :--- |
| `python -c "import yaml; [yaml.safe_load(open(f, encoding='utf-8')) for f in ['.github/workflows/deploy-develop.yml', 'docker-compose.develop.yml', 'docker-compose.yml']]; print('YAML_SYNTAX_OK')"` | `0` | `YAML_SYNTAX_OK` |
| `npx vitest run src/lib/supabase/env-validation.test.ts` | `0` | `1 passed (25 tests)` |

---

## 7. Readiness & Risk Matrices

| Area | Local Evidence | Remote Evidence | Status | Required Next Action |
| :--- | :--- | :--- | :--- | :--- |
| Workflow & Concurrency | Verified (`cancel-in-progress: false`) | Not run | PASS — LOCALLY VERIFIED | Human approval |
| Env Validation | 25/25 Vitest tests pass | Not run on VPS | PASS — LOCALLY VERIFIED | Provision `../.env.develop` |
| Build Context | `COPY . .` + `.dockerignore` | Host `$DEV_DIR` unverified | PARTIAL — REMOTE VERIFICATION REQUIRED | Approve Option B worktree or `.dockerignore` update |
| SSH (`76.13.52.6:22`) | Not tested | `i/o timeout` unresolved | BLOCKED | Operator firewall/SSH check |
| Traefik Network | `n8n_default` shared locally | Live VPS topology unknown | PARTIAL — REMOTE VERIFICATION REQUIRED | Inspect VPS & migrate to `traefik_proxy` |

| Risk | Severity | Evidence | Impact | Required Approval |
| :--- | :--- | :--- | :--- | :--- |
| `76.13.52.6:22: i/o timeout` | Critical | Prior run failure | Blocks all SSH deployments | Infrastructure Operator |
| Shared `n8n_default` | High | Compose files | `web-develop` shares network with prod & N8n | Infrastructure Architect |
| Ignored files in `COPY . .` | Medium | `Dockerfile.develop` L18 | Non-`.dockerignore`d ignored files enter build context | Tech Lead |
