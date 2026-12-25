# MISSION 07A — DEVELOP DEPLOYMENT DISCOVERY

**Date:** 2026-12-23
**Branch:** `develop`
**Target Commit:** `a2e5abbd4d526eb1f93554a23d545135593c76a76`

## 1. Official DEVELOP Deployment Mechanism
- **Workflow:** `.github/workflows/deploy-develop.yml` (`⛵ Deploy Getxo Bela Eskola (develop) → VPS`)
- **Triggers:** `push` to `develop` (matching `apps/getxobelaeskola-web/**`, `Dockerfile`, `Dockerfile.develop`, `docker-compose.develop.yml`, `.github/workflows/deploy-develop.yml`) or `workflow_dispatch`.
- **Pipeline:**
  1. `security-gate`: Gitleaks secret scan + Trivy filesystem CRITICAL vulnerability scan.
  2. `deploy`: SSH to VPS (`VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`), deploys into isolated `DEV_DIR="$(dirname "$PROD_DIR")/getxo-develop"` using `../.env.develop` (strictly isolated from production `.env`).
- **Services Preserved:** N8n, PostgreSQL, Redis, and Production (`$PROD_DIR`) are untouched.
- **Rollback:** `git revert <commit-sha>` + push to `develop`, or re-run `deploy-develop.yml` on previous commit.
