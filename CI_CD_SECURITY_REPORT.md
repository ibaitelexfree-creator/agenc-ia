# CI/CD & Deployment Security Report — Mission 10

## 1. Inventory
- **GitHub Actions Workflows (`.github/workflows/`):**
  - `android-build.yml`
  - `deploy-develop.yml`
  - `deploy-getxobelaeskola.yml`
  - `dispatch-receiver.yml`
  - `fast-lane.yml`
  - `fast-verify.yml`
  - `mission-control-apk.yml`
  - `mission-control-web.yml`
  - `self-heal.yml`
- **Deployment Scripts:**
  - `scripts/deploy.sh`

## 2. Revalidated Mission 05 Findings & Remediations

| Finding | Affected Files | Remediation Applied |
|---|---|---|
| **Weak GitHub Actions permissions** | All 9 workflows | Added explicit `permissions: contents: read` at workflow level (and `contents: write` scoped only to the `build` job in `mission-control-apk.yml` for release creation). |
| **Missing SHA pinning** | All 9 workflows | Pinned all third-party actions (`actions/checkout`, `actions/setup-node`, `actions/setup-java`, `actions/cache`, `actions/upload-artifact`, `android-actions/setup-android`, `appleboy/ssh-action`, `softprops/action-gh-release`, `wzieba/Firebase-Distribution-Github-Action`, `gitleaks/gitleaks-action`, `aquasecurity/trivy-action`) to full 40-character commit SHAs with version comments. |
| **Shell injection** | `dispatch-receiver.yml`, `self-heal.yml` | Removed all inline `${{ github.event.client_payload.* }}`, `${{ needs.*.result }}`, `${{ github.repository }}`, and `${{ github.ref }}` interpolations inside `run:` blocks; passed values through `env:` variables and `printf`. |
| **Arbitrary branch checkout** | `dispatch-receiver.yml` | Added `validate-payload` job enforcing an allowlist regex (`^(production|develop|master|(feature|fix)/[a-zA-Z0-9._-]+)$`) on `client_payload.branch` and SHA format validation on `client_payload.commit` before checkout. |
| **Insecure deployment fallback** | `deploy-getxobelaeskola.yml` | Removed `find ... -name ".git"` directory discovery fallback and `../.env` / `touch .env` fallbacks. Deployment now fails fast if `VPS_APP_DIR` or `../.env.production` is missing/empty. Added `git reset --hard "$PREV_COMMIT"` rollback on compose failure. |
| **Missing approval gates & security scanning** | `deploy-getxobelaeskola.yml`, `deploy-develop.yml`, `android-build.yml`, `mission-control-apk.yml` | Added `environment: production` / `environment: develop` approval gates. Added blocking `security-gate` jobs running Gitleaks secret scanning, `npm audit --audit-level=critical`, and Trivy filesystem/config scanning (`exit-code: 1`, `severity: CRITICAL`). |
| **Unsafe `.env.local` transfer, `rsync --delete`, missing preflight & rollback** | `scripts/deploy.sh` | Removed `scp` of `.env.local` to production; added preflight checks (SSH key, `rsync`, SSH connectivity, remote `.env` non-empty); removed blind `rsync --delete`; added `pre-deploy-*` Docker image tagging, post-deploy healthcheck loop, and automatic rollback on failure. |

## 3. Validation Results
- **YAML Syntax Validation:** Ran `python -c "import glob, yaml; ... yaml.safe_load(...)"` across all 9 `.github/workflows/*.yml` files — **9/9 passed** (`Command exited with code 0`).
- **Static / Shell Validation:** `shellcheck` is not installed in this Windows environment; `scripts/deploy.sh` was written with `set -euo pipefail`, strict quoting, and `bash -s --` parameterized remote execution.
- **Production Deployment:** Not executed (per mission rules).
