# MISSION 09A — SECURE CONFIGURATION HANDOFF

**Target:** Getxo Bela Eskola — `develop` ONLY  
**VPS:** `srv1368175` (`srv1368175.hstgr.cloud`)  
**Branch:** `develop`  
**HEAD:** `a2e5abbd4d526eb1f93554a23d545135593c76a76`  
**Status:** READY FOR OWNER CREDENTIAL CONFIGURATION (NO DEPLOYMENT EXECUTED)

---

## 1. CHANGES ALREADY MADE

1. **VPS Tailscale Installation (`srv1368175`):**
   - Installed Tailscale `1.106.6` via official APT repository (`pkgs.tailscale.com/stable/ubuntu noble`).
   - `tailscaled.service` enabled; no Docker containers or application services were restarted.
   - Public SSH (`22/tcp`) and `ufw` firewall rules (`22/tcp`, `80/tcp`, `443/tcp`) were **not** modified.
2. **Workflow Backup:**
   - Backed up pre-edit `.github/workflows/deploy-develop.yml` to `C:\Users\User\.gemini\antigravity\brain\5d0f4c24-eb36-4395-af68-6c71de81cbf2\scratch\deploy-develop.yml.bak`.
3. **Workflow Modification (`.github/workflows/deploy-develop.yml`):**
   - Added `permissions: id-token: write` and `contents: read`.
   - Added `tailscale/github-action@v4` step with `oauth-client-id: ${{ secrets.TS_OAUTH_CLIENT_ID }}`, `audience: ${{ vars.TS_AUDIENCE }}`, and `tags: tag:ci`.
   - Replaced `appleboy/ssh-action` with native OpenSSH (`ssh`) using `mktemp -d`, `chmod 600` key/known_hosts, `trap 'rm -rf "$TMP_DIR"' EXIT`, and `StrictHostKeyChecking=yes` pinned to `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAILEFZwqzEGg2fO/gYcFFqyUYxfA58jFTt3seud3OWfXB`.
   - Preserved all original `getxo-develop` deployment commands, `../.env.develop` isolation checks, and `docker compose -p getxo-develop -f docker-compose.develop.yml up -d --build web-develop`.

---

## 2. OWNER ACTIONS REQUIRED (SECURE INTERFACES ONLY)

> **Security Rule:** Do NOT paste auth keys, API keys, tokens, or SSH private keys into chat. Perform these steps directly in the Tailscale Admin Console, GitHub Settings, and your VPS SSH session.

### A. Tailscale Admin Console — Tag Owners & ACLs (Least Privilege)
In **Tailscale Admin Console → Access Controls**, merge (do **not** blindly overwrite existing rules):

```json
{
  "tagOwners": {
    "tag:vps-develop": ["autogroup:admin"],
    "tag:ci": ["autogroup:admin"]
  },
  "acls": [
    {
      "action": "accept",
      "src": ["tag:ci"],
      "dst": ["tag:vps-develop:22"]
    }
  ]
}
```

### B. Tailscale Admin Console — GitHub OIDC Workload Identity Federation
In **Tailscale Admin Console → Settings → Trust credentials (Federated Identities)**:
1. Create a new **Federated Identity** (GitHub Actions OIDC):
   - **Issuer:** `https://token.actions.githubusercontent.com`
   - **Repository:** `ibaitelexfree-creator/agenc-ia`
   - **Environment:** `develop`
   - **Assigned Tag:** `tag:ci`
2. Record the generated:
   - **Client ID** → `TS_OAUTH_CLIENT_ID`
   - **Audience** → `TS_AUDIENCE`

### C. VPS Registration (`srv1368175`)
1. Generate a **single-use, non-ephemeral** auth key in Tailscale Admin Console with tag `tag:vps-develop`.
2. In your secure VPS SSH session (`ssh vps`), run:
   ```bash
   tailscale up --authkey="<SINGLE_USE_AUTH_KEY>" --advertise-tags="tag:vps-develop" --ssh=false --accept-routes=false
   ```
3. Verify registration (no secrets printed):
   ```bash
   tailscale status
   tailscale ip -4
   ```
   Confirm `srv1368175` shows `tag:vps-develop` and record its Tailscale IP or MagicDNS hostname as `VPS_TAILSCALE_HOST`.

### D. GitHub Environment `develop` Configuration
In **GitHub → `ibaitelexfree-creator/agenc-ia` → Settings → Environments → `develop`**:
- Add **Environment Secret**:
  - `TS_OAUTH_CLIENT_ID` = `<Tailscale OIDC Client ID>`
- Add **Environment Variables**:
  - `TS_AUDIENCE` = `<Tailscale OIDC Audience>`
  - `VPS_TAILSCALE_HOST` = `<VPS Tailscale IP or MagicDNS hostname>`
- Preserve existing secrets (`VPS_USER`, `VPS_SSH_KEY`, `VPS_APP_DIR`).
- *(Optional)* Locally refresh `gh` CLI if needed: `gh auth refresh -h github.com`.

---

## 3. NON-DEPLOYING CONNECTIVITY TEST (STAGE F)

Once Sections A–D are complete, run a dedicated non-deploying connectivity test workflow (or `workflow_dispatch` test) that executes **only**:
- `tailscale/github-action@v4` (OIDC auth + `tag:ci`)
- `nc -vz "${VPS_TAILSCALE_HOST}" 22` (TCP/22 reachability)
- Native `ssh` with pinned `known_hosts` running read-only `hostname && id && pwd`

**Note:** Triggering GitHub Actions on `develop` requires committing and pushing `.github/workflows/deploy-develop.yml` (or a test workflow), which is **not** authorized in Mission 09A.
