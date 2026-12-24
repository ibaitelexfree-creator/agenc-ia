# MISSION 09C — CONNECTIVITY TEST WORKFLOW

**Workflow File:** [test-tailscale-ssh-develop.yml](file:///c:/Users/User/Desktop/agenc-ia/.github/workflows/test-tailscale-ssh-develop.yml)  
**Trigger:** `workflow_dispatch` only  
**Environment:** `develop`  
**Concurrency Group:** `test-tailscale-ssh-develop` (`cancel-in-progress: true`)

---

## Implementation Summary

1. **Permissions & Concurrency:**
   - `id-token: write` and `contents: read` at workflow level.
   - Isolated concurrency group `test-tailscale-ssh-develop` so it never blocks or queues behind `deploy-develop`.
2. **Checkout:**
   - Pinned `actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2`.
3. **Tailscale OIDC (`tailscale/github-action@v4`):**
   - `oauth-client-id: ${{ secrets.TS_OAUTH_CLIENT_ID }}`
   - `audience: ${{ secrets.TS_AUDIENCE }}`
   - `tags: tag:ci`
4. **Tailscale Connectivity:**
   - Runs `tailscale status` and `tailscale ping --c 1 100.101.178.57`.
5. **OpenSSH Host-Key & Key Handling:**
   - Verified ED25519 host key `AAAAC3NzaC1lZDI1NTE5AAAAILEFZwqzEGg2fO/gYcFFqyUYxfA58jFTt3seud3OWfXB` matches `SHA256:ri2ZYMdeU26iVpHX1LTxOVBpL6OOvfSMMcPKFrgQjVY`.
   - Uses `mktemp -d` (`0700`) with `trap 'rm -rf "$TMP_DIR"' EXIT`, `known_hosts` (`0600`), and `id_key` (`0600`).
   - Enforces `StrictHostKeyChecking=yes`, `BatchMode=yes`, `IdentitiesOnly=yes`, `ConnectTimeout=15`.
6. **Remote Command:**
   - Executes only `true` on `${VPS_USER}@${VPS_HOST}` — zero deployment, Git, Docker, or filesystem side effects.
