# CI/CD SECURITY STATUS — GETXO BELA ESKOLA

## 1. Inspected Workflows
- `.github/workflows/deploy-develop.yml`
- `.github/workflows/deploy-getxobelaeskola.yml`

## 2. Secret & Variable References
- `deploy-develop.yml`:
  - `secrets.TS_OAUTH_CLIENT_ID`, `vars.TS_AUDIENCE` (Tailscale OAuth)
  - `vars.VPS_TAILSCALE_HOST`, `secrets.VPS_SSH_KEY`, `secrets.VPS_APP_DIR`
  - Includes `security-gate` (Gitleaks + Trivy) before `deploy` and explicit production isolation guards.
- `deploy-getxobelaeskola.yml`:
  - `secrets.VPS_HOST`, `secrets.VPS_SSH_KEY`, `secrets.VPS_APP_DIR`

## 3. Verification Status
- **Workflow YAML**: Inspected and hardened.
- **GitHub CLI (`gh`)**: `BLOCKED` (`gh auth status` exited `1` in Mission 07C — invalid token in keyring).
- **Secret Existence in GitHub**: `NOT VERIFIED` (cannot query `gh secret list` / `gh variable list` without valid `gh` auth).
