# MISSION 08.1 — OIDC SECURITY REVIEW

**Date:** 2026-12-23
**Decision:** **Replace OAuth Client Secret with GitHub OIDC (Workload Identity Federation)**

## 1. OAuth Secret vs. GitHub OIDC
| Criterion | OAuth Client ID + Secret | GitHub OIDC (Workload Identity Federation) |
|---|---|---|
| Long-lived secret in GitHub | Yes (`TS_OAUTH_SECRET`) | **No** (short-lived JWT via `id-token: write`) |
| Secret rotation | Manual | **Automatic (ephemeral JWT)** |
| Repo / branch / env claim binding | No (any workflow with secret) | **Yes** (`repo`, `environment: develop`, `ref`) |
| `tailscale/github-action@v4` support | Yes | **Yes** (`oauth-client-id`, `audience`, `tags`) |

## 2. Required OIDC Configuration
- **GitHub Permissions:** `id-token: write`, `contents: read`
- **Action Inputs:** `oauth-client-id: ${{ secrets.TS_OAUTH_CLIENT_ID }}`, `audience: ${{ secrets.TS_AUDIENCE }}`, `tags: tag:ci`
- **Tailscale Federated Identity:** Bind to `ibaitelexfree-creator/agenc-ia` and `environment:develop` (or `ref:refs/heads/develop`).
