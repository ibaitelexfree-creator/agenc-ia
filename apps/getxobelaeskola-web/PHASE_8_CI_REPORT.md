# PHASE 8 — CI REPORT

## 1. Workflow Identity
- **File:** `.github/workflows/linux-ci-recovered.yml`
- **Name:** `Linux CI Recovered`
- **Triggers:** `push` / `pull_request` on `[main, develop]`, `workflow_dispatch`
- **Permissions:** `contents: read` (least-privilege)
- **Pinned Actions:** `actions/checkout@v4.2.2`, `actions/setup-node@v4.4.0`, `actions/upload-artifact@v4.6.2`
- **Working Directory:** `apps/getxobelaeskola-web`

## 2. Runner Environment & Commit
- **Target Runner:** `ubuntu-latest`
- **Commit:** `38e6689916d4e4e5c49f27ada5dfe09f28add813` (branch `develop`)

## 3. Remote Execution Status
- **Status:** **BLOCKED**
- **Reason:**
  1. `gh auth status` failed: `The token in keyring is invalid` (`gh auth refresh -h github.com` required).
  2. `gh workflow list` failed: `tls: failed to verify certificate: x509: certificate signed by unknown authority`.
- **Operator Action Required:** Re-authenticate `gh` CLI (`gh auth refresh -h github.com`) in an environment with valid TLS certificates, push the `develop` changes if authorized, and trigger `linux-ci-recovered.yml`.
