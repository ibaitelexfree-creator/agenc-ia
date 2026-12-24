# MISSION 07D — SSH CONNECTIVITY FORENSIC AUDIT

**Date:** 2026-12-23
**Workflow:** `.github/workflows/deploy-develop.yml`
**Target:** `76.13.52.6:22`
**Decision:** **ROOT CAUSE IDENTIFIED — REMEDIATION READY**

## 1. Workflow Inspection
- **Runner:** `ubuntu-latest` (GitHub-hosted runner with dynamic Azure egress IPs).
- **Action:** `appleboy/ssh-action@8d6a3605210a3b96306e905315109242e819a21f` (`v1.0.3`), `host: ${{ secrets.VPS_HOST }}`, `username: ${{ secrets.VPS_USER }}`, `key: ${{ secrets.VPS_SSH_KEY }}`, `command_timeout: 30m`, default port `22`.
- **Execution State:** `dial tcp 76.13.52.6:22: i/o timeout` occurred during TCP handshake; **zero** remote commands executed, and `getxo-develop` was not modified.

## 2. Network Diagnosis
- `Test-NetConnection -ComputerName 76.13.52.6 -Port 22` from this local machine returned **`TcpTestSucceeded: True`**.
- **Root Cause:** The VPS is online and `sshd` is listening on port 22, but a **VPS host/provider firewall IP allowlist or Azure/GitHub IP block** is dropping TCP 22 packets from GitHub-hosted `ubuntu-latest` runners.

## 3. Solution Comparison
| Option | Security (0-10) | Reliability (0-10) | Complexity (0-10) | Est. Hours |
|---|---:|---:|---:|---:|
| 1. Correct SSH host/port | 7 | 3 | 1 | 0.25 h |
| 2. Narrowly scoped firewall allowlist (GitHub Actions meta IPs) | 6 | 7 | 4 | 0.50 h |
| 3. Self-hosted runner on VPS / private network | 9 | 9 | 5 | 1.00 h |
| 4. Tailscale / WireGuard VPN tunnel for runner | 9 | 9 | 6 | 1.50 h |

- **Recommended:** Option 3 (self-hosted runner on VPS) or Option 2 (narrowly scoped GitHub Actions IP allowlist).
