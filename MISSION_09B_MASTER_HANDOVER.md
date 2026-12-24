# MISSION 09B — MASTER HANDOVER: TAILSCALE OIDC + OPENSSH CONNECTIVITY

**Overall Audit Result:** `PARTIAL`  
*(Workflow structure is largely in place, but `vars.TS_AUDIENCE` vs `secrets.TS_AUDIENCE` mismatches the environment secret specification, and the hardcoded ED25519 host key is unverified against the live VPS.)*

---

## 1. Configuration Completion Percentages by Component

| Component | Completion | Notes |
| :--- | :--- | :--- |
| **Workflow Triggers & Permissions (`deploy-develop.yml`)** | **100%** | `id-token: write`, `contents: read`, `push` & `workflow_dispatch` configured. |
| **Tailscale OIDC Action (`tailscale/github-action@v4`)** | **80%** | `oauth-client-id` and `tags: tag:ci` are correct; `audience` references `vars.TS_AUDIENCE` instead of `secrets.TS_AUDIENCE`. |
| **OpenSSH Client & Key Handling** | **90%** | `VPS_SSH_KEY` temp-file handling (`0700`/`0600` + `trap` cleanup) and `IdentitiesOnly=yes` are solid; needs `BatchMode=yes` for non-interactive safety. |
| **OpenSSH Host-Key Verification** | **50%** | `StrictHostKeyChecking=yes` is enforced, but the hardcoded ED25519 key (`AAAAC3NzaC1lZDI1NTE5AAAAILEFZwqzEGg2fO/gYcFFqyUYxfA58jFTt3seud3OWfXB`) is unverified against `100.101.178.57`. |
| **Non-Deployment Connectivity Test Workflow** | **0%** | Not yet created (recommended as a separate `workflow_dispatch` workflow). |

---

## 2. Key Findings, Decisions & Risks

1. **Secret vs. Variable Mismatch (`TS_AUDIENCE`):**
   - [deploy-develop.yml](file:///c:/Users/User/Desktop/agenc-ia/.github/workflows/deploy-develop.yml#L87) uses `${{ vars.TS_AUDIENCE }}`, while `TS_AUDIENCE` is specified as a GitHub **Environment Secret** in `develop`.
   - **Risk:** If `TS_AUDIENCE` is stored as a secret, `vars.TS_AUDIENCE` evaluates to empty and Tailscale OIDC fails.
2. **SSH Authentication:**
   - Tailscale SSH is disabled; OIDC only authenticates the runner to the tailnet. `VPS_SSH_KEY` remains required for OpenSSH.
3. **Host-Key Verification:**
   - `StrictHostKeyChecking=yes` is correctly used, but the hardcoded ED25519 key must be verified against the live VPS (`100.101.178.57`) before relying on it.
4. **Concurrency:**
   - Keep connectivity testing out of `deploy-develop.yml` to avoid blocking `concurrency: group: deploy-develop`.

---

## 3. Unresolved Questions

1. Is `TS_AUDIENCE` currently stored in GitHub Environment `develop` as a **Secret** (`secrets.TS_AUDIENCE`) or a **Variable** (`vars.TS_AUDIENCE`)?
2. Does the live VPS (`100.101.178.57`) ED25519 host key match `AAAAC3NzaC1lZDI1NTE5AAAAILEFZwqzEGg2fO/gYcFFqyUYxfA58jFTt3seud3OWfXB`?
3. Are the Tailscale ACLs (`tag:ci` → `tag:vps-develop:22`) and OIDC Trust Credential (`repo:ibaitelexfree-creator/agenc-ia:environment:develop`) active in the Tailscale Admin Console?

---

## 4. Remaining Implementation Steps

1. **Verify VPS Host Key:** On a trusted Tailscale-connected machine, run `ssh-keyscan -t ed25519 100.101.178.57` (or check `/etc/ssh/ssh_host_ed25519_key.pub` on the VPS) and confirm it matches `AAAAC3NzaC1lZDI1NTE5AAAAILEFZwqzEGg2fO/gYcFFqyUYxfA58jFTt3seud3OWfXB`.
2. **Fix `TS_AUDIENCE` Reference:** Update [deploy-develop.yml](file:///c:/Users/User/Desktop/agenc-ia/.github/workflows/deploy-develop.yml#L87) from `${{ vars.TS_AUDIENCE }}` to `${{ secrets.TS_AUDIENCE }}` (and add `-o BatchMode=yes` to `ssh`).
3. **Create Isolated Connectivity Test Workflow:** Add `.github/workflows/test-tailscale-ssh-develop.yml` (`workflow_dispatch` only) running `tailscale/github-action@v4`, `tailscale status`, and `ssh ... "${VPS_USER}@${VPS_HOST}" "true"`.
4. **Run Connectivity Test:** Trigger `test-tailscale-ssh-develop.yml` manually and confirm Tailscale OIDC + OpenSSH authentication succeed with zero VPS side effects.

**Estimated Engineering Hours Remaining:** **1.0 – 1.5 hours** (host-key verification, workflow update, test workflow creation, and live OIDC/SSH verification).

---

## 5. Read-Only Audit Confirmation

Explicitly confirming that during Mission 09B:
- **No** existing repository files were modified.
- **No** Git commits, pushes, or branch resets were performed.
- **No** GitHub Actions workflows were executed.
- **No** VPS services, Docker containers, or deployments were touched.
- **No** secrets, tokens, or private keys were printed or exposed.
