# Secret Inventory — `agenc-ia` (Mission 06)

**Repository Root:** `C:/Users/User/Desktop/agenc-ia`  
**Audit Branch / HEAD:** `develop` (`38e6689916d4e4e5c49f27ada5dfe09f28add813`)  
**Role:** Agent 4 — Rotation and Incident Response  
**Security Policy:** **Zero actual secret values are printed in this document.** All credential instances are identified strictly by variable/key name, credential format, byte/character length, non-reversible SHA-256 fingerprint prefix (where deduplicated), file path, line number, Git tracking status, and commit SHA. No production systems were accessed and no credentials were tested or rotated.

---

## 1. Executive Summary

Across the working tree, untracked local artifacts, backup directories, and Git history (`2,505` commits across `develop`, `main`, `production`, and feature branches), we identified **22 distinct credential/service categories** spanning **confirmed active/historical secret exposures**, **unauthenticated/weakly configured internal services**, and **false positives** (placeholders, `process.env` references, test fixtures, and public mobile client identifiers).

Key exposure vectors:
1. **Untracked `.env*` files & `staging_bundle.tar.gz`:** Four real `.env` / `.env.local` files exist on disk, and `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`168.11 MiB` / `176,271,360` bytes) packages `./.env.local` (`5,441` bytes) inside a truncated archive.
2. **Untracked debug scripts:** `debug_getxo_admins.js` and `debug_getxo_manafish.js` hardcode the Getxo Supabase `service_role` JWT.
3. **Tracked secrets in `HEAD`:** Hardcoded credentials remain committed in `HEAD` inside `.jules_bases/*`, `.agent/scripts/.jules_bases/jules_310/*`, `backups/antigravity_backup/*`, `n8n-manager/workflows/invoice_processing*.json`, `orchestration/index.js`, `orchestration/docker-compose.yml`, `orchestration/orchestrator-api/monitoring/docker-compose.monitoring.yml`, `Dockerfile`, and `.n8n_local/.n8n/*` (Mission 10 remediations in the root working tree are uncommitted).
4. **Git history exposures:** `.env` (`7` commits, e.g., `50bb4d0d`), `apps/getxobelaeskola-web/.env.local` (`2` commits, `0bebce36`), and `n8n-manager/config.json` (`5` commits, e.g., `fc9d6adc`) contain live-format production/service secrets in reachable Git history.

---

## 2. Confirmed Credential Exposures

> **Deduplication note:** `sha=<10-hex>` denotes the first 10 hex characters of `SHA-256(value)` used strictly to confirm whether two exposures hold the exact same secret without disclosing the value.

### 2.1 Supabase (`xbledhifomblirxurtyv` — Getxo Bela Eskola & `bsbcwvunzaseehsyraka` — Mana Congelados)

| Credential Type | File Path / Commit | Line | Tracked | Confirmed vs FP | Active Status Assessment (Untested) |
|---|---|---|---|---|---|
| Supabase `service_role` JWT (`ref=xbledhifomblirxurtyv`, len 219, `sha=545515d365`) | `.env.local` | L3 | Untracked (`.gitignore:40`) | **Confirmed** | **Likely Active** — Shared across local env, debug scripts, and Git history (`50bb4d0d`, `0bebce36`). Full RLS bypass privilege. |
| Supabase `service_role` JWT (`ref=xbledhifomblirxurtyv`, `sha=545515d365`) | `apps/getxobelaeskola-web/.env.local` | L3 | Untracked (`apps/getxobelaeskola-web/.gitignore:5`) | **Confirmed** | **Likely Active** — Identical to root `.env.local`. |
| Supabase `service_role` JWT (`ref=xbledhifomblirxurtyv`, `sha=545515d365`) | `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`./.env.local`) | — | Untracked (`apps/getxobelaeskola-web/.gitignore:19`) | **Confirmed** | **Likely Active** — Archived copy of `apps/getxobelaeskola-web/.env.local`. |
| Supabase `service_role` JWT (`ref=xbledhifomblirxurtyv`, `sha=545515d365`) | `debug_getxo_admins.js` | L4 | Untracked (`.gitignore:55`) | **Confirmed** | **Likely Active** — Hardcoded literal `SERVICE_ROLE_KEY`. |
| Supabase `service_role` JWT (`ref=xbledhifomblirxurtyv`, `sha=545515d365`) | `debug_getxo_manafish.js` | L5 | Untracked (`.gitignore:55`) | **Confirmed** | **Likely Active** — Hardcoded literal `SERVICE_ROLE_KEY`. |
| Supabase `service_role` JWT (`ref=xbledhifomblirxurtyv`, `sha=545515d365`) | Git history `.env` (`50bb4d0d` & earlier) and `apps/getxobelaeskola-web/.env.local` (`0bebce36`) | — | **Git History** | **Confirmed** | **Likely Active** — Identical hash to current local env; exposed to anyone with repo history access. |
| Supabase `anon` JWT (`ref=xbledhifomblirxurtyv`, len 208, `sha=41ccf6c64d`) | `.env.local` (L2), `apps/getxobelaeskola-web/.env.local` (L2), `staging_bundle.tar.gz`, Git `0bebce36` | L2 | Untracked / Git History | **Confirmed (Public Client Key)** | **Likely Active** — Public by design (exposed in browser bundles), but must be rotated if JWT secret is rotated. |
| Supabase `service_role` JWT (`ref=bsbcwvunzaseehsyraka`, len 219, `sha=c6ad1ce6d4`) | `apps/mana-congelados/.env.local` | L3 | Untracked (`.gitignore:40`) | **Confirmed** | **Unknown / Potentially Active** — Separate Supabase project (`bsbcwvunzaseehsyraka`). |
| Supabase `anon` JWT (`ref=bsbcwvunzaseehsyraka`, len 208, `sha=891a146af5`) | `apps/mana-congelados/.env.local` | L2 | Untracked (`.gitignore:40`) | **Confirmed (Public Client Key)** | **Unknown / Potentially Active** — Coupled with project `bsbcwvunzaseehsyraka` JWT secret. |

### 2.2 Stripe

| Credential Type | File Path / Commit | Line | Tracked | Confirmed vs FP | Active Status Assessment (Untested) |
|---|---|---|---|---|---|
| Stripe Test Secret Key (`sk_test_*`, len 107, `sha=1600e28f80`) | `.env.local`, Git history `.env` (`50bb4d0d`) | L9 | Untracked / Git History | **Confirmed** | **Potentially Active (Test Mode)** — Same key committed in Git history `50bb4d0d`. |
| Stripe Test Secret Key (`sk_test_*`, len 107, `sha=b29aae6b05`) | `apps/getxobelaeskola-web/.env.local`, `staging_bundle.tar.gz` (`./.env.local`) | L9 | Untracked | **Confirmed** | **Potentially Active (Test Mode)** — Distinct test key from root `.env.local`. |
| Stripe Webhook Secret (`whsec_*`, len 38, `sha=6ae4fe01e3`) | `.env.local`, `apps/getxobelaeskola-web/.env.local`, `staging_bundle.tar.gz`, Git `50bb4d0d` | L10 | Untracked / Git History | **Confirmed** | **Potentially Active** — Shared across local env and Git history; allows forging webhook payloads if matching endpoint is live. |
| Stripe Test Publishable Key (`pk_test_*`, len 107, `sha=33a8a5d492`) | `.env.local`, `apps/getxobelaeskola-web/.env.local`, `staging_bundle.tar.gz`, Git `50bb4d0d` | L8 | Untracked / Git History | **Confirmed (Public Client Key)** | **Potentially Active (Test Mode)** — Low sensitivity (`pk_test_`), rotate alongside `sk_test_` if test account is replaced. |
| Stripe Test Secret & Publishable Keys (`sk_test_*` `sha=b5a2723a88`, `pk_test_*` `sha=abd4425252`) | `apps/mana-congelados/.env.local` | L10–L11 | Untracked | **Confirmed** | **Unknown / Potentially Active (Test Mode)** — Separate Stripe account/sandbox for `mana-congelados`. |

### 2.3 Google (Service Account, Gemini / AI Studio, Maps, Firebase)

| Credential Type | File Path / Commit | Line | Tracked | Confirmed vs FP | Active Status Assessment (Untested) |
|---|---|---|---|---|---|
| Google Service Account RSA Private Key (`GOOGLE_PRIVATE_KEY`, PEM len 1732, `sha=90d4fc2a06`) + `GOOGLE_SERVICE_ACCOUNT_EMAIL` (`sha=c0557a0cd2`) + `GOOGLE_CALENDAR_ID` (`sha=10807da818`) | `.env.local` (L14–L16), `apps/getxobelaeskola-web/.env.local` (L14–L16), `staging_bundle.tar.gz`, Git history `.env` (`50bb4d0d`) | L14–L16 | Untracked / Git History | **Confirmed** | **Likely Active (High Risk)** — Identical key in Git history and active local `.env.local`; grants full read/write access to the school's Google Calendar. |
| Google Gemini API Key (`GEMINI_API_KEY`, `AIza*`, len 39, `sha=8ab5007596`) | `packages/ai-orchestrator/antigravity-core/orchestration/.env` | L4 | Untracked (`.gitignore:39`) | **Confirmed** | **Potentially Active** — Live-format Google AI key on disk. |
| Google AI Studio Keys (`GOOGLE_AI_STUDIO_KEYS`, comma-separated `AIza*` list, len 159, `sha=3be928320a`) | `apps/mana-congelados/.env.local` | L7 | Untracked (`.gitignore:40`) | **Confirmed** | **Potentially Active** — Multi-key rotation pool exposed in `mana-congelados`. |
| Google Maps API Key (`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `AIza*`, len 39, `sha=5a34d65ed4`) | `apps/mana-congelados/.env.local` | L6 | Untracked (`.gitignore:40`) | **Confirmed (Client Key)** | **Potentially Active** — Public by nature in browser/Maps JS, but vulnerable to quota abuse unless HTTP referrer restrictions are enforced. |
| Firebase Android Client API Keys (`current_key`, `AIza*`, len 39) | `android/app/google-services.json` (L18), `apps/mission-control-ui/android/app/google-services.json` (L18, L37) | L18, L37 | **Tracked (`HEAD`)** | **Confirmed (Client Identifier)** | **Active (Low Risk if restricted)** — Standard Firebase Android client keys; verify Android package/SHA-1 restrictions in GCP Console. |

### 2.4 Telegram

| Credential Type | File Path / Commit | Line | Tracked | Confirmed vs FP | Active Status Assessment (Untested) |
|---|---|---|---|---|---|
| Telegram Bot Token #1 (`OPENCLAW_TELEGRAM_TOKEN` / `TELEGRAM_BOT_TOKEN`, len 46, `sha=0cbe0df5af`) | `.jules_bases/jules_284/docker-compose.openclaw.yml` (L35), `.jules_bases/jules_285/docker-compose.openclaw.yml` (L35), `.agent/scripts/.jules_bases/jules_310/docker-compose.openclaw.yml` (L35), Git history `.env` (`50bb4d0d`) | L35 | **Tracked (`HEAD`)** & Git History | **Confirmed** | **Likely Active (Compromised)** — Exposed in `HEAD` across 3 tracked files and flagged by `scripts/secret-scan.mjs`. |
| Telegram Bot Token #2 (len 46, `sha=aedf0710bf`) | `backups/antigravity_backup/orchestrator-api/monitor.js` | L4 | **Tracked (`HEAD`)** | **Confirmed** | **Potentially Active (Compromised)** — Distinct Telegram bot token hardcoded in tracked backup file; flagged by `scripts/secret-scan.mjs`. |

### 2.5 OpenClaw

| Credential Type | File Path / Commit | Line | Tracked | Confirmed vs FP | Active Status Assessment (Untested) |
|---|---|---|---|---|---|
| OpenClaw Gateway Token (`OPENCLAW_GATEWAY_TOKEN` / `GATEWAY_TOKEN`, hardcoded literal, len 15) | `.jules_bases/jules_284/docker-compose.openclaw.yml` (L38), `.jules_bases/jules_285/docker-compose.openclaw.yml` (L38), `.agent/scripts/.jules_bases/jules_310/docker-compose.openclaw.yml` (L38), `backups/antigravity_backup/lib/clawdbot-bridge.js` (L22) | L38 / L22 | **Tracked (`HEAD`)** | **Confirmed** | **Potentially Active (Compromised)** — Remediated in `infra/docker/docker-compose.openclaw.yml` (untracked) and `orchestration/lib/clawdbot-bridge.js` (to `process.env`), but literal token remains in tracked `.jules_bases/*` and `backups/`. |

### 2.6 Qdrant, PostgreSQL, Grafana, Redis & Orchestrator Auth

| Credential Type | File Path / Commit | Line | Tracked | Confirmed vs FP | Active Status Assessment (Untested) |
|---|---|---|---|---|---|
| Qdrant API Key (`QDRANT_API_KEY`, len 26, `sha=23285ad55c`) | `packages/ai-orchestrator/antigravity-core/orchestration/.env` | L2 | Untracked (`.gitignore:39`) | **Confirmed** | **Potentially Active** — Static internal Qdrant API key used by orchestrator/n8n. |
| Qdrant API Key (`QDRANT__SERVICE__API_KEY`, hardcoded literal, len 26) | `HEAD:orchestration/docker-compose.yml` (L142 in `HEAD`; remediated in working tree L166) | L142 (`HEAD`) | **Tracked (`HEAD`)** | **Confirmed (Remediated in Working Tree)** | **Likely Active if Compose deployed from `develop` HEAD** — Uncommitted working tree change leaves `HEAD` exposed. |
| Qdrant Unauthenticated Instance | `infra/docker/docker-compose.prod.yml` | L43–L55 | Untracked | **Confirmed Config Gap** | **Exposed if deployed** — Runs `qdrant/qdrant` without `QDRANT__SERVICE__API_KEY`. |
| PostgreSQL Password & `DATABASE_URL` (`POSTGRES_PASSWORD` weak literal) | `HEAD:orchestration/docker-compose.yml` (L12, L68 in `HEAD`), `backups/antigravity_backup/docker-compose.yml` (L12, L54), `backups/antigravity_backup/orchestrator-api/.github/workflows/deploy.yml` (L22, L56, L64), `orchestration/orchestrator-api/.github/workflows/deploy.yml` (L22, L56, L64) | Various | **Tracked (`HEAD`)** | **Confirmed** | **Potentially Active (Internal DB)** — Remediated in working tree `orchestration/docker-compose.yml` only; still in `HEAD`, `backups/`, and `orchestrator-api/.github/workflows/deploy.yml`. |
| Grafana Admin Password (`GF_SECURITY_ADMIN_PASSWORD` default literal) | `HEAD:orchestration/docker-compose.yml` (L125 in `HEAD`), `HEAD:orchestration/orchestrator-api/monitoring/docker-compose.monitoring.yml` (L26 in `HEAD`), `backups/antigravity_backup/docker-compose.yml` (L111), `backups/antigravity_backup/orchestrator-api/monitoring/docker-compose.monitoring.yml` (L26) | Various | **Tracked (`HEAD`)** | **Confirmed** | **Potentially Active** — Remediated in working tree Compose files only; still in `HEAD` and `backups/`. |
| Orchestrator Dashboard Admin Password (`correctPassword` fallback literal, len 18, `sha=e738143baf`) | `orchestration/index.js` (L2561), `backups/antigravity_backup/index.js` (L2496), `.jules_bases/jules_284/orchestration/index.js` (L2455, L5141), `.jules_bases/jules_285/orchestration/index.js` (L2455, L5141), `.agent/scripts/.jules_bases/jules_310/orchestration/index.js` (L2455, L5141) | L2561 / L2496 / L2455 / L5141 | **Tracked (`HEAD`)** | **Confirmed** | **Likely Active if `ORCHESTRATOR_PASSWORD` unset** — Hardcoded fallback allows admin auth whenever env var is omitted. |
| Orchestrator Self-Healing Key (`ORCHESTRATOR_FIX_KEY`, static string) | `orchestration/.env.example` (L66), `backups/antigravity_backup/.env.example` (L66) | L66 | **Tracked (`HEAD`)** | **Confirmed Weak Default** | **Potentially Active if copied verbatim from `.env.example`** — Non-placeholder static key in example file. |
| Redis Unauthenticated Service (`redis-server --appendonly yes`, no `requirepass`) | `orchestration/docker-compose.yml` (L91–L110), `infra/docker/docker-compose.prod.yml` (L30–L41), `scripts/install_evolution.js` (L35–L38) | — | Tracked / Untracked | **Confirmed Auth Gap** | **Active (No Auth)** — No password configured in Compose; relies solely on Docker network isolation & `127.0.0.1` loopback binding. |

### 2.7 n8n & LlamaCloud (Workflows / Local State)

| Credential Type | File Path / Commit | Line | Tracked | Confirmed vs FP | Active Status Assessment (Untested) |
|---|---|---|---|---|---|
| n8n Encryption Key (`encryptionKey`, 32-char string) | `.n8n_local/.n8n/config` | L2 | **Tracked (`HEAD`)** | **Confirmed** | **Local Dev / Potentially Shared** — Allows decrypting any credentials stored in `.n8n_local` SQLite DBs. |
| n8n Local SQLite DB & WAL (`database.sqlite`, `-shm`, `-wal`, owner `getxobelaeskola@gmail.com`) | `.n8n_local/.n8n/database.sqlite*` | — | **Tracked (`HEAD`)** | **Confirmed** | **Local Dev State (4.74 MB total)** — Contains n8n owner account/password hash and `4.12 MB` uncommitted WAL frames (`database.sqlite-shm` dirty in working tree). `credentials_entity` is `0` rows in main DB table. |
| n8n API JWT Token (`apiKey`, 267-char JWT) | Git history `n8n-manager/config.json` (`fc9d6adc`, `790ed2d7`, `36ad3129`, `cb1941ce`, `09fa7a12`) | L3 | **Git History** (remediated in `HEAD` to 14-char string) | **Confirmed** | **Likely Active / Legacy Compromise** — Real 267-char n8n JWT exposed across 5 commits for the VPS n8n instance (`baseUrl` in `config.json`). |
| LlamaCloud API Key (`Authorization: Bearer <52-char>`, `sha=3e2fe3bfcb`) | `n8n-manager/workflows/invoice_processing.json` (`Upload`, `Status`, `Get` nodes), `n8n-manager/workflows/invoice_processing_drive___financial_report_fo5YcBW1yw1abXmjbYWnm.json` (`Upload`, `Status`, `Get` nodes) | Multiple | **Tracked (`HEAD`)** | **Confirmed** | **Likely Active** — Hardcoded Bearer token calling `https://api.cloud.llamaindex.ai/api/v1/parsing/...` in tracked n8n workflow JSONs (missed by `secret-scan.mjs`). |

### 2.8 Resend, Notion, Weather APIs (OpenWeatherMap, Stormglass, Euskalmet), GitHub, HuggingFace

| Credential Type | File Path / Commit | Line | Tracked | Confirmed vs FP | Active Status Assessment (Untested) |
|---|---|---|---|---|---|
| Resend API Key (`RESEND_API_KEY`, `re_*`, len 36, `sha=3929ca43ff`) | `apps/getxobelaeskola-web/.env.local` (L31), `staging_bundle.tar.gz` (`./.env.local`) | L31 | Untracked | **Confirmed** | **Likely Active** — Used by `src/lib/resend.ts` for transactional emails. |
| Notion Integration Token (`NOTION_TOKEN`, `ntn_*`, len 50, `sha=4ad289f472`) | `.env.local` (L28), `apps/getxobelaeskola-web/.env.local` (L28), `staging_bundle.tar.gz` (`./.env.local`) | L28 | Untracked | **Confirmed** | **Likely Active** — Used by `src/lib/services/notion-sync.ts` and admin Notion routes. |
| OpenWeatherMap API Key (`OPENWEATHERMAP_API_KEY`, 32-char hex, `sha=bea1c0588a`) | `.env.local` (L19), `apps/getxobelaeskola-web/.env.local` (L19), `staging_bundle.tar.gz`, Git history `.env` (`50bb4d0d`) | L19 | Untracked / Git History | **Confirmed** | **Legacy / Potentially Active** — No active code consumer found in `apps/getxobelaeskola-web/src`, though `HEAD:docker-compose.yml` referenced `OPEN_WEATHER_API_KEY`. Rotate because committed in `50bb4d0d`. |
| Stormglass API Key (`STORMGLASS_API_KEY`, len 73, `sha=ff52e4964b`) | `.env.local` (L20), `apps/getxobelaeskola-web/.env.local` (L20), `staging_bundle.tar.gz`, Git history `.env` (`50bb4d0d`) | L20 | Untracked / Git History | **Confirmed** | **Legacy / Potentially Active** — No active code consumer found in `apps/getxobelaeskola-web/src`. Rotate because committed in `50bb4d0d`. |
| Euskalmet RSA Private Key (`EUSKALMET_PRIVATE_KEY`, PEM len 1680, `sha=4dd45fd1e0`) + Public Key (`sha=74f04a2fa1`) + Email (`sha=c04b0e5033`) | `.env.local` (L23–L25), `apps/getxobelaeskola-web/.env.local` (L23–L25), `staging_bundle.tar.gz`, Git history `.env` (`50bb4d0d`, `ab26f893`) | L23–L25 | Untracked / Git History | **Confirmed** | **Likely Active (Compromised)** — Active weather & alert consumer (`src/lib/euskalmet.ts`, `/api/weather`, `/api/cron/check-alerts`, `scripts/sync-environmental-data.js`); RSA private key was committed in Git history (`50bb4d0d`). |
| GitHub PAT (`GITHUB_TOKEN`, `ghp_*`, len 40, `sha=9b2cb9737a`) | `packages/ai-orchestrator/antigravity-core/orchestration/.env` | L5 | Untracked (`.gitignore:39`) | **Confirmed** | **Potentially Active** — Classic `ghp_` PAT stored unencrypted on disk. |
| HuggingFace Token (`HF_TOKEN`, `hf_*`, len 37, `sha=4cb7087f62`) | `packages/ai-orchestrator/antigravity-core/orchestration/.env` | L8 | Untracked (`.gitignore:39`) | **Confirmed** | **Potentially Active** — Live-format HF token stored unencrypted on disk. |

### 2.9 SSH, Evolution API & OpenRouter (Infrastructure Metadata & Env Consumers)

| Credential / Exposure Type | File Path / Commit | Line | Tracked | Confirmed vs FP | Active Status Assessment (Untested) |
|---|---|---|---|---|---|
| SSH Infrastructure Metadata (`vps.ip`, `vps.user`, `vps.sshKey` path `$HOME/.ssh/hostinger_getxo` / keygen) | `n8n-manager/config.json` (L5–L7), `scripts/gen_ssh.ps1` (L1), `scripts/install_evolution.js` (L3–L4 fallback IP/user), `scripts/deploy.sh` (L8) | Various | **Tracked (`HEAD`)** | **Confirmed Metadata / Infra Exposure** | **Active Infrastructure Target** — No private SSH key file (`*.pem`, `id_rsa`, `id_ed25519`, `hostinger_getxo`) was found inside the repo, but VPS IP, username, and key filename are exposed in tracked files. |
| Evolution API (`EVOLUTION_API_KEY`, `EVOLUTION_PG_PASSWORD`) | `scripts/install_evolution.js` | L5–L7, L29, L33, L46 | **Tracked (`HEAD`)** | **Env-Only (No Hardcoded Key)** | **Unknown (Live on VPS if `install_evolution.js` was run)** — Script reads `process.env.EVOLUTION_API_KEY` and `EVOLUTION_PG_PASSWORD` at deploy time; no literal key in repo. |
| OpenRouter API Key (`OPEN_ROUTER_API_KEY` / `OPENROUTER_API_KEY`) | Consumers in `orchestration/lib/openrouter-client.js`, `orchestration/orchestrator-api/src/lib/openrouter-client.js`, `infra/docker/docker-compose.openclaw.yml` (L41), `tmp/update_n8n_workflow.js` (L4) | Various | **Tracked (`HEAD`)** / Untracked | **Env-Only (No Hardcoded `sk-or-` in Repo)** | **Active in Runtime `.env` (Off-Repo)** — Zero literal `sk-or-` keys found in working tree or `HEAD`; runtime key lives in VPS `.env` / host environment and should be rotated out of caution if shared with compromised hosts/containers. |

---

## 3. False Positives & Verified Non-Secrets

The following items triggered generic pattern scanners (`Select-String`, regex scans) during triage and are **confirmed false positives**:

1. **Pure `process.env.*` / `${VAR}` Variable References:**
   - `orchestration/orchestrator-api/src/lib/qdrant-client.js:5`, `auditor-client.js:162`, `scripts/setup-qdrant.js:13`, `final_validation.js:46`, `tmp/fix_n8n_qdrant.js:6` — all read `process.env.QDRANT_API_KEY` with no hardcoded secret literal.
   - `scripts/install_evolution.js:5–7` (`sshPassword`, `evolutionApiKey`, `evolutionPgPassword`) and `scripts/sync-environmental-data.js:7–8,10` (`connectionString`, `EUSKALMET_PRIVATE_KEY`, `AEMET_API_KEY`) — read from `process.env` (note: `scripts/install_evolution.js:3–4` and `scripts/sync-environmental-data.js:9` do have non-secret IP/email fallbacks).
   - `orchestration/lib/clawdbot-bridge.js:26` — remediated to `process.env.OPENCLAW_GATEWAY_TOKEN || process.env.CLAWDBOT_GATEWAY_TOKEN`.
   - `supabase/config.toml` (L95, L277, L309, L386, L388) and `apps/getxobelaeskola-web/supabase/config.toml:95` — all use `env(...)` substitution syntax.
   - `n8n-manager/config.json:3` (`HEAD`) — `apiKey` is a 14-char placeholder/template string (whereas historical commits `fc9d6adc`–`09fa7a12` contained a real 267-char JWT).
2. **Explicit Placeholders in `.env*` and Templates:**
   - `IOT_API_KEY` and `INTERNAL_API_SECRET` in `.env.local` (L4–L5), `apps/getxobelaeskola-web/.env.local` (L4–L5), and Git `0bebce36` — identical 21-char placeholder string (`sha=106cde9494`).
   - `EUSKALMET_PRIVATE_KEY` in Git `0bebce36:apps/getxobelaeskola-web/.env.local` — 21-char placeholder (`sha=106cde9494`), whereas `50bb4d0d:.env` and current `.env.local` hold the real 1680-char RSA key.
   - `STRIPE_WEBHOOK_SECRET` (len 19) and `RESEND_API_KEY` (len 16) in `apps/mana-congelados/.env.local` (L12, L15) — placeholder values.
   - `.env.example`, `apps/getxobelaeskola-web/.env.example`, `apps/getxobelaeskola-web/.env.production.example`, `apps/inmobiliaria-demo/.env.example`, `orchestration/.env.example`, `backups/antigravity_backup/.env.example` — template placeholders (except `ORCHESTRATOR_FIX_KEY` in `orchestration/.env.example:66`, flagged as a weak static default above).
   - `orchestration/lib/pg-client.js:9`, `token-logger.js:9`, `db-client.js:10`, `init_token_db.js:8` — `postgresql://user:password@localhost:5432/...` local fallback strings.
3. **Test Suites, Documentation & Tooling Caches:**
   - `apps/getxobelaeskola-web/src/lib/supabase/env-validation.test.ts` — synthetic test JWTs/URLs.
   - `DOCKER_HARDENING_REPORT.md` — remediation report prose referencing variable names and legacy literal names.
   - `.n8n_local/.cache/n8n/public/assets/*Credential*` and `*Secrets*` — static n8n frontend UI bundle assets, not credential stores.
   - `orchestration/orchestrator-api/monitoring/prometheus.yml` — job names and paths (`metrics_path`).
   - `n8n-manager/workflows/invoice_processing*.json` — `Bearer` matches were **confirmed** real LlamaCloud tokens, whereas the other 8 workflow JSONs only contain n8n credential ID metadata (`has_credentials_refs=True`, `0` literal secret tokens).
