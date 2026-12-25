# Repository Hardening Report — `agenc-ia` (Mission 06)

**Repository Root:** `C:/Users/User/Desktop/agenc-ia`  
**Audit Branch / HEAD:** `develop` (`38e6689916d4e4e5c49f27ada5dfe09f28add813`)  
**Role:** Agent 4 — Rotation and Incident Response  
**Non-Destructive Guarantee:** Per Mission 06 rules, **no Git history was rewritten**, no production credentials were rotated/revoked, and no production systems were accessed.

---

## 1. `.gitignore` Coverage Assessment

Inspected root `.gitignore` (`113` lines), `apps/getxobelaeskola-web/.gitignore` (`23` lines), and `git check-ignore -v` behavior across the workspace.

### What Is Properly Ignored
- **Environment files:** Root `.gitignore` (L29, L39–L42) ignores `.env*.local`, `.env`, `.env.*` while preserving `!.env.example` and `!.env.production.example`; `apps/getxobelaeskola-web/.gitignore` (L4–L7) mirrors this. Verified `git check-ignore` ignores `.env.local`, `apps/getxobelaeskola-web/.env.local`, `apps/mana-congelados/.env.local`, and `packages/ai-orchestrator/antigravity-core/orchestration/.env`.
- **Debug scripts & bundles:** Root `.gitignore` ignores `debug_*.js`, `debug_getxo_*.js` (covering `debug_getxo_admins.js` and `debug_getxo_manafish.js`), `*.tar.gz`, `*.zip`, `staging_bundle.tar.gz`, `*.bak`, `*.pem`, `**/Google Flow - *`, `**/*Google Flow*`, `scratch/`.
- **Local state patterns (newly added):** Root `.gitignore` now includes `*.sqlite`, `*.sqlite-shm`, `*.sqlite-wal`, `*.db` (L45–L48) and `.n8n_local/` (L70).

### Remaining `.gitignore` Gaps
1. **Tracked Files Bypass `.gitignore`:** Adding `.n8n_local/`, `*.sqlite*`, and `*.db` to `.gitignore` does **not** untrack files already committed in Git (`HEAD`). All `.n8n_local/.n8n/*` and `*.sqlite*`/`*.db` files remain tracked until `git rm --cached` is executed.
2. **Missing Key/Credential Patterns (Parity with `.dockerignore`):** Root `.gitignore` ignores `*.pem` (L21) but **lacks**:
   - `*.key`, `*.p12`, `*.pfx`, `*.jks`, `*.keystore`, `*.credentials`
   - `*service-account*`, `*service_account*`, `*credentials*`
   - `id_rsa*`, `id_ed25519*`, `hostinger_getxo*`
   - `.openclaw/` (currently `.openclaw/workspace-state.json` is tracked in `HEAD`)
3. **Negation Re-exposure Risk:** Line 67 (`!scripts/*.ps1`) overrides `*.ps1` (L66) and `gen_ssh.ps1` (L65), keeping `scripts/gen_ssh.ps1` tracked.

---

## 2. `.dockerignore` Coverage Assessment

Inspected root `.dockerignore` (`83` lines), `orchestration/orchestrator-api/.dockerignore` (`72` lines), and `backups/antigravity_backup/orchestrator-api/.dockerignore`.

- **Root `.dockerignore` (Hardened in Mission 10, uncommitted `M .dockerignore`):**
  - Excludes `.env`, `.env.*`, `**/.env`, `**/.env.*` while preserving `!.env.example`, `!.env.*.example`, `!**/.env.example`, `!**/.env.*.example`.
  - Excludes key/cert/credential globs (`*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.crt`, `*.jks`, `*.keystore`, `*service-account*`, `*service_account*`, `*credentials*`, `*.credentials`, `**/Google Flow - *`, `**/*Google Flow*`).
  - Excludes `.git`, `node_modules`, `**/node_modules`, `.next`, `**/.next`, `backups`, `scratch`, `logs`, `tmp`, `.n8n_local`, `.venv`, `.Jules`, `.jules_bases`, `.openclaw`.
  - **Minor Gap:** Line 74 excludes `orchestration/*.db` and `orchestration/*.err`, which does **not** exclude `orchestration/v3_orchestration.sqlite*` (or `orchestration/storage/backups/*.sqlite*`) from contexts using root `.dockerignore` (e.g., `orchestration/Dockerfile` whose compose context is `.`). Add `*.sqlite`, `*.sqlite-shm`, `*.sqlite-wal`, `**/*.sqlite*`, and `*.tar.gz` / `**/*.tar.gz` to root `.dockerignore`.
- **`orchestration/orchestrator-api/.dockerignore` (Hardened in Mission 10, uncommitted `M`):**
  - Now excludes `.env`, `.env.*` (`!.env.example`), `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*credentials*`, `*service-account*`, `.git/`, `logs/`.
  - **Note:** `backups/antigravity_backup/orchestrator-api/.dockerignore` is a stale backup copy; the entire `backups/` directory is excluded by root `.dockerignore` but remains tracked in Git.

---

## 3. `.n8n_local` Exposure Analysis

Five files under `.n8n_local/.n8n/` are **currently tracked in Git (`HEAD`)**:

| File Path | Size (Bytes) | Tracked in `HEAD` | Working Tree Status | Contents / Risk |
|---|---|---|---|---|
| `.n8n_local/.n8n/config` | `56` | **Yes** | Clean | Contains JSON `encryptionKey` (32-char string) used by n8n to encrypt/decrypt stored credentials. |
| `.n8n_local/.n8n/database.sqlite` | `585,728` | **Yes** | Clean | Contains `138` migrations, `4` settings, `1` owner user (`getxobelaeskola@gmail.com`, `global:owner`, password hash), `0` rows in `credentials_entity` in main DB. |
| `.n8n_local/.n8n/database.sqlite-shm` | `32,768` | **Yes** | **Modified (`M`)** | SQLite shared-memory index; mutates locally on n8n startup. |
| `.n8n_local/.n8n/database.sqlite-wal` | `4,124,152` | **Yes** | Clean | `3.93 MiB` SQLite Write-Ahead Log containing uncommitted database frames. |
| `.n8n_local/.n8n/nodes/package.json` | `72` | **Yes** | Clean | Local n8n custom nodes manifest. |

- **Scanner Blind Spot:** `scripts/secret-scan.mjs` line 28 explicitly skips `/^\.n8n_local\//`, preventing CI/local scans from flagging `.n8n_local/.n8n/config`.
- **Required Remediation:** Run `git rm -r --cached .n8n_local` (once staging/commits are authorized) and keep `.n8n_local/` in `.gitignore` and `.dockerignore`.

---

## 4. SQLite Databases Inventory

**10 SQLite database/WAL/SHM files** exist on disk and **all 10 are currently tracked in Git (`HEAD`)**:

| File Path | Size (Bytes) | Tracked | Contents Summary (Read-Only) |
|---|---|---|---|
| `.n8n_local/.n8n/database.sqlite` | `585,728` | **Yes** | n8n local DB (`user`: 1 row, `settings`: 4 rows, `credentials_entity`: 0 rows) |
| `.n8n_local/.n8n/database.sqlite-shm` | `32,768` | **Yes** | n8n WAL shared memory (`M` modified in working tree) |
| `.n8n_local/.n8n/database.sqlite-wal` | `4,124,152` | **Yes** | n8n WAL frames (`~4.12 MB`) |
| `backups/antigravity_backup/mission-control.db` | `81,920` | **Yes** | Backup Mission Control DB (`service_logs`: 21, `sync_history`: 908) |
| `orchestration/v3_orchestration.sqlite` | `749,568` | **Yes** | Orchestrator state (`missions`: 390, `schema_migrations`: 1) |
| `orchestration/v3_orchestration.sqlite-shm` | `32,768` | **Yes** | Orchestrator WAL shared memory |
| `orchestration/v3_orchestration.sqlite-wal` | `0` | **Yes** | Orchestrator WAL file |
| `orchestration/storage/backups/v3_orchestration_pre_migration.sqlite` | `729,088` | **Yes** | Pre-migration backup (`missions`: 390) |
| `orchestration/storage/backups/v3_orchestration_pre_migration.sqlite-shm` | `32,768` | **Yes** | Backup WAL shared memory |
| `orchestration/storage/backups/v3_orchestration_pre_migration.sqlite-wal` | `0` | **Yes** | Backup WAL file |

- **Required Remediation:** Untrack all 10 files via `git rm --cached` (preserving local files if needed by orchestration runtime) and ensure `.dockerignore` also excludes `**/*.sqlite*` and `**/*.db`.

---

## 5. `staging_bundle.tar.gz` (`168.11 MiB`) Forensic Finding

- **Path:** `apps/getxobelaeskola-web/staging_bundle.tar.gz`
- **Size:** `176,271,360` bytes (`168.11 MiB`)
- **Git Status:** Untracked; ignored by `apps/getxobelaeskola-web/.gitignore:19` and root `.gitignore:84`. Never committed to Git history (`0` commits).
- **Archive Stream Integrity & Contents:**
  - Streaming inspection (`tarfile.open(..., "r|gz")`) read `2,107` entries before failing with `ReadError: unexpected end of data` (the gzip archive is truncated/corrupted, likely because it archived itself recursively — `./staging_bundle.tar.gz` appears inside its own top-level entries).
  - **CRITICAL SECRET EXPOSURE:** The archive bundles **`./.env.local` (`5,441` bytes)** — a copy of `apps/getxobelaeskola-web/.env.local` containing live/test credentials for Supabase (`xbledhifomblirxurtyv` `service_role`), Stripe, Google Calendar Service Account (`GOOGLE_PRIVATE_KEY`), Euskalmet (`EUSKALMET_PRIVATE_KEY`), Notion (`NOTION_TOKEN`), Resend (`RESEND_API_KEY`), OpenWeatherMap, and Stormglass.
- **Required Remediation:**
  1. Delete `apps/getxobelaeskola-web/staging_bundle.tar.gz` immediately (`Remove-Item` after backup verification is confirmed unnecessary).
  2. Add `*.tar.gz`, `**/*.tar.gz`, `*.tgz`, `*.zip` to root `.dockerignore` as defense-in-depth (even though root `.gitignore` already excludes them, `.dockerignore` currently lacks archive globs).

---

## 6. Automated Secret Scanning Assessment

### 6.1 Local Scanner (`scripts/secret-scan.mjs`)
Executed `node scripts/secret-scan.mjs` against all `4,545` Git-tracked files:
- **Result:** **FAILED (exit code 1) — 4 findings:**
  1. `.agent/scripts/.jules_bases/jules_310/docker-compose.openclaw.yml:35` (`[Telegram Bot Token]`)
  2. `.jules_bases/jules_284/docker-compose.openclaw.yml:35` (`[Telegram Bot Token]`)
  3. `.jules_bases/jules_285/docker-compose.openclaw.yml:35` (`[Telegram Bot Token]`)
  4. `backups/antigravity_backup/orchestrator-api/monitor.js:4` (`[Telegram Bot Token]`)

### 6.2 Coverage Gaps in `scripts/secret-scan.mjs`
1. **Explicitly skips `.n8n_local/`** (L28) — misses `.n8n_local/.n8n/config` (`encryptionKey`).
2. **Misses LlamaCloud API keys** (`Authorization: Bearer <52-char>` in `n8n-manager/workflows/invoice_processing*.json`).
3. **Misses static service tokens & short defaults:** `OPENCLAW_GATEWAY_TOKEN` (static 15-char literal), `QDRANT_API_KEY` (static literal), `ORCHESTRATOR_FIX_KEY` (static example default), `GF_SECURITY_ADMIN_PASSWORD` (5-char default, below the rule's `{6,}` minimum), `|| '<default>'` JS fallback patterns (`orchestration/index.js:2561`), and `postgres://<user>:<pass>@host` URI credentials.
4. **Tracked-only scope:** Only scans `git ls-files` (or `--staged`), never warning developers about untracked secret files (`debug_getxo_*.js`, `staging_bundle.tar.gz`) unless staged.
5. **No Local Git Hooks:** `.git/hooks/` contains no active hooks and `.husky/` is absent, so `node scripts/secret-scan.mjs --staged` is not enforced locally prior to `git commit`.

### 6.3 CI/CD Secret Scanning
- **`.github/workflows/secret-scan.yml`:** Runs `node scripts/secret-scan.mjs` on every `push` and `pull_request` (currently failing on `develop` until the 4 tracked findings are removed).
- **`.github/workflows/deploy-getxobelaeskola.yml` & `deploy-develop.yml`:** Hardened in Mission 10 with blocking `security-gate` jobs running `gitleaks/gitleaks-action@ff98106e4c7b2bc287b24eaf42907196329070c7` (`fetch-depth: 0`, full history scan) and `aquasecurity/trivy-action@b6643a29fecd7f34b3597bc6acb0a98b03d33ff8` (`severity: CRITICAL`, `exit-code: 1`).

---

## 7. Git History Exposure Assessment & History Rewrite Plan

### 7.1 Scope of Historical Exposure (`2,505` Commits)
Git history across `develop`, `main`, `production`, and feature branches contains confirmed plaintext secrets in reachable commits:
- **`.env` (`7` commits, latest `448860c2` deleted it; `50bb4d0d` & `ab26f893` contained `18` vars):** Exposed `SUPABASE_SERVICE_ROLE_KEY` (`xbledhifomblirxurtyv`), `STRIPE_SECRET_KEY` (`sk_test_`), `STRIPE_WEBHOOK_SECRET`, `GOOGLE_PRIVATE_KEY`, `EUSKALMET_PRIVATE_KEY` (1678-char RSA PEM), `OPENWEATHERMAP_API_KEY`, `STORMGLASS_API_KEY`, `OPENCLAW_TELEGRAM_TOKEN`, and `TELEGRAM_BOT_TOKEN`.
- **`apps/getxobelaeskola-web/.env.local` (`2` commits; added in `0bebce36`, removed in `7aa07485`):** Exposed `SUPABASE_SERVICE_ROLE_KEY` (`xbledhifomblirxurtyv`) and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- **`n8n-manager/config.json` (`5` commits: `fc9d6adc`, `790ed2d7`, `36ad3129`, `cb1941ce`, `09fa7a12`):** Exposed a live 267-character n8n JWT `apiKey` plus VPS IP metadata (later replaced with a 14-char placeholder in `HEAD`, leaving history exposed).
- **Archives & DBs in history:** `deploy.zip`, `.jules_bases/*/deploy.zip`, `volumes.tar.gz`, `mission-control.db`, `orchestration/mission-control.db`, `.n8n_local/.n8n/database.sqlite`, `orchestration/v3_orchestration.sqlite`.
- **Current `HEAD` (`38e66899`):** Still contains `.jules_bases/*`, `backups/antigravity_backup/*`, `n8n-manager/workflows/invoice_processing*.json`, `orchestration/index.js:2561`, `HEAD:Dockerfile`, `HEAD:orchestration/docker-compose.yml`, and `HEAD:orchestration/orchestrator-api/monitoring/docker-compose.monitoring.yml`.

### 7.2 Will `git filter-repo` / BFG History Rewriting Be Necessary?
**YES — `git filter-repo` will eventually be necessary**, particularly before any external/contractor repository access or public/broader team sharing, and **because `gitleaks-action` with `fetch-depth: 0` in `deploy-getxobelaeskola.yml` / `deploy-develop.yml` scans full Git history** and will block deployments if historical secrets remain reachable without allowlisting or purging.

However, history rewriting **MUST NOT** be attempted until two prerequisites are completed:
1. **Prerequisite 1 — Rotate & Revoke ALL Exposed Credentials First:** Git history rewrite does not un-leak secrets already cloned or cached. Every P0/P1 credential in `CREDENTIAL_ROTATION_RUNBOOK.md` must be rotated before rewriting history.
2. **Prerequisite 2 — Recover from Packfile Corruption First:** Per `GIT_INTEGRITY_REPORT.md`, the local `.git/objects/pack/pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` has two corrupted `HEAD` blobs (`d8bdefdc...` `optimist-boat.glb` and `af64e496...` `BoatsTab.tsx`), causing `git fsck` and clean `git clone` to fail. Running `git filter-repo` on a corrupted local packfile will fail or corrupt the rewrite. Obtain a clean mirror clone from `origin` (or repair the 2 blobs from healthy copies) first.

### 7.3 Planned Post-Rotation History Rewrite Sequence (Execute Only When Authorized)
1. Complete P0/P1 credential rotations and remove tracked secrets/DBs/backups (`.jules_bases/`, `backups/`, `.n8n_local/`, `*.sqlite*`, `*.db`, `invoice_processing*.json` Bearer tokens, `orchestration/index.js` fallback password) in a clean commit.
2. Create a fresh bare mirror clone (`git clone --mirror <origin_url> agenc-ia-clean.git`) and verify `git fsck --full --no-dangling` passes with exit code `0`.
3. Run `git filter-repo` (preferred over BFG for path + expression precision) to:
   - Purge historical secret-bearing paths: `--invert-paths` for `.env`, `apps/getxobelaeskola-web/.env.local`, `.n8n_local/`, `deploy.zip`, `volumes.tar.gz`, `*.sqlite*`, `*.db`, `.jules_bases/`, `.agent/scripts/.jules_bases/`, `backups/`.
   - Scrub historical `n8n-manager/config.json` JWTs, LlamaCloud Bearer tokens, and hardcoded Telegram/OpenClaw/Postgres/Grafana/Qdrant literals via `--replace-text expressions.txt`.
4. Coordinate a maintenance freeze, force-push rewritten refs (`git push --force --all && git push --force --tags`), expire GitHub/Bitbucket caches, and require all developers & VPS checkouts (`PROD_DIR` and `DEV_DIR`) to re-clone fresh.

---

## 8. Mission 10 Dependency Report (Docker / Compose Findings)

This section synthesizes the Mission 10 infrastructure deliverables (`DOCKER_HARDENING_REPORT.md`, `DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md`, `INFRASTRUCTURE_VERIFICATION_PLAN.md`, `GIT_INTEGRITY_REPORT.md`, `CI_CD_SECURITY_REPORT.md`, `SUPPLY_CHAIN_REPORT.md`) alongside direct verification of the active Dockerfiles and Compose files in `C:/Users/User/Desktop/agenc-ia`.

### 8.1 Resolved in Working Tree (Uncommitted — Pending Review & Commit)
Per `DOCKER_HARDENING_REPORT.md` and direct inspection of the working tree:
- **Private build `ARG` / `ENV` removal:** `Dockerfile` (`M`), `Dockerfile.develop` (`??`), `docker-compose.yml` (`M`), and `docker-compose.develop.yml` (`MM`) now restrict `ARG`/`build.args` to public `NEXT_PUBLIC_*` variables (plus `APP_ENV=develop` for develop), isolating private credentials to runtime `env_file: - .env`.
- **Hardcoded Compose credential removal:** `infra/docker/docker-compose.openclaw.yml` (`??`), `orchestration/docker-compose.yml` (`M`), and `orchestration/orchestrator-api/monitoring/docker-compose.monitoring.yml` (`M`) replaced hardcoded `OPENCLAW_TELEGRAM_TOKEN`, `OPENCLAW_GATEWAY_TOKEN`, `POSTGRES_PASSWORD`, `DATABASE_URL`, `GF_SECURITY_ADMIN_PASSWORD`, and `QDRANT__SERVICE__API_KEY` with required `${VAR:?...}` interpolation.
- **Container & network hardening:** `orchestration/Dockerfile` (`M`) converted to multi-stage build with `USER node`; `cap_drop: [ALL]` and `security_opt: [no-new-privileges:true]` added across active Compose services; internal ports (`3002`, `5432`, `6379`, `6333`, `6334`, `8080`, `9090`, `3001`, `9100`, `18789`, `3323`) bound strictly to `127.0.0.1`.
- **`.dockerignore` hardening:** Root `.dockerignore` (`M`) and `orchestration/orchestrator-api/.dockerignore` (`M`) updated to exclude `.env*`, keys, certs, backups, logs, and `.n8n_local`.

### 8.2 Open Dependencies & Unresolved Docker/Compose Findings (Action Required)
1. **Working Tree Fixes Not Committed (`HEAD` Still Vulnerable):**
   - `HEAD` (`38e66899`) on `develop` still holds the unhardened `Dockerfile`, `orchestration/docker-compose.yml`, and `docker-compose.monitoring.yml` with private `ARG`s and hardcoded passwords. Any fresh CI checkout or VPS `git reset --hard origin/develop` prior to committing these changes would deploy the unhardened `HEAD` configs.
2. **Unauthenticated Redis & Qdrant Configurations:**
   - `orchestration/docker-compose.yml` (L91–L110): `redis` still runs `redis-server --appendonly yes` with **no `--requirepass`**.
   - `infra/docker/docker-compose.prod.yml` (L30–L55, untracked): `redis` has **no `--requirepass`**, `qdrant` has **no `QDRANT__SERVICE__API_KEY`**, and `orchestrator` comments out `JULES_API_KEY` / `GITHUB_TOKEN` without `env_file:`.
3. **Compose Healthcheck & Container Security Gaps:**
   - `orchestration/docker-compose.yml` (L86): `postgres` healthcheck runs `pg_isready -U user -d jules` while `POSTGRES_USER` defaults to `jules` (causes false-unhealthy DB status).
   - `orchestration/docker-compose.yml` (L48–L65): `dashboard` (`nginx:alpine`) lacks `cap_drop: [ALL]` and `security_opt: [no-new-privileges:true]`.
   - `infra/docker/Dockerfile.openclaw`: Runs as `root` due to `/root/.openclaw` mount.
4. **Traefik Authentication Gaps (`INFRASTRUCTURE_VERIFICATION_PLAN.md`):**
   - `mission-control` (`controlmanager.cloud`), `orchestrator` (`controlmanager.cloud/orchestrator`), and `dashboard` (`agent.getxobelaeskola.cloud`) have **no Traefik `BasicAuth`, `ForwardAuth`, or `IPAllowList` middleware** in Compose labels.
5. **Unverified Runtime & Build Checks:**
   - `docker compose config`, `docker build`, `docker history`, and live VPS read-only verification (`INFRASTRUCTURE_VERIFICATION_PLAN.md` Section 2) remain **`NOT VERIFIED`** in this environment (`docker compose` CLI unavailable / sandboxed).
6. **Git, CI & Supply-Chain Blockers Blocking Clean Build:**
   - **Git corruption & missing tracked files (`GIT_INTEGRITY_REPORT.md`):** Corrupted packfile `pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` and 5 untracked source files imported by tracked code (`FullIntlLayout.tsx`, `BlogThumbnail.tsx`, `oauth-redirect.ts`, `session-hint.ts`, `env-validation.mjs`) block clean-clone Docker builds.
   - **`deploy-develop.yml` fallback (`HANDOFF.md`):** Still retains `find /root /home ... -name ".git"` fallback on L68.
   - **Root `package-lock.json` integrity (`SUPPLY_CHAIN_REPORT.md`):** `2,238` of `2,374` packages lack `integrity` and `resolved` metadata, and `npm audit` was blocked by sandbox offline mode.
