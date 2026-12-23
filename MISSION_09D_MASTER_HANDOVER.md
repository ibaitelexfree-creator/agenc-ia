# MISSION 09D — MASTER HANDOVER: TAILSCALE DERP CONNECTIVITY & OPENSSH VALIDATION

**Final Decision:** `MISSION 09D — PASS`  
**Target Workflow:** [test-tailscale-ssh-develop.yml](file:///c:/Users/User/Desktop/agenc-ia/.github/workflows/test-tailscale-ssh-develop.yml)  
**Published Commits:**
- `production`: `362e9a42fbcb0e88f6788fcad2e83075b23cd00d`
- `develop`: `e179ed8d188493272d83702136e277c92fd1a55d`

---

## 1. Mission Objective
Ensure GitHub Actions can authenticate to Tailscale via OIDC (`tag:ci`), reach the DEVELOP VPS (`100.101.178.57`, `tag:vps-develop`) over Tailscale—accepting valid DERP/peer-relay responses when direct P2P is unavailable—verify TCP/22 reachability, and validate read-only OpenSSH authentication (`true`) without deploying or modifying VPS state.

---

## 2. Original DERP Diagnosis & Why `tailscale ping` Failed
- The original workflow executed `tailscale ping --c 1` without explicitly disabling the direct-connection requirement.
- The runner received a valid response from the VPS through DERP:
  `pong from srv1368175 (100.101.178.57) via DERP(par)`.
- The command subsequently failed with:
  `direct connection not established`.
- The original failure was caused by the default direct-connection requirement (`--until-direct=true`), not by an absence of Tailscale connectivity.
- The correction explicitly uses:
  `tailscale ping --c 1 --until-direct=false "$VPS_HOST"`.
- With this setting, a valid pong response can be accepted even when the connection remains relayed through DERP.
- The workflow independently verifies TCP/22 and OpenSSH authentication afterward.

---

## 3. Real GitHub Actions Execution Evidence (`#5`)
- **Workflow:** `Test Tailscale SSH — DEVELOP`
- **Execution:** `#5`
- **Final GitHub Actions Status:** `SUCCEEDED`
- **Verified Results:**
  - `OIDC authentication: SUCCEEDED`
  - `Tailscale daemon status: SUCCEEDED`
  - Runner registration in the tailnet (`tag:ci`): `SUCCEEDED`
  - VPS reachability: `SUCCEEDED`
  - Transport: `DERP relay, Paris`
  - Tailscale ping: `pong from srv1368175 (100.101.178.57) via DERP(par) in 350ms`
  - `TCP/22: OPEN`
  - `SSH host-key verification: SUCCEEDED` (pinned ED25519 `SHA256:ri2ZYMdeU26iVpHX1LTxOVBpL6OOvfSMMcPKFrgQjVY`)
  - `SSH public-key authentication: SUCCEEDED`
  - `VPS TCP/SSH connectivity: SUCCEEDED`
  - Remote command: `ssh ... "${VPS_USER}@${VPS_HOST}" "true"` enforced by `set -euo pipefail`, completed successfully.

### VPS-Side `tcpdump` Evidence (`tailscale0`)
A `tcpdump` capture on `tailscale0` observed live traffic between:
- GitHub Actions runner: `100.121.172.110`
- VPS: `100.101.178.57`
- Destination port: `TCP/22`

The capture showed TCP `SYN` from runner, `SYN-ACK` from VPS, TCP establishment, SSH client/server identification banners, bidirectional SSH protocol traffic, and clean connection termination. Previous captures showed zero packets because they did not coincide with the actual runner connection window.

---

## 4. Final Mission Decision
**`MISSION 09D — PASS`**
- DERP relay is an accepted transport path; direct P2P connectivity is not a prerequisite for successful Tailscale communication.
- No production deployment, no `deploy-develop.yml` modification, and no VPS infrastructure modification was performed.
