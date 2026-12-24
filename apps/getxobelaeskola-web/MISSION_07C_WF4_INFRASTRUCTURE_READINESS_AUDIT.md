# MISSION 07C-WF4 — INFRASTRUCTURE READINESS AUDIT

**Repository:** `ibaitelexfree-creator/agenc-ia` (`C:\Users\User\Desktop\agenc-ia`)  
**Branch / HEAD:** `develop` @ `a2e5abbd4d526eb1f9355a23d545135593c76a76`  
**Previous Mission:** `MISSION_07C-WF3` (`WF3 PARTIAL — REMOTE/INFRASTRUCTURE BLOCKERS REMAIN`)  
**WF4 Decision:** **WF4 PARTIAL — INFRASTRUCTURE OR BUILD-CONTEXT BLOCKERS REMAIN**

---

## 1. Mission Scope & Safety Boundaries

This mission completed remaining local safeguards and infrastructure preparation for the DEVELOP deployment. No `git commit`, `git push`, `workflow_dispatch`, SSH connection, VPS modification, Docker runtime command, database operation, or N8n/PostgreSQL/Redis/Traefik change was performed. All pre-existing user modifications were preserved untouched.

---

## 2. Baseline & Post-Edit Hashes

| File | Pre-Edit SHA-256 | Post-Edit SHA-256 |
| :--- | :--- | :--- |
| `.github/workflows/deploy-develop.yml` | `802D864D562FE03E5F025E033A11031895647106D060B9FDCF608FC234E07BA1` | `C879A5034042AFB19E3C9C730221DCAD3574522944FAD1C824D76470196698CD` |
| `docker-compose.develop.yml` | `3FCB638319C7F8C22A98302C3DA62E39C793088F1FD8A34009600A3CC9DB535D` | Unchanged |
| `docker-compose.yml` | `0607664A0D66815DD8212110EB9BAE2011C22AE88E67BDBD2452EF8A5655CC7D` | Unchanged |
| `Dockerfile.develop` | `EB33D6D890B578D1131BBF51D43D6FD46EDBA2BB5F94DE4D97F85AE4B3E2C420` | Unchanged |
| `.dockerignore` | `34A91923BDDAA6CA736C42C7E1F4041E2209EFE6076BB2FA2BD9AFEE091E47FD` | Unchanged |

---

## 3. Workstream A–E Findings

### Workstream A — Docker Build-Context Safety & Ignored Files
- **Build Context:** `docker-compose.develop.yml` builds `web-develop` with `context: .` and `dockerfile: Dockerfile.develop`.
- **`.dockerignore` Coverage:** Excludes `.env`, `.env.*` (preserving `*.example`), `node_modules`, `.next`, `*.sqlite*`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.crt`, `backups/`, `logs/`, `tmp/`, `.n8n_local/`, `.venv/`, `.Jules`, `.jules_bases`.
- **`Dockerfile.develop` Layering:** Stage 2 (`builder`) executes `COPY . .` (line 18) and then `rm -f .env ...` (line 38). Deleting files in a `RUN` layer does **not** remove them from the earlier `COPY . .` layer; therefore, `.dockerignore` is the primary boundary preventing sensitive files from entering the image.
- **Limitation / Blocker:** `git status --porcelain --untracked-files=all` does not detect `.gitignore`d files on the VPS host. Any `.gitignore`d file not also listed in `.dockerignore` (e.g., `*_debug.json`, `mapping_data.json`, `orchestration/*.err`) would enter the Docker build context.
- **Fail-Closed Recommendation (Future):** Use a clean `git archive` / detached worktree export of `$TARGET_SHA` as the Docker build context, or add a pre-build check for unexpected ignored files (`git status --ignored --porcelain`) without printing sensitive filenames.

### Workstream B — Concurrency & Deployment Interruption Risk (Fixed)
- **Defect:** `.github/workflows/deploy-develop.yml` had `cancel-in-progress: true` under `concurrency: group: deploy-develop`, which could cancel an active `docker compose up -d --build` deployment mid-flight.
- **WF4 Edit Applied:** Changed `cancel-in-progress: true` to `cancel-in-progress: false` (line 25).
- **Behavior:** Serializes active deployments in `deploy-develop` so an in-progress deployment is never cancelled, while GitHub Actions retains at most one pending run.

### Workstream C — Traefik Proxy Network Separation Plan
- **Locally Verified:** `web-develop` (`docker-compose.develop.yml`) and `web`, `mission-control`, `orchestrator` (`docker-compose.yml`) all attach to `n8n_default` (`external: true`) with `traefik.docker.network=n8n_default`.
- **Unknown (Requires VPS Verification):** Live `n8n_default` containers, Traefik static/dynamic configuration, and N8n/PostgreSQL/Redis network attachments.
- **Conceptual Migration Plan:**
  1. Inspect live VPS networks and Traefik container.
  2. Create dedicated external network `traefik_proxy` and attach Traefik to it (keeping `n8n_default` attached).
  3. Update `docker-compose.develop.yml` to attach `web-develop` to `traefik_proxy` with `traefik.docker.network=traefik_proxy`.
  4. Verify `https://develop.controlmanager.cloud` routing.
  5. Remove `web-develop` from `n8n_default` only after verified cutover.
  6. **Rollback:** Revert `docker-compose.develop.yml` to `n8n_default` and re-run `up -d`.

### Workstream D — SSH/VPS Diagnostic & Private Checkout Procedure
- **SSH Diagnostic Sequence (`76.13.52.6:22: i/o timeout`):**
  1. Verify VPS provider status & instance health.
  2. Check provider cloud firewall / security-group rules for port 22.
  3. Check host firewall (`ufw` / `iptables` / `nftables`).
  4. Verify `sshd` service status and listening socket (`ss -tlnp | grep :22`).
  5. Verify `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, and `VPS_APP_DIR` secrets in GitHub.
  6. Evaluate GitHub Actions runner IP allowlisting or bastion/tailnet access (avoid `0.0.0.0/0` by default).
  7. Check `fail2ban` / rate limiting / network ACLs.
- **Private Checkout Provisioning (`$DEV_DIR`):**
  - Provision `DEV_DIR="$(dirname "$VPS_APP_DIR")/getxo-develop"` with a dedicated, read-only GitHub deploy key, strict host-key verification (`ssh-keyscan` + fingerprint check), `origin` set to `ibaitelexfree-creator/agenc-ia`, detached checkout at `a2e5abbd4d526eb1f9355a23d545135593c76a76`, and restrictive permissions (`0700`/`0600`).

### Workstream E — Workflow Review
- `security-gate` and `deploy` both validate `TARGET_SHA` against `a2e5abbd4d526eb1f9355a23d545135593c76a76`.
- All actions (`checkout`, `gitleaks-action`, `trivy-action`, `ssh-action`) are pinned to full 40-char SHAs.
- `deploy` has `needs: [security-gate]` with no bypasses.

---

## 4. Local Validation Commands & Exit Codes

| Command | Exit Code | Result |
| :--- | :--- | :--- |
| `python -c "import yaml; [yaml.safe_load(open(f, encoding='utf-8')) for f in ['.github/workflows/deploy-develop.yml', 'docker-compose.develop.yml', 'docker-compose.yml']]; print('YAML_SYNTAX_OK')"` | `0` | `YAML_SYNTAX_OK` |
| `npx vitest run src/lib/supabase/env-validation.test.ts` | `0` | `1 passed (25 tests)` |

---

## 5. Readiness & Risk Matrices

| Area | Local Evidence | Remote Evidence | Status | Required Next Action |
| :--- | :--- | :--- | :--- | :--- |
| Concurrency Policy | `cancel-in-progress: false` | Not run | PASS — LOCALLY VERIFIED | Human approval |
| Env Validation | 25/25 Vitest tests pass | Not run on VPS | PASS — LOCALLY VERIFIED | Provision `../.env.develop` |
| Build-Context / Ignored Files | `.dockerignore` + `COPY . .` | Host `$DEV_DIR` unverified | PARTIAL — REMOTE VERIFICATION REQUIRED | Ensure clean `$DEV_DIR` |
| SSH Connectivity (`76.13.52.6:22`) | Not tested | `i/o timeout` unresolved | BLOCKED | Operator firewall/SSH check |
| Network Separation | `n8n_default` shared locally | Live VPS topology unknown | PARTIAL — REMOTE VERIFICATION REQUIRED | Inspect VPS & migrate to `traefik_proxy` |

| Risk | Severity | Evidence | Impact | Required Approval |
| :--- | :--- | :--- | :--- | :--- |
| `76.13.52.6:22: i/o timeout` | Critical | Prior run failure | Blocks all SSH deployments | Infrastructure Operator |
| Shared `n8n_default` | High | Compose files | `web-develop` shares network with prod & N8n | Infrastructure Architect |
| Ignored files in `COPY . .` | Medium | `Dockerfile.develop` L18 | Non-`.dockerignore`d ignored files enter build context | Tech Lead |
