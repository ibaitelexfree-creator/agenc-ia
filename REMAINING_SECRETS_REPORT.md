# REMAINING SECRETS & ARTIFACTS REPORT — MISSION 10.1

## 1. Four Remaining Telegram Token Findings (Remediated)
All 4 tracked files had hardcoded Telegram tokens replaced with fail-closed environment variable checks:
1. `.agent/scripts/.jules_bases/jules_310/docker-compose.openclaw.yml` -> `${OPENCLAW_TELEGRAM_TOKEN:?OPENCLAW_TELEGRAM_TOKEN is required}`
2. `.jules_bases/jules_284/docker-compose.openclaw.yml` -> `${OPENCLAW_TELEGRAM_TOKEN:?OPENCLAW_TELEGRAM_TOKEN is required}`
3. `.jules_bases/jules_285/docker-compose.openclaw.yml` -> `${OPENCLAW_TELEGRAM_TOKEN:?OPENCLAW_TELEGRAM_TOKEN is required}`
4. `backups/antigravity_backup/orchestrator-api/monitor.js` -> `process.env.TELEGRAM_BOT_TOKEN` with `process.exit(1)` if unset.

> **Action Required:** Revoke/rotate the exposed tokens via `@BotFather` since they remain in Git history.

## 2. Tracked SQLite Databases & `.n8n_local`
Tracked sensitive local state identified:
- `.n8n_local/` (`.n8n/config`, `database.sqlite`, `database.sqlite-shm`, `database.sqlite-wal`, `.cache/...`)
- `backups/antigravity_backup/mission-control.db`
- `orchestration/v3_orchestration.sqlite*`
- `orchestration/storage/backups/v3_orchestration_pre_migration.sqlite*`

**Safe Untracking Procedure (Preserves Local Files):**
Add `.n8n_local/`, `*.sqlite`, `*.sqlite-shm`, `*.sqlite-wal`, `*.db` to `.gitignore`, then run `git rm -r --cached .n8n_local/` and `git rm --cached` on the database files.

## 3. `apps/getxobelaeskola-web/staging_bundle.tar.gz`
- **Status:** Untracked (`176,271,360` bytes / ~168.1 MB).
- **Contents (`tar -tzf`, not extracted):** Contains `./.env.local`, `./.vercel/`, `./docker-compose.staging.yml`, and build/source files.
- **Quarantine/Removal:** Add to `.gitignore`, move to offline encrypted quarantine or securely delete, and rotate any credentials present in `.env.local` as of `2026-11-27`.
