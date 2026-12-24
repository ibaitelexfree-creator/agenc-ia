# MISSION 07C-WF6 — MASTER HANDOVER

**Decision:** **WF6 DESIGN ONLY — IMPLEMENTATION BLOCKED BY UNRESOLVED BUILD REQUIREMENTS**  
**Repository:** `ibaitelexfree-creator/agenc-ia` (`C:\Users\User\Desktop\agenc-ia`)  
**Branch / HEAD:** `develop` @ `a2e5abbd4d526eb1f9355a23d545135593c76a76`  
**Files Modified in WF6:** None (0 files modified)

---

## 1. Executive Summary

WF6 completed the build-input inventory (confirming no submodules and no Git LFS), compared `git archive` vs. detached `git worktree`, and proved via a dummy fixture that `git worktree add --detach` excludes all untracked, ignored, and secret-shaped files.

Implementation in `.github/workflows/deploy-develop.yml` was intentionally withheld (`DESIGN ONLY`) because `docker-compose.develop.yml` uses `env_file: - .env` relative to the Compose file, which requires a coordinated `.env` / `--env-file` design when running from a temporary worktree.

---

## 2. Verified Baseline Hashes (WF6)

- `.github/workflows/deploy-develop.yml`: `C879A5034042AFB19E3C9C730221DCAD3574522944FAD1C824D76470196698CD`
- `docker-compose.develop.yml`: `3FCB638319C7F8C22A98302C3DA62E39C793088F1FD8A34009600A3CC9DB535D`
- `docker-compose.yml`: `0607664A0D66815DD8212110EB9BAE2011C22AE88E67BDBD2452EF8A5655CC7D`
- `Dockerfile.develop`: `EB33D6D890B578D1131BBF51D43D6FD46EDBA2BB5F94DE4D97F85AE4B3E2C420`
- `.dockerignore`: `34A91923BDDAA6CA736C42C7E1F4041E2209EFE6076BB2FA2BD9AFEE091E47FD`
- `.gitignore`: `B19A3092017308583773F0A7D04EF355EB701CB539CDDB575062C7F6D33AA70A`

---

## 3. Next Actions (Separately Authorized)

1. Resolve `76.13.52.6:22: i/o timeout` on the VPS.
2. Provision `$DEV_DIR` (`/getxo-develop`) with a dedicated read-only deploy key and `../.env.develop`.
3. Inspect live `n8n_default` topology and migrate `web-develop` ingress to `traefik_proxy`.
4. Approve coordinated `git worktree` + `--env-file` update to `deploy-develop.yml` and `docker-compose.develop.yml`.
