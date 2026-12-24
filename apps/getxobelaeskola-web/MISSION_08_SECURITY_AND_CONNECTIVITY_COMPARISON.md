# MISSION 08 — SECURITY AND CONNECTIVITY COMPARISON

**Date:** 2026-12-23

## 1. Connectivity Options Comparison (0–10)
| Option | Security | Reliability | Complexity | Maintenance | Cost | Dev/Prod Isolation | Workflow Compat |
|---|---:|---:|---:|---:|---:|---:|---:|
| A. GitHub Actions IP allowlist | 5 | 6 | 7 | 4 | 10 | 6 | 10 |
| B. **Tailscale + Ephemeral GHA Runners (Recommended)** | **9** | **9** | **7** | **9** | **10** | **9** | **10** |
| C. Tailscale + Self-hosted runner on VPS | 6 | 9 | 5 | 5 | 10 | 5 | 8 |
| D. Raw WireGuard tunnel | 8 | 8 | 4 | 5 | 10 | 8 | 7 |
| E. Public SSH + corrected firewall | 4 | 7 | 9 | 8 | 10 | 5 | 10 |

- **Security Score of Recommended Architecture (Option B):** **9 / 10** (ephemeral keys, no public port 22 exposure required for CI, ACLs restrict `tag:ci` to port 22 on `tag:vps-develop`).
