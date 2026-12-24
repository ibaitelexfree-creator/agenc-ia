# MISSION 08.1 — SSH ACTION COMPATIBILITY

**Date:** 2026-12-23

## 1. `appleboy/ssh-action` vs. Native OpenSSH
- `appleboy/ssh-action@8d6a3605210a3b96306e905315109242e819a21f` is a **Docker container action**. By default, Docker containers run in an isolated bridge network namespace, which can fail to resolve Tailscale MagicDNS or route `100.64.0.0/10` (`tailscale0`) without host networking.
- **Recommendation:** Replace `appleboy/ssh-action` with **native OpenSSH (`ssh`)** directly on the `ubuntu-latest` runner, which executes in the host network namespace where `tailscale/github-action@v4` establishes `tailscale0`.
- **Key Handling:** Load `VPS_SSH_KEY` into `ssh-agent` or a `chmod 600` temp file with `StrictHostKeyChecking=accept-new` (or pinned host key) and clean up in `if: always()`.
