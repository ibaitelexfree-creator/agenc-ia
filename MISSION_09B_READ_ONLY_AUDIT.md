# MISSION 09B — READ-ONLY AUDIT: TAILSCALE OIDC + OPENSSH CONNECTIVITY

**Repository:** `ibaitelexfree-creator/agenc-ia`  
**Branch:** `develop`  
**Target Workflow:** [deploy-develop.yml](file:///c:/Users/User/Desktop/agenc-ia/.github/workflows/deploy-develop.yml)  
**Audit Mode:** READ-ONLY AUDIT ONLY (no files modified, no commits, no pushes, no workflow runs, no VPS changes).

---

## 1. Current Workflow Inspection (`deploy-develop.yml`)

### 1.1 Triggers and Permissions
- **Triggers (`on:`):**
  - `push` to `branches: [develop]` filtered by `paths`:
    - `apps/getxobelaeskola-web/**`
    - `Dockerfile`
    - `Dockerfile.develop`
    - `docker-compose.develop.yml`
    - `.github/workflows/deploy-develop.yml`
  - `workflow_dispatch` with required `commit_sha` string input (defaulting to `a2e5abbd4d526eb1f9355a23d545135593c76a76`).
- **Permissions (`permissions:`):**
  - `id-token: write` (present at workflow level — required for GitHub OIDC JWT minting)
  - `contents: read`
- **Concurrency (`concurrency:`):**
  - `group: deploy-develop`
  - `cancel-in-progress: false`

### 1.2 Existing SSH Authentication Method
- **Network Layer:** `tailscale/github-action@v4` (lines 83–88) connects the GitHub runner (`tag:ci`) to the tailnet using OIDC (`oauth-client-id` + `audience`). Tailscale SSH is disabled; conventional OpenSSH is used over the Tailscale network.
- **SSH Client:** Native `ssh` (OpenSSH) in `deploy` job (lines 97–115), writing `VPS_SSH_KEY` to a temporary `0600` file (`$TMP_DIR/id_key`) inside a `0700` temp directory with `trap 'rm -rf "$TMP_DIR"' EXIT`.
- **SSH Options:**
  - `-i "$TMP_DIR/id_key"`
  - `-o IdentitiesOnly=yes`
  - `-o StrictHostKeyChecking=yes`
  - `-o UserKnownHostsFile="$TMP_DIR/known_hosts"`
  - `-o ConnectTimeout=30`, `-o ServerAliveInterval=30`, `-o ServerAliveCountMax=60`

### 1.3 Existing Deployment Commands and Side Effects
Once connected via `ssh "${VPS_USER}@${VPS_HOST}"`, the remote `bash -s` script (lines 115–232) performs:
1. Validates `TARGET_SHA` against hardcoded `AUTHORIZED_SHA` (`a2e5abbd4d526eb1f9355a23d545135593c76a76`).
2. Checks `DEV_DIR="$(dirname "$REF_APP_DIR")/getxo-develop"` exists and has a clean `git status`.
3. Runs `git fetch origin develop`, verifies `TARGET_SHA` is an ancestor of `origin/develop`, and checks out `TARGET_SHA` detached.
4. Enforces strict `.env` isolation (`../.env.develop` must be a regular, non-empty, non-symlink file; symlinks `.env -> ../.env.develop`).
5. Validates `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, and `SUPABASE_SERVICE_ROLE_KEY` via `env-validation.mjs` (using `node` or `node:22-alpine` Docker container).
6. Executes `docker compose -p getxo-develop -f docker-compose.develop.yml up -d --build web-develop`.

### 1.4 All Current References to VPS-Related Secrets and Variables
| Reference in `deploy-develop.yml` | Line | Type Used | Expected / Known Configuration | Status |
| :--- | :--- | :--- | :--- | :--- |
| `${{ secrets.TS_OAUTH_CLIENT_ID }}` | 86 | Environment Secret | Environment Secret `TS_OAUTH_CLIENT_ID` | **Aligned** |
| `${{ vars.TS_AUDIENCE }}` | 87 | **Environment Variable (`vars`)** | **Environment Secret `TS_AUDIENCE`** | **MISMATCH** |
| `${{ vars.VPS_TAILSCALE_HOST }}` | 93 | Environment Variable (`vars`) | `VPS_TAILSCALE_HOST=100.101.178.57` | **Aligned** |
| `${{ secrets.VPS_USER }}` | 94 | Environment Secret | SSH username on VPS | **Aligned** |
| `${{ secrets.VPS_SSH_KEY }}` | 95 | Environment Secret | Dedicated SSH private key | **Aligned** |
| `${{ secrets.VPS_APP_DIR }}` | 96 | Environment Secret | Reference app directory path | **Aligned** |

---

## 2. SSH Authentication Mechanism & `VPS_SSH_KEY`

- **Tailscale OIDC does NOT authenticate the SSH user:** Because Tailscale SSH is disabled, OIDC only authenticates the GitHub runner node (`tag:ci`) to the Tailscale tailnet.
- **Conventional OpenSSH Key Required:** `VPS_SSH_KEY` (Environment Secret in `develop`) is **required** for native OpenSSH authentication to `${VPS_USER}@${VPS_HOST}`.
- **Existing Usage:** `VPS_SSH_KEY` is already referenced in both [deploy-develop.yml](file:///c:/Users/User/Desktop/agenc-ia/.github/workflows/deploy-develop.yml#L95) and [deploy-getxobelaeskola.yml](file:///c:/Users/User/Desktop/agenc-ia/.github/workflows/deploy-getxobelaeskola.yml#L64). No private key contents were accessed or printed.

---

## 3. Verification Against Official `tailscale/github-action@v4` Documentation

Official `tailscale/github-action@v4` Workload Identity Federation (OIDC) requirements:
1. **`permissions: id-token: write`**: **Present** at workflow level (line 21).
2. **`oauth-client-id`**: **Present** (`${{ secrets.TS_OAUTH_CLIENT_ID }}`, line 86).
3. **`audience`**: **Present, but misconfigured source** — `deploy-develop.yml` uses `${{ vars.TS_AUDIENCE }}` (line 87), whereas the known configuration specifies `TS_AUDIENCE` as an **Environment Secret** (`${{ secrets.TS_AUDIENCE }}`). If `TS_AUDIENCE` is stored as a secret, `vars.TS_AUDIENCE` will evaluate to empty string and OIDC authentication will fail.
4. **`tags`**: **Present** (`tags: tag:ci`, line 88). Matches `tag:ci` and is required for OIDC/OAuth clients.
5. **Tailscale ACL / Trust Credential**: Must have OIDC Trust Credential with subject `repo:ibaitelexfree-creator/agenc-ia:environment:develop` and `auth_keys` write scope, plus `tagOwners` allowing `tag:ci` and ACL rule allowing `tag:ci` → `tag:vps-develop:22`.

---

## 4. OpenSSH Host-Key Verification

- **Current Implementation (line 104):**
  ```bash
  printf '%s ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAILEFZwqzEGg2fO/gYcFFqyUYxfA58jFTt3seud3OWfXB\n' "$VPS_HOST" > "$TMP_DIR/known_hosts"
  ```
  Combined with `-o StrictHostKeyChecking=yes` and `-o UserKnownHostsFile="$TMP_DIR/known_hosts"`.
- **Verification Status:** **UNVERIFIED.** The public key `AAAAC3NzaC1lZDI1NTE5AAAAILEFZwqzEGg2fO/gYcFFqyUYxfA58jFTt3seud3OWfXB` is hardcoded in `deploy-develop.yml`, but its origin/verification against the live `100.101.178.57` VPS could not be confirmed in this read-only audit.
- **Recommendation:**
  - Keep `-o StrictHostKeyChecking=yes` (never use `StrictHostKeyChecking=no`).
  - Before trusting the hardcoded key, verify the actual ED25519 host key on the VPS (`ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` or `ssh-keyscan -t ed25519 100.101.178.57` from a trusted Tailscale node) and confirm it matches `AAAAC3NzaC1lZDI1NTE5AAAAILEFZwqzEGg2fO/gYcFFqyUYxfA58jFTt3seud3OWfXB`.

---

## 5. Safest Connectivity Test (No Deployment Side Effects)

To test Tailscale OIDC + OpenSSH authentication without executing Git, Docker, or deployment commands:
- Run `tailscale status` (or `tailscale ping --c 1 100.101.178.57`) after `tailscale/github-action@v4`.
- Run `ssh` with `-o BatchMode=yes`, `-o StrictHostKeyChecking=yes`, `-o UserKnownHostsFile="$TMP_DIR/known_hosts"`, `-o IdentitiesOnly=yes`, `-i "$TMP_DIR/id_key"` executing a harmless read-only command such as `true` or `uname -n`:
  ```bash
  ssh -i "$TMP_DIR/id_key" \
    -o BatchMode=yes \
    -o IdentitiesOnly=yes \
    -o StrictHostKeyChecking=yes \
    -o UserKnownHostsFile="$TMP_DIR/known_hosts" \
    -o ConnectTimeout=15 \
    "${VPS_USER}@${VPS_HOST}" "true"
  ```
- This verifies: (1) Tailscale OIDC token exchange, (2) Tailscale ACLs (`tag:ci` → `tag:vps-develop:22`), (3) OpenSSH host-key verification, and (4) `VPS_SSH_KEY` authentication — with zero VPS state changes and zero secret exposure.

---

## 6. Workflow Concurrency Risks & Separate Test Workflow Recommendation

- **Concurrency Risk:** `deploy-develop.yml` uses `concurrency: group: deploy-develop, cancel-in-progress: false`. Running connectivity tests inside `deploy-develop.yml` risks queuing behind or blocking actual deployments, or accidentally triggering the deployment script.
- **Recommendation:** Create a separate, manual-only (`workflow_dispatch`) non-deployment connectivity test workflow (e.g., `.github/workflows/test-tailscale-ssh-develop.yml`) with:
  - `environment: develop`
  - `permissions: id-token: write, contents: read`
  - `concurrency: group: test-tailscale-ssh-develop, cancel-in-progress: true`
  - Only `tailscale/github-action@v4` + `tailscale status` + `ssh ... "true"`.
  - *(Not created during this read-only audit.)*
