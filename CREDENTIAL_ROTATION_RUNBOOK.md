# Credential Rotation & Incident Response Runbook — `agenc-ia` (Mission 06)

**Repository Root:** `C:/Users/User/Desktop/agenc-ia`  
**Role:** Agent 4 — Rotation and Incident Response  
**Safety Constraints:** **NEVER execute these commands without authorization.** No production credentials were rotated, revoked, or tested during authoring. Replace all `<NEW_...>`, `<OLD_...>`, and `<VPS_...>` placeholders with securely generated values in an isolated operator terminal.

---

## Rotation Priority Order (Summary Matrix)

| Priority | Services | Rationale |
|---|---|---|
| **P0 — Immediate (Critical)** | Supabase (`xbledhifomblirxurtyv`), Google Service Account (`GOOGLE_PRIVATE_KEY`), Euskalmet (`EUSKALMET_PRIVATE_KEY`), Telegram Bot Tokens, GitHub (`GITHUB_TOKEN`), SSH (`hostinger_getxo`), n8n (`N8N_API_KEY` / `.n8n_local` + LlamaCloud), OpenClaw (`OPENCLAW_GATEWAY_TOKEN`) | Exposed directly in Git history or `HEAD`, full RLS bypass / repo write / VPS shell / calendar / weather-alert impersonation / bot takeover. |
| **P1 — High** | PostgreSQL (`POSTGRES_PASSWORD`), Qdrant (`QDRANT_API_KEY`), Redis (`requirepass` enablement), Grafana (`GF_SECURITY_ADMIN_PASSWORD`), Stripe (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`), Notion (`NOTION_TOKEN`), Resend (`RESEND_API_KEY`), Evolution API (`EVOLUTION_API_KEY`), Orchestrator Admin (`ORCHESTRATOR_PASSWORD`) | Internal DBs with weak/default passwords in `HEAD`, payment/email/CMS keys in `.env.local` + `staging_bundle.tar.gz`, or unauthenticated Redis/Qdrant containers. |
| **P2 — Medium** | Supabase (`bsbcwvunzaseehsyraka` — `mana-congelados`), Google Gemini / AI Studio (`GEMINI_API_KEY`, `GOOGLE_AI_STUDIO_KEYS`), OpenRouter (`OPEN_ROUTER_API_KEY`), HuggingFace (`HF_TOKEN`), OpenWeatherMap (`OPENWEATHERMAP_API_KEY`), Stormglass (`STORMGLASS_API_KEY`) | Untracked `.env*` exposures, historical legacy weather keys, or off-repo runtime keys potentially co-located on compromised hosts. |
| **P3 — Low / Verification Only** | Google Maps (`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`), Firebase Android (`google-services.json`), `ORCHESTRATOR_FIX_KEY` | Public client identifiers requiring GCP API restrictions (HTTP referrer / Android SHA-1) or static example-file cleanup. |

---

## 1. Supabase

- **Service:** Supabase (`xbledhifomblirxurtyv` — Getxo Bela Eskola prod; `bsbcwvunzaseehsyraka` — Mana Congelados; plus any isolated `develop` project).
- **Location of exposure:**
  - `xbledhifomblirxurtyv` (`SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`): `.env.local` (L2–L3), `apps/getxobelaeskola-web/.env.local` (L2–L3), `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`./.env.local`), `debug_getxo_admins.js` (L4), `debug_getxo_manafish.js` (L5), Git history `.env` (`50bb4d0d`) and `apps/getxobelaeskola-web/.env.local` (`0bebce36`), `HEAD:Dockerfile` (L23–L24 build args).
  - `bsbcwvunzaseehsyraka`: `apps/mana-congelados/.env.local` (L2–L3).
- **Known consumers:**
  - `apps/getxobelaeskola-web/src/lib/supabase/admin.ts`, `client.ts`, `server.ts`, `middleware.ts`, `env-validation.mjs`, `src/lib/metering.ts`, `src/app/api/module/[id]/route.ts`, `src/app/actions/stripe.ts`, `src/app/sitemap.ts`, `src/app/api/admin/**`.
  - CI/CD: `.github/workflows/android-build.yml`, `dispatch-receiver.yml` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
  - VPS runtime: `../.env.production` (symlinked by `deploy-getxobelaeskola.yml`), `../.env.develop` (symlinked by `deploy-develop.yml`), `scripts/deploy.sh`.
- **Confirmed active status:** **Likely Active** (`xbledhifomblirxurtyv` is the production Getxo Supabase project referenced in `env-validation.mjs`); `bsbcwvunzaseehsyraka` is **Potentially Active** (unverified).
- **Rotation priority:** **P0 — Immediate** (`xbledhifomblirxurtyv`); **P2 — Medium** (`bsbcwvunzaseehsyraka`).
- **Required dependencies:** Rotating the Supabase JWT secret invalidates **both** `ANON_KEY` and `SERVICE_ROLE_KEY` AND all active user sessions! Must update GitHub Actions secrets (`NEXT_PUBLIC_SUPABASE_ANON_KEY`), VPS `.env.production` / `.env`, local `.env.local`, and rebuild Next.js image (`NEXT_PUBLIC_SUPABASE_ANON_KEY` is baked at build time). Prefer Supabase **Asymmetric JWT Signing Keys** or **Secret API Keys (`sb_secret_*`)** if supported to allow zero-downtime overlap.
- **Validation procedure:** Verify `NEXT_PUBLIC_SUPABASE_URL` + new `ANON_KEY` + new `SERVICE_ROLE_KEY` pass `env-validation.mjs`, `/api/health` returns `200`, and an authenticated admin API route succeeds with the new key while the old key returns `401 Invalid API key`.
- **Revocation procedure:** In Supabase Dashboard -> Project Settings -> API (or JWT Keys), rotate the Legacy JWT Secret (which revokes old `anon` and `service_role` JWTs) or revoke the compromised `sb_secret_*` key after cutover.
- **Rollback procedure:** Keep a pre-deploy Docker image tag (`getxo-web:pre-deploy-*`). If using Supabase asymmetric/API-key rotation, keep the previous key active during a 15-minute grace window so rollback only requires restoring the previous `.env.production` and restarting `web`. (Note: Legacy JWT Secret rotation is irreversible—users simply re-authenticate.)
- **Exact operator commands:**
  ```bash
  # 1. Update VPS production .env (never print values to stdout)
  ssh -i ~/.ssh/hostinger_getxo "$VPS_USER@$VPS_HOST" 'umask 077 && nano /opt/getxo-sailing/.env.production'
  # 2. Update GitHub Actions secret for ANON_KEY (used in android-build & dispatch-receiver)
  gh secret set NEXT_PUBLIC_SUPABASE_ANON_KEY --repo ibaitelexfree-creator/agenc-ia
  # 3. Rebuild & restart web container on VPS (required because ANON_KEY is NEXT_PUBLIC_*)
  ssh -i ~/.ssh/hostinger_getxo "$VPS_USER@$VPS_HOST" 'cd /opt/getxo-sailing && docker compose up -d --build web'
  # 4. Validate old key fails (expect HTTP 401) and new key succeeds (expect HTTP 200)
  curl -s -o /dev/null -w "%{http_code}\n" -H "apikey: $OLD_SERVICE_ROLE_KEY" "https://xbledhifomblirxurtyv.supabase.co/rest/v1/"
  curl -s -o /dev/null -w "%{http_code}\n" -H "apikey: $NEW_SERVICE_ROLE_KEY" "https://xbledhifomblirxurtyv.supabase.co/rest/v1/"
  ```

---

## 2. PostgreSQL

- **Service:** PostgreSQL (`orchestrator-db` in `orchestration/docker-compose.yml` and `postgres-evolution` in `scripts/install_evolution.js`).
- **Location of exposure:** `HEAD:orchestration/docker-compose.yml` (L12, L68), `backups/antigravity_backup/docker-compose.yml` (L12, L54), `orchestration/orchestrator-api/.github/workflows/deploy.yml` (L22, L56, L64), `backups/antigravity_backup/orchestrator-api/.github/workflows/deploy.yml`.
- **Known consumers:** `jules-api` (`orchestration/orchestrator-api/src/lib/db-client.js`, `auditor-client.js`), `orchestration/lib/pg-client.js`, `orchestration/lib/token-logger.js`, `orchestration/scripts/init_token_db.js`, `evolution-api` (`DATABASE_CONNECTION_URI` in `scripts/install_evolution.js`). Also note `orchestration/docker-compose.yml:86` healthcheck uses `pg_isready -U user -d jules` instead of `${POSTGRES_USER:-jules}`.
- **Confirmed active status:** **Potentially Active (Internal Loopback/Docker Network)** — Remediated in working tree `orchestration/docker-compose.yml`, still committed in `HEAD`.
- **Rotation priority:** **P1 — High**.
- **Required dependencies:** Must update `POSTGRES_PASSWORD` in the running DB (`ALTER USER`), `.env` (`POSTGRES_PASSWORD` and `DATABASE_URL`), and restart `jules-api` (and `evolution-api` if using `postgres-evolution`).
- **Validation procedure:** Verify `psql` connection succeeds with `<NEW_PG_PASSWORD>`, fails with old default password, and `jules-orchestrator` `/api/v1/health` returns `200`.
- **Revocation procedure:** Executing `ALTER USER ... WITH PASSWORD` immediately invalidates the old password; ensure `pg_hba.conf` does not permit `trust` authentication on TCP sockets.
- **Rollback procedure:** Re-run `ALTER USER <user> WITH PASSWORD '<PREV_PG_PASSWORD>';` and restore previous `.env` `DATABASE_URL` + `POSTGRES_PASSWORD`, then `docker compose up -d jules-api`.
- **Exact operator commands:**
  ```bash
  NEW_PG_PASS=$(openssl rand -base64 32 | tr -d '/+=')
  # 1. Update live PostgreSQL user password inside orchestrator-db
  docker exec -i orchestrator-db psql -U "${POSTGRES_USER:-jules}" -d "${POSTGRES_DB:-jules}" \
    -c "ALTER USER ${POSTGRES_USER:-jules} WITH PASSWORD '${NEW_PG_PASS}';"
  # 2. Update POSTGRES_PASSWORD and DATABASE_URL in orchestration .env, then restart jules-api
  docker compose -f orchestration/docker-compose.yml up -d jules-api
  # 3. Validate old password is rejected and healthcheck passes
  docker exec -e PGPASSWORD=password orchestrator-db psql -h 127.0.0.1 -U "${POSTGRES_USER:-jules}" -d "${POSTGRES_DB:-jules}" -c "SELECT 1;" || echo "Old password rejected (OK)"
  curl -fsS http://127.0.0.1:3002/api/v1/health
  ```

---

## 3. Redis

- **Service:** Redis (`orchestrator-redis` in `orchestration/docker-compose.yml`, `redis` in `infra/docker/docker-compose.prod.yml`, `redis-evolution` in `scripts/install_evolution.js`).
- **Location of exposure:** `orchestration/docker-compose.yml` (L17, L91–L110), `infra/docker/docker-compose.prod.yml` (L12, L30–L41), `scripts/install_evolution.js` (L31, L35–L38). Currently **unauthenticated** (no `--requirepass` / ACL).
- **Known consumers:** `jules-api` (`REDIS_URL`), `orchestration/lib/rate-guard.js`, `orchestration/orchestrator-api/src/lib/rate-guard.js`, `orchestration/index.js`, `orchestration/stressor-hub.js`, `evolution-api` (`REDIS_URI`). (Note: `apps/getxobelaeskola-web/src/lib/security/rate-limit.ts` uses an in-memory `Map`, not Redis.)
- **Confirmed active status:** **Active (No Auth Configured)**.
- **Rotation priority:** **P1 — High**.
- **Required dependencies:** Update `redis` container `command:` (`--requirepass "${REDIS_PASSWORD}"`), add `REDIS_PASSWORD` and authenticated `REDIS_URL=redis://:${REDIS_PASSWORD}@redis:6379` to `.env`, and restart both `redis` and all consumers (`jules-api`, `orchestrator`, `evolution-api`).
- **Validation procedure:** Verify unauthenticated `redis-cli ping` returns `NOAUTH Authentication required`, authenticated `redis-cli -a "$NEW_REDIS_PASS" ping` returns `PONG`, and `jules-api` / `orchestrator` reconnect cleanly.
- **Revocation procedure:** Restarting `redis` with a new `--requirepass` (or `CONFIG SET requirepass` + `CONFIG REWRITE`) immediately invalidates all prior unauthenticated/old-password connections.
- **Rollback procedure:** Temporarily revert `--requirepass` / `REDIS_URL` in Compose & `.env` and `docker compose up -d redis jules-api` if a legacy client fails to parse auth URIs.
- **Exact operator commands:**
  ```bash
  NEW_REDIS_PASS=$(openssl rand -hex 24)
  # 1. Add REDIS_PASSWORD and update REDIS_URL=redis://:${NEW_REDIS_PASS}@redis:6379 in .env
  # 2. Update compose command to: redis-server --appendonly yes --requirepass "${REDIS_PASSWORD:?REDIS_PASSWORD must be set}"
  docker compose -f orchestration/docker-compose.yml up -d redis jules-api
  # 3. Validate NOAUTH without password and PONG with password
  docker exec orchestrator-redis redis-cli ping
  docker exec -e REDISCLI_AUTH="$NEW_REDIS_PASS" orchestrator-redis redis-cli ping
  ```

---

## 4. Qdrant

- **Service:** Qdrant Vector DB (`orchestrator-qdrant` in `orchestration/docker-compose.yml`, `qdrant` in `infra/docker/docker-compose.prod.yml`).
- **Location of exposure:** `packages/ai-orchestrator/antigravity-core/orchestration/.env` (L2, `sha=23285ad55c`), `HEAD:orchestration/docker-compose.yml` (L142 hardcoded `QDRANT__SERVICE__API_KEY`), `infra/docker/docker-compose.prod.yml` (L43–L55, missing `QDRANT__SERVICE__API_KEY`).
- **Known consumers:** `orchestration/orchestrator-api/src/lib/qdrant-client.js`, `auditor-client.js`, `scripts/setup-qdrant.js`, `final_validation.js`, `orchestration/lib/qdrant-client.js`, `orchestration/lib/clawdbot-bridge.js`, `orchestration/index.js`, `tmp/fix_n8n_qdrant.js` (n8n Qdrant HTTP nodes).
- **Confirmed active status:** **Potentially Active** (`orchestrator-qdrant` and `n8n` workflows).
- **Rotation priority:** **P1 — High**.
- **Required dependencies:** Update `QDRANT_API_KEY` in Compose `.env`, `packages/ai-orchestrator/antigravity-core/orchestration/.env`, and **n8n Qdrant HTTP request nodes/credentials** before restarting `qdrant` and `jules-api`. Add `QDRANT__SERVICE__API_KEY=${QDRANT_API_KEY:?...}` to `infra/docker/docker-compose.prod.yml`.
- **Validation procedure:** Verify `curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:6333/collections` returns `401`/`403` without header or with old key, and `200` with `api-key: $NEW_QDRANT_KEY`.
- **Revocation procedure:** Restarting `qdrant` container with the new `QDRANT__SERVICE__API_KEY` immediately revokes the old static key.
- **Rollback procedure:** Restore previous `QDRANT_API_KEY` in `.env` and restart `orchestrator-qdrant` + `jules-api`.
- **Exact operator commands:**
  ```bash
  NEW_QDRANT_KEY=$(openssl rand -hex 32)
  # 1. Set QDRANT_API_KEY="$NEW_QDRANT_KEY" in .env (and packages/ai-orchestrator/antigravity-core/orchestration/.env)
  # 2. Restart qdrant and jules-api
  docker compose -f orchestration/docker-compose.yml up -d qdrant jules-api
  # 3. Validate old key fails (401/403) and new key succeeds (200)
  curl -s -o /dev/null -w "%{http_code}\n" -H "api-key: $OLD_QDRANT_KEY" http://127.0.0.1:6333/collections
  curl -s -o /dev/null -w "%{http_code}\n" -H "api-key: $NEW_QDRANT_KEY" http://127.0.0.1:6333/collections
  ```

---

## 5. n8n (Plus Embedded LlamaCloud Key)

- **Service:** n8n Automation Server (`N8N_API_KEY`, `N8N_GATEWAY_SECRET`, `.n8n_local` `encryptionKey` + SQLite user DB) & LlamaCloud (`invoice_processing*.json`).
- **Location of exposure:**
  - `n8n-manager/config.json` (Git history commits `fc9d6adc`–`09fa7a12` contain a 267-char n8n JWT `apiKey` + VPS IP).
  - `.n8n_local/.n8n/config` (L2, `encryptionKey`, tracked in `HEAD`), `.n8n_local/.n8n/database.sqlite*` (tracked in `HEAD`, user `getxobelaeskola@gmail.com`).
  - `n8n-manager/workflows/invoice_processing.json` & `invoice_processing_drive___financial_report_fo5YcBW1yw1abXmjbYWnm.json` (hardcoded 52-char LlamaCloud Bearer key, `sha=3e2fe3bfcb`, tracked in `HEAD`).
- **Known consumers:** `n8n-manager/{pull-workflows,push-workflow,activate-workflow}.js`, `orchestration/{activate_n8n,check_n8n_sync,deactivate_n8n,mcp-n8n-server,n8n_utils,orchestrator}.js`, `orchestration/orchestrator-api/src/lib/n8n-client.js`, `apps/getxobelaeskola-web/src/lib/external-logger.ts`, `tmp/{fetch_n8n_exec,trigger_n8n,update_n8n_workflow}.js`.
- **Confirmed active status:** **Likely Active** (VPS n8n API JWT in Git history & LlamaCloud key in tracked workflows; `.n8n_local` is local dev state).
- **Rotation priority:** **P0 — Immediate**.
- **Required dependencies:** Rotating `N8N_API_KEY` affects `n8n-manager` and `orchestration` scripts; changing `N8N_ENCRYPTION_KEY` on a live n8n instance **corrupts decryption of existing credentials** unless all n8n credentials are re-saved/re-encrypted (`n8n export:credentials --decrypted` -> rotate key -> re-import). Also reset `getxobelaeskola@gmail.com` n8n UI password and move LlamaCloud key into n8n Credential store (`$credentials` / Header Auth).
- **Validation procedure:** Test `GET /api/v1/workflows` returns `401` with old `X-N8N-API-KEY` and `200` with new key; verify `invoice_processing` workflow executes using n8n Header Auth credential instead of hardcoded Bearer header; verify `.n8n_local` removed from Git tracking.
- **Revocation procedure:** Delete the compromised API key in n8n UI (`Settings -> API`), rotate n8n user password, revoke the LlamaCloud API key at `https://cloud.llamaindex.ai`, and `git rm -r --cached .n8n_local`.
- **Rollback procedure:** Export n8n workflows & decrypted credentials backup (`n8n export:workflow --all`, `n8n export:credentials --all --decrypted`) into an encrypted local backup before re-keying `N8N_ENCRYPTION_KEY`.
- **Exact operator commands:**
  ```bash
  # 1. On VPS n8n: delete old API key in n8n UI (Settings -> n8n API) and create new N8N_API_KEY
  # 2. Validate old key fails and new key succeeds
  curl -s -o /dev/null -w "%{http_code}\n" -H "X-N8N-API-KEY: $OLD_N8N_API_KEY" "$N8N_BASE_URL/api/v1/workflows"
  curl -s -o /dev/null -w "%{http_code}\n" -H "X-N8N-API-KEY: $NEW_N8N_API_KEY" "$N8N_BASE_URL/api/v1/workflows"
  # 3. Untrack .n8n_local locally (once authorized)
  git rm -r --cached .n8n_local
  # 4. Rotate LlamaCloud key in LlamaCloud Dashboard -> API Keys, then bind via n8n Credentials (remove literal Bearer from n8n-manager/workflows/invoice_processing*.json)
  ```

---

## 6. Stripe

- **Service:** Stripe (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`).
- **Location of exposure:** `.env.local` (L8–L10, `sk_test_` `sha=1600e28f80`, `whsec_` `sha=6ae4fe01e3`), `apps/getxobelaeskola-web/.env.local` (L8–L10, `sk_test_` `sha=b29aae6b05`, same `whsec_`), `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`./.env.local`), `apps/mana-congelados/.env.local` (L10–L11, `sk_test_` `sha=b5a2723a88`), Git history `.env` (`50bb4d0d`), `HEAD:Dockerfile` (L25–L26, L31).
- **Known consumers:** `apps/getxobelaeskola-web/src/lib/stripe.ts`, `src/app/api/webhook/route.ts`, `src/app/api/checkout/**`, `src/app/api/membership/**`, `src/app/actions/stripe.ts`, `apps/mana-congelados/*`, `.github/workflows/{android-build,dispatch-receiver}.yml`.
- **Confirmed active status:** **Potentially Active (Test Mode `sk_test_` / `pk_test_`)** — No `sk_live_` keys were found in the repository, though live keys on the VPS `.env.production` must be rotated if `HEAD:Dockerfile` `ARG` ever built them into image layers!
- **Rotation priority:** **P1 — High** (immediate if `sk_live_` was passed to `HEAD:Dockerfile` during prior builds).
- **Required dependencies:** Must update `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` together in `.env.production` / `.env.develop` / `.env.local` and restart `web` (and rebuild if `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` changes).
- **Validation procedure:** Run `stripe trigger checkout.session.completed` or verify `/api/webhook` accepts signed events with the new `whsec_` and returns `400` for signatures generated with the old `whsec_`.
- **Revocation procedure:** In Stripe Dashboard -> Developers -> API keys, roll/expire the secret key (set expiration window e.g. 1h or immediate) and roll the Webhook signing secret on the endpoint.
- **Rollback procedure:** Use Stripe's built-in "Roll key with expiration" (keeps old key valid for e.g. 1–24 hours during deployment) so rollback only requires restoring `.env` and restarting `web`.
- **Exact operator commands:**
  ```bash
  # Using Stripe CLI or Dashboard (Developers -> API keys / Webhooks -> Roll secret)
  # Update VPS .env files, then restart web
  ssh -i ~/.ssh/hostinger_getxo "$VPS_USER@$VPS_HOST" 'cd /opt/getxo-sailing && docker compose up -d web'
  # Verify old key is rejected once expired
  curl -s -u "$OLD_STRIPE_KEY:" https://api.stripe.com/v1/balance | grep -q "Invalid API Key" && echo "Old key revoked"
  ```

---

## 7. Google (Service Account, Gemini / AI Studio, Maps, Firebase)

- **Service:**
  - (a) Google Calendar Service Account (`GOOGLE_PRIVATE_KEY`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_CALENDAR_ID`)
  - (b) Google Gemini / AI Studio (`GEMINI_API_KEY`, `GOOGLE_AI_STUDIO_KEYS`)
  - (c) Google Maps (`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`)
  - (d) Firebase Admin / Android (`FIREBASE_SERVICE_ACCOUNT_KEY`, `FIREBASE_PRIVATE_KEY`, `android/app/google-services.json`, `apps/mission-control-ui/android/app/google-services.json`)
- **Location of exposure:**
  - (a) `.env.local` (L14–L16), `apps/getxobelaeskola-web/.env.local` (L14–L16), `staging_bundle.tar.gz`, Git history `.env` (`50bb4d0d`, `sha=90d4fc2a06`), `HEAD:Dockerfile` (L30).
  - (b) `packages/ai-orchestrator/antigravity-core/orchestration/.env` (L4), `apps/mana-congelados/.env.local` (L7).
  - (c) `apps/mana-congelados/.env.local` (L6).
  - (d) `android/app/google-services.json` (L18), `apps/mission-control-ui/android/app/google-services.json` (L18, L37).
- **Known consumers:** `apps/getxobelaeskola-web/src/lib/google-calendar.ts`, `src/app/api/academy/chatbot/route.ts` (`GOOGLE_AI_API_KEY`), `src/app/api/chat/route.ts` (`GOOGLE_API_KEY`), `src/lib/firebase-admin.ts`, `orchestration/lib/{flash-executor,gemini-client}.js`, `.github/workflows/{android-build,dispatch-receiver,mission-control-apk}.yml`.
- **Confirmed active status:** **Likely Active** (`GOOGLE_PRIVATE_KEY` in `.env.local` matches Git history `50bb4d0d`); **Potentially Active** (`GEMINI_API_KEY`, `GOOGLE_AI_STUDIO_KEYS`); **Active Client Key** (`google-services.json`).
- **Rotation priority:** **P0 — Immediate** (`GOOGLE_PRIVATE_KEY` Service Account); **P2 — Medium** (Gemini / AI Studio); **P3 — Low** (Maps & `google-services.json` — restrict rather than rotate unless unrestricted).
- **Required dependencies:** Update GitHub Actions secret `GOOGLE_PRIVATE_KEY` (used by `android-build.yml` and `dispatch-receiver.yml`), VPS `.env.production` / `.env.develop`, and local `.env.local`. Ensure newlines in `GOOGLE_PRIVATE_KEY` are escaped (`\n`) identically to `google-calendar.ts:8`.
- **Validation procedure:** Create a test calendar event or call `listGoogleEvents()` with the new Service Account key; verify `gcloud iam service-accounts keys list` shows only the new key ID. For AI Studio/Gemini, verify `generativelanguage.googleapis.com/v1beta/models?key=$NEW_KEY` returns `200` and old key returns `400/403`.
- **Revocation procedure:** Delete the compromised Service Account private key ID in GCP IAM (`gcloud iam service-accounts keys delete`); delete compromised API keys in GCP Credentials / AI Studio.
- **Rollback procedure:** GCP Service Accounts support multiple active keys simultaneously. Create the new key first, deploy and verify it across VPS and GitHub Secrets, and delete the old key ID only after validation passes.
- **Exact operator commands:**
  ```bash
  # 1. List existing keys on the compromised service account
  gcloud iam service-accounts keys list --iam-account="$GOOGLE_SERVICE_ACCOUNT_EMAIL"
  # 2. Create a new JSON key (keep old key temporarily for zero-downtime cutover)
  gcloud iam service-accounts keys create /tmp/new-sa-key.json --iam-account="$GOOGLE_SERVICE_ACCOUNT_EMAIL"
  # 3. Extract private_key into GitHub Secrets & VPS .env.production, redeploy web
  gh secret set GOOGLE_PRIVATE_KEY --repo ibaitelexfree-creator/agenc-ia
  # 4. Revoke the old key ID once verified (shred /tmp/new-sa-key.json afterwards)
  gcloud iam service-accounts keys delete <OLD_KEY_ID> --iam-account="$GOOGLE_SERVICE_ACCOUNT_EMAIL"
  shred -u /tmp/new-sa-key.json
  ```

---

## 8. Telegram

- **Service:** Telegram Bot API (`OPENCLAW_TELEGRAM_TOKEN`, `TELEGRAM_BOT_TOKEN`).
- **Location of exposure:**
  - Token #1 (`sha=0cbe0df5af`): `.jules_bases/jules_284/docker-compose.openclaw.yml` (L35), `.jules_bases/jules_285/docker-compose.openclaw.yml` (L35), `.agent/scripts/.jules_bases/jules_310/docker-compose.openclaw.yml` (L35), Git history `.env` (`50bb4d0d`).
  - Token #2 (`sha=aedf0710bf`): `backups/antigravity_backup/orchestrator-api/monitor.js` (L4).
- **Known consumers:** `infra/docker/docker-compose.openclaw.yml`, `orchestration/docker-compose.yml`, `orchestration/{index,lib/telegram,lib/telegram-inbound,lib/maestro,lib/token-logger,lib/visual-relay}.js`, `scripts/visual-bridge.ps1`, `HEAD:docker-compose.yml`.
- **Confirmed active status:** **Likely Active (Compromised)** — Both tokens are committed in `HEAD` and flagged by `scripts/secret-scan.mjs`.
- **Rotation priority:** **P0 — Immediate**.
- **Required dependencies:** Update `TELEGRAM_BOT_TOKEN` / `OPENCLAW_TELEGRAM_TOKEN` in VPS `.env`, `orchestration/.env`, and `openclaw` container environment (`getxo-control-manager`, `jules-orchestrator`, `nodejs-orchestrator`).
- **Validation procedure:** Call `https://api.telegram.org/bot${NEW_TOKEN}/getMe` (expect `{"ok":true}`) and `getMe` on old tokens (expect `401 Unauthorized`).
- **Revocation procedure:** Message `@BotFather` in Telegram -> `/revoke` -> select each compromised bot -> copy the newly generated token. (`/revoke` immediately invalidates the old token.)
- **Rollback procedure:** Telegram `/revoke` is immediate and irreversible; rollback consists of updating any missed consumer `.env` with the newly issued token and restarting the container.
- **Exact operator commands:**
  ```bash
  # 1. In Telegram @BotFather: run /revoke for both bots and store new tokens in env vars
  # 2. Update VPS .env files and restart OpenClaw + Orchestrator containers
  docker compose -f infra/docker/docker-compose.openclaw.yml up -d control-manager
  docker compose -f orchestration/docker-compose.yml up -d jules-api
  # 3. Validate old token is revoked (401) and new token works (200)
  curl -s -o /dev/null -w "%{http_code}\n" "https://api.telegram.org/bot${OLD_TG_TOKEN}/getMe"
  curl -s -o /dev/null -w "%{http_code}\n" "https://api.telegram.org/bot${NEW_TG_TOKEN}/getMe"
  ```

---

## 9. Evolution API

- **Service:** Evolution API (`EVOLUTION_API_KEY`, `EVOLUTION_PG_PASSWORD`, `redis-evolution`, `postgres-evolution`).
- **Location of exposure:** `scripts/install_evolution.js` (L3–L7, L29, L33, L46 — tracked script containing VPS IP fallback and wiring `AUTHENTICATION_API_KEY` / `API_KEY` and `DATABASE_CONNECTION_URI` from `process.env`). No literal API key was committed in the repo, but the host IP and deployment blueprint are exposed.
- **Known consumers:** `scripts/install_evolution.js` (`/root/evolution-api/docker-compose.yml` on VPS), `orchestration/index.js`, `orchestration/scripts/test-mcp-chain-jules-session-v3.ps1`.
- **Confirmed active status:** **Unknown (Active on VPS if `install_evolution.js` was deployed)**.
- **Rotation priority:** **P1 — High**.
- **Required dependencies:** Rotate both `AUTHENTICATION_API_KEY` (`EVOLUTION_API_KEY`) and `postgres-evolution` password (`EVOLUTION_PG_PASSWORD`) in `/root/evolution-api/docker-compose.yml` (convert to `.env` + `env_file:` rather than inline values in generated compose YAML), plus update any n8n WhatsApp/Evolution workflows.
- **Validation procedure:** Verify `curl -H "apikey: $OLD_KEY" http://127.0.0.1:8080/instance/fetchInstances` returns `401` and `$NEW_KEY` returns `200`.
- **Revocation procedure:** Recreating the `evolution-api` container with the new `AUTHENTICATION_API_KEY` immediately invalidates the old key.
- **Rollback procedure:** Restore backup `/root/evolution-api/docker-compose.yml.bak` and run `docker compose up -d`.
- **Exact operator commands:**
  ```bash
  NEW_EVO_KEY=$(openssl rand -hex 32)
  NEW_EVO_PG=$(openssl rand -base64 24 | tr -d '/+=')
  ssh -i ~/.ssh/hostinger_getxo "$VPS_USER@$VPS_HOST" bash -s -- "$NEW_EVO_KEY" "$NEW_EVO_PG" << 'EOF'
  set -euo pipefail
  cd /root/evolution-api
  cp docker-compose.yml docker-compose.yml.bak
  docker exec -i postgres-evolution psql -U evolution -d evolution -c "ALTER USER evolution WITH PASSWORD '$2';"
  # Update .env / compose with AUTHENTICATION_API_KEY=$1 and new DATABASE_CONNECTION_URI, then:
  docker compose up -d
  EOF
  ```

---

## 10. Grafana

- **Service:** Grafana (`GF_SECURITY_ADMIN_PASSWORD`, `GRAFANA_API_KEY`).
- **Location of exposure:** `HEAD:orchestration/docker-compose.yml` (L125 hardcoded default), `HEAD:orchestration/orchestrator-api/monitoring/docker-compose.monitoring.yml` (L26 hardcoded default), `backups/antigravity_backup/docker-compose.yml` (L111), `backups/antigravity_backup/orchestrator-api/monitoring/docker-compose.monitoring.yml` (L26).
- **Known consumers:** `orchestrator-grafana` container (`127.0.0.1:3001:3000`), `orchestration/orchestrator-api/src/grafana-service.js` (`GRAFANA_API_KEY`, `GRAFANA_URL`).
- **Confirmed active status:** **Potentially Active (Internal Loopback)** — Remediated in working tree Compose files (`:?must be set`), still in `HEAD`.
- **Rotation priority:** **P1 — High**.
- **Required dependencies:** Note that `GF_SECURITY_ADMIN_PASSWORD` in Docker Compose only sets the password on **initial** DB creation if `grafana-data` volume already exists; must run `grafana cli admin reset-admin-password` inside the container AND update `.env` + rotate any Service Account tokens (`GRAFANA_API_KEY`).
- **Validation procedure:** Verify `curl -u "admin:admin" http://127.0.0.1:3001/api/org` returns `401` and `curl -u "admin:$NEW_GF_PASS" http://127.0.0.1:3001/api/org` returns `200`.
- **Revocation procedure:** Resetting admin password overwrites the PBKDF2 hash in `grafana.db`; revoke old Service Account tokens via Grafana UI/API (`/api/serviceaccounts/.../tokens/...`).
- **Rollback procedure:** Run `grafana cli admin reset-admin-password` with previous password and restore `.env`.
- **Exact operator commands:**
  ```bash
  NEW_GF_PASS=$(openssl rand -base64 24 | tr -d '/+=')
  # 1. Reset live admin password inside running container (handles existing grafana-data volume)
  docker exec orchestrator-grafana grafana cli admin reset-admin-password "$NEW_GF_PASS"
  # 2. Persist GF_SECURITY_ADMIN_PASSWORD="$NEW_GF_PASS" in .env and restart
  docker compose -f orchestration/docker-compose.yml up -d grafana
  # 3. Validate old default fails (401) and new password succeeds (200)
  curl -s -o /dev/null -w "%{http_code}\n" -u "admin:admin" http://127.0.0.1:3001/api/org
  curl -s -o /dev/null -w "%{http_code}\n" -u "admin:$NEW_GF_PASS" http://127.0.0.1:3001/api/org
  ```

---

## 11. SSH

- **Service:** VPS SSH Access (`VPS_SSH_KEY`, `~/.ssh/hostinger_getxo`, VPS IP/user metadata).
- **Location of exposure:** `n8n-manager/config.json` (L5–L7: VPS IP, `user`, `sshKey` path, tracked in `HEAD` and 5 commits), `scripts/gen_ssh.ps1` (L1: `hostinger_getxo` generation command, tracked), `scripts/install_evolution.js` (L3–L4: VPS IP/user fallback, tracked), `scripts/deploy.sh` (L8), `.github/workflows/{deploy-getxobelaeskola,deploy-develop}.yml` (`VPS_SSH_KEY`).
- **Known consumers:** GitHub Actions deploy workflows (`appleboy/ssh-action`), `scripts/deploy.sh`, `n8n-manager/*`, operator workstation (`~/.ssh/hostinger_getxo`).
- **Confirmed active status:** **Active Infrastructure** (public key / private key itself was NOT found in the repo, but host IP, username `root`, and key filename are exposed; rotate keypair preventively and enforce non-root deploy user).
- **Rotation priority:** **P0 — Immediate** (if workstation or `root` access hygiene is uncertain; **P1** otherwise).
- **Required dependencies:** Must add the new public key to VPS `~/.ssh/authorized_keys` and verify login **before** removing the old public key or updating GitHub Actions secret `VPS_SSH_KEY`.
- **Validation procedure:** Verify `ssh -i ~/.ssh/hostinger_getxo_v2 -o BatchMode=yes "$VPS_USER@$VPS_HOST" id` succeeds and old key fails (`Permission denied (publickey)`).
- **Revocation procedure:** Remove the old public key line from `/root/.ssh/authorized_keys` and `/home/deploy/.ssh/authorized_keys` on the VPS; delete old local private key file.
- **Rollback procedure:** Keep an active emergency VPS provider console session (Hostinger hPanel VNC/SSH) open during `authorized_keys` cutover.
- **Exact operator commands:**
  ```bash
  # 1. Generate new Ed25519 keypair locally
  ssh-keygen -t ed25519 -C "getxo-deploy-2026-12" -f "$HOME/.ssh/hostinger_getxo_v2"
  # 2. Append new public key to VPS authorized_keys
  type "$HOME/.ssh/hostinger_getxo_v2.pub" | ssh -i "$HOME/.ssh/hostinger_getxo" "$VPS_USER@$VPS_HOST" "cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
  # 3. Test new key before revoking old key
  ssh -i "$HOME/.ssh/hostinger_getxo_v2" -o BatchMode=yes "$VPS_USER@$VPS_HOST" "echo new-key-ok"
  # 4. Update GitHub secret VPS_SSH_KEY
  gh secret set VPS_SSH_KEY --repo ibaitelexfree-creator/agenc-ia < "$HOME/.ssh/hostinger_getxo_v2"
  # 5. Remove old public key fingerprint from VPS ~/.ssh/authorized_keys
  ```

---

## 12. Notion

- **Service:** Notion API (`NOTION_TOKEN`).
- **Location of exposure:** `.env.local` (L28, `sha=4ad289f472`), `apps/getxobelaeskola-web/.env.local` (L28), `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`./.env.local`).
- **Known consumers:** `apps/getxobelaeskola-web/src/lib/services/notion-sync.ts`, `src/app/api/admin/notion/{fleet,metrics,sync,update-dashboard}/route.ts`, `src/app/api/notion/sync/route.ts`, `src/app/api/admin/boats/{create,update}/route.ts`, `scripts/{create_all_notion_dbs,export_for_notion,notion-premium-dashboard,supabase-notion-bridge,sync-notion,test_notion_access}.js`, `n8n-manager/workflows/notion_sync_push.json`.
- **Confirmed active status:** **Likely Active** (50-char live-format `ntn_` token in local `.env.local` and `staging_bundle.tar.gz`).
- **Rotation priority:** **P1 — High**.
- **Required dependencies:** Update `.env.production` (if configured on VPS), `.env.develop`, `.env.local`, `apps/getxobelaeskola-web/.env.local`, and any Notion credential inside n8n.
- **Validation procedure:** Verify `https://api.notion.com/v1/users/me` returns `401` with old token and `200` with new token; run `/api/admin/notion/metrics` smoke check.
- **Revocation procedure:** In Notion Integrations (`https://www.notion.so/profile/integrations`), click **Refresh** on the Internal Integration Secret (immediately invalidates the previous secret) or create a new integration, share the target pages/databases, and delete the old integration.
- **Rollback procedure:** Refreshing an internal integration secret is immediate; keep target page permissions intact and update `.env` + restart `web` if any consumer still holds the old token.
- **Exact operator commands:**
  ```bash
  # 1. Refresh secret in https://www.notion.so/profile/integrations -> copy new ntn_ token
  # 2. Update VPS .env.production / .env.develop and restart web
  ssh -i ~/.ssh/hostinger_getxo_v2 "$VPS_USER@$VPS_HOST" 'cd /opt/getxo-sailing && docker compose up -d web'
  # 3. Validate old token fails (401) and new token succeeds (200)
  curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $OLD_NOTION_TOKEN" -H "Notion-Version: 2022-06-28" https://api.notion.com/v1/users/me
  curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $NEW_NOTION_TOKEN" -H "Notion-Version: 2022-06-28" https://api.notion.com/v1/users/me
  ```

---

## 13. OpenRouter

- **Service:** OpenRouter API (`OPEN_ROUTER_API_KEY` / `OPENROUTER_API_KEY`).
- **Location of exposure:** **No literal `sk-or-` key committed in repository or `.env*` files checked.** Referenced as runtime env consumer across `infra/docker/docker-compose.openclaw.yml` (L41), `orchestration/lib/openrouter-client.js`, `orchestration/orchestrator-api/src/lib/openrouter-client.js`, `orchestration/index.js`, `tmp/update_n8n_workflow.js`. Rotate preventively if the live VPS `.env` was ever shared with compromised OpenClaw/n8n/orchestrator containers.
- **Known consumers:** `orchestration/lib/{openrouter-client,qdrant-client,classifier,model-router}.js`, `orchestration/orchestrator-api/src/lib/{openrouter-client,qdrant-client,rca-engine,review-final,security-scan,swarm-orchestrator-v2,rate-guard}.js`, `infra/docker/docker-compose.openclaw.yml` (`getxo-control-manager`).
- **Confirmed active status:** **Active in VPS Runtime (Off-Repo)**.
- **Rotation priority:** **P2 — Medium**.
- **Required dependencies:** Update both `OPEN_ROUTER_API_KEY` and `OPENROUTER_API_KEY` (note inconsistent env var naming across `orchestration/lib/openrouter-client.js` vs `orchestration/orchestrator-api/test_openrouter.cjs`!) in VPS `.env` and restart `orchestrator`, `jules-api`, and `control-manager`.
- **Validation procedure:** Verify `https://openrouter.ai/api/v1/auth/key` returns `200` for `$NEW_OR_KEY` and `401` for `$OLD_OR_KEY`.
- **Revocation procedure:** Delete/disable the old key in OpenRouter Dashboard (`https://openrouter.ai/keys`).
- **Rollback procedure:** Create the new key first, deploy and verify across services, and delete the old key only after confirmation.
- **Exact operator commands:**
  ```bash
  # 1. Create new key at https://openrouter.ai/keys -> update OPEN_ROUTER_API_KEY & OPENROUTER_API_KEY in VPS .env
  # 2. Restart orchestrator + openclaw
  docker compose up -d orchestrator
  docker compose -f infra/docker/docker-compose.openclaw.yml up -d control-manager
  # 3. Validate new key & revoke old key in OpenRouter UI
  curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $NEW_OR_KEY" https://openrouter.ai/api/v1/auth/key
  ```

---

## 14. Resend

- **Service:** Resend Email API (`RESEND_API_KEY`).
- **Location of exposure:** `apps/getxobelaeskola-web/.env.local` (L31, `re_*`, len 36, `sha=3929ca43ff`), `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`./.env.local`), `HEAD:Dockerfile` (L32 `ARG RESEND_API_KEY`). (`apps/mana-congelados/.env.local:15` holds a placeholder.)
- **Known consumers:** `apps/getxobelaeskola-web/src/lib/resend.ts`, `src/app/api/email/send/route.ts`, `src/app/api/cron/{check-alerts,process-newsletters,weekly-challenge}/route.ts`, `src/app/api/webhook/route.ts`, `src/app/api/contact/route.ts`, `src/app/api/admin/marketing/process/route.ts`.
- **Confirmed active status:** **Likely Active**.
- **Rotation priority:** **P1 — High**.
- **Required dependencies:** Update `RESEND_API_KEY` in VPS `.env.production` / `.env.develop` / `.env.local` and restart `web`.
- **Validation procedure:** Call `GET https://api.resend.com/domains` with `$NEW_RESEND_KEY` (expect `200`) and `$OLD_RESEND_KEY` (expect `401`).
- **Revocation procedure:** Delete the compromised API key in Resend Dashboard -> API Keys (`https://resend.com/api-keys`).
- **Rollback procedure:** Create the new key before deleting the old key; rollback requires only restoring `.env` and restarting `web`.
- **Exact operator commands:**
  ```bash
  # 1. Create new key in Resend Dashboard (scoped to Sending access on mail.getxobelaeskola.com)
  # 2. Update VPS .env.production & restart web
  ssh -i ~/.ssh/hostinger_getxo_v2 "$VPS_USER@$VPS_HOST" 'cd /opt/getxo-sailing && docker compose up -d web'
  # 3. Validate new key (200) -> delete old key in Resend UI -> verify old key returns 401
  curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $NEW_RESEND_KEY" https://api.resend.com/domains
  ```

---

## 15. OpenWeatherMap

- **Service:** OpenWeatherMap API (`OPENWEATHERMAP_API_KEY`, `OPEN_WEATHER_API_KEY`).
- **Location of exposure:** `.env.local` (L19, `sha=bea1c0588a`), `apps/getxobelaeskola-web/.env.local` (L19), `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`./.env.local`), Git history `.env` (`50bb4d0d`), `HEAD:docker-compose.yml` (`OPEN_WEATHER_API_KEY` env passthrough on `orchestrator`).
- **Known consumers:** No active source consumer found in `apps/getxobelaeskola-web/src` (app uses Unisono + Euskalmet + AEMET); referenced in `HEAD:docker-compose.yml` (`orchestrator`).
- **Confirmed active status:** **Legacy / Potentially Active** (32-char hex key committed in `50bb4d0d`).
- **Rotation priority:** **P2 — Medium**.
- **Required dependencies:** Update `OPENWEATHERMAP_API_KEY` / `OPEN_WEATHER_API_KEY` in `.env` if still used by any external n8n workflow; otherwise deactivate.
- **Validation procedure:** Test `https://api.openweathermap.org/data/2.5/weather?q=Getxo&appid=$NEW_OWM_KEY` returns `200` and `$OLD_OWM_KEY` returns `401`.
- **Revocation procedure:** In OpenWeatherMap Account -> My API keys (`https://home.openweathermap.org/api_keys`), generate a new key and delete/deactivate the old key.
- **Rollback procedure:** Create new key before deleting old key; restore old key in `.env` if needed before deletion.
- **Exact operator commands:**
  ```bash
  curl -s -o /dev/null -w "%{http_code}\n" "https://api.openweathermap.org/data/2.5/weather?q=Getxo&appid=$OLD_OWM_KEY"
  curl -s -o /dev/null -w "%{http_code}\n" "https://api.openweathermap.org/data/2.5/weather?q=Getxo&appid=$NEW_OWM_KEY"
  ```

---

## 16. Stormglass

- **Service:** Stormglass Marine Weather API (`STORMGLASS_API_KEY`).
- **Location of exposure:** `.env.local` (L20, `sha=ff52e4964b`), `apps/getxobelaeskola-web/.env.local` (L20), `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`./.env.local`), Git history `.env` (`50bb4d0d`).
- **Known consumers:** No active source consumer found in `apps/getxobelaeskola-web/src` or `orchestration/` (legacy marine forecast key; verify external n8n workflows).
- **Confirmed active status:** **Legacy / Potentially Active** (73-char key committed in `50bb4d0d`).
- **Rotation priority:** **P2 — Medium**.
- **Required dependencies:** None in `web` codebase; check external n8n workflows for `api.stormglass.io` nodes before revocation.
- **Validation procedure:** Query `https://api.stormglass.io/v2/weather/point?lat=43.35&lng=-3.01&params=windSpeed` with `Authorization: $NEW_SG_KEY` (`200`) and `$OLD_SG_KEY` (`401/403`).
- **Revocation procedure:** Regenerate/revoke the API key in the Stormglass Dashboard (`https://dashboard.stormglass.io/`).
- **Rollback procedure:** N/A for Stormglass single-key regeneration; update `.env` / n8n credentials immediately if any legacy job still calls Stormglass.
- **Exact operator commands:**
  ```bash
  curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: $OLD_SG_KEY" "https://api.stormglass.io/v2/weather/point?lat=43.35&lng=-3.01&params=windSpeed"
  curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: $NEW_SG_KEY" "https://api.stormglass.io/v2/weather/point?lat=43.35&lng=-3.01&params=windSpeed"
  ```

---

## 17. Euskalmet

- **Service:** Euskalmet Open Data API (`EUSKALMET_PRIVATE_KEY` RSA-2048 PEM, `EUSKALMET_PUBLIC_KEY`, `EUSKALMET_EMAIL`).
- **Location of exposure:** `.env.local` (L23–L25, `sha=4dd45fd1e0`), `apps/getxobelaeskola-web/.env.local` (L23–L25), `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`./.env.local`), **Git history `.env` (`50bb4d0d`, `ab26f893`)**, `scripts/sync-environmental-data.js` (L9 email fallback).
- **Known consumers:** `apps/getxobelaeskola-web/src/lib/euskalmet.ts`, `src/lib/weather.ts`, `src/app/api/weather/route.ts`, `src/app/api/cron/check-alerts/route.ts`, `scripts/sync-environmental-data.js`, `scripts/one-off/debug-euskalmet.ts`.
- **Confirmed active status:** **Likely Active (Compromised)** — RSA private key used to sign RS256 JWTs (`aud: met01.apikey`) was committed in Git history (`50bb4d0d`).
- **Rotation priority:** **P0 — Immediate**.
- **Required dependencies:** Generate a fresh RSA-2048 keypair, register the new public key in the Euskalmet developer portal (`api.euskadi.eus` / Euskalmet key management), update `EUSKALMET_PRIVATE_KEY` and `EUSKALMET_PUBLIC_KEY` in VPS `.env.production` / `.env.develop` / `.env.local`, and restart `web`.
- **Validation procedure:** Verify `/api/weather` and `/api/cron/check-alerts` successfully fetch station `C042` / alerts using the new keypair, and a JWT signed with the old private key returns `401` from `api.euskadi.eus`.
- **Revocation procedure:** Remove/replace the compromised public key in Euskalmet portal so JWTs signed with the old RSA private key are rejected.
- **Rollback procedure:** Keep a local backup of the previous `.env.production` block; only delete the old public key from Euskalmet after the new keypair returns `200` on `stations/C042/current`.
- **Exact operator commands:**
  ```bash
  # 1. Generate new RSA-2048 keypair locally (never commit!)
  openssl genrsa -out /tmp/euskalmet_private.pem 2048
  openssl rsa -in /tmp/euskalmet_private.pem -pubout -out /tmp/euskalmet_public.pem
  # 2. Upload /tmp/euskalmet_public.pem to Euskalmet portal, update EUSKALMET_PRIVATE_KEY in VPS .env, restart web
  ssh -i ~/.ssh/hostinger_getxo_v2 "$VPS_USER@$VPS_HOST" 'cd /opt/getxo-sailing && docker compose up -d web'
  # 3. Remove old public key in Euskalmet portal and shred temporary PEM files
  shred -u /tmp/euskalmet_private.pem /tmp/euskalmet_public.pem
  ```

---

## 18. GitHub

- **Service:** GitHub Personal Access Token (`GITHUB_TOKEN`, classic `ghp_*` PAT).
- **Location of exposure:** `packages/ai-orchestrator/antigravity-core/orchestration/.env` (L5, `sha=9b2cb9737a`). (Note: GitHub Actions workflows use ephemeral `${{ secrets.GITHUB_TOKEN }}`.)
- **Known consumers:** `orchestration/index.js`, `orchestration/lib/github.js`, `orchestration/orchestrator-api/src/index.js`, `orchestration/orchestrator-api/src/lib/github-merge.js`, `orchestration/scripts/{create-repo,deploy-now,deploy,quick-deploy}.*`.
- **Confirmed active status:** **Potentially Active** — Live-format 40-char `ghp_` PAT stored in untracked `.env` on disk.
- **Rotation priority:** **P0 — Immediate**.
- **Required dependencies:** Update `GITHUB_TOKEN` in `orchestration` `.env` / VPS `.env` and restart `orchestrator` / `jules-api`. Prefer a **Fine-grained PAT** scoped strictly to `ibaitelexfree-creator/agenc-ia` with minimal permissions.
- **Validation procedure:** Verify `https://api.github.com/user` returns `401` with old PAT and `200` with new PAT.
- **Revocation procedure:** Revoke the old classic PAT in GitHub -> Settings -> Developer settings -> Personal access tokens -> Tokens (classic).
- **Rollback procedure:** Issue the new fine-grained PAT before revoking the old PAT; rollback is restoring the old PAT briefly only if scope adjustment is needed, then re-revoking.
- **Exact operator commands:**
  ```bash
  # 1. Create fine-grained PAT in GitHub UI -> update GITHUB_TOKEN in VPS .env & local orchestration .env
  # 2. Restart orchestrator containers
  docker compose up -d orchestrator
  docker compose -f orchestration/docker-compose.yml up -d jules-api
  # 3. Revoke old PAT in GitHub UI, then confirm 401
  curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $OLD_GH_PAT" https://api.github.com/user
  ```

---

## 19. HuggingFace

- **Service:** HuggingFace Access Token (`HF_TOKEN`, `hf_*`).
- **Location of exposure:** `packages/ai-orchestrator/antigravity-core/orchestration/.env` (L8, `sha=4cb7087f62`).
- **Known consumers:** `packages/ai-orchestrator/antigravity-core/orchestration/*` / local embedding/model download scripts.
- **Confirmed active status:** **Potentially Active** (37-char `hf_` token on disk).
- **Rotation priority:** **P2 — Medium**.
- **Required dependencies:** Update `HF_TOKEN` in `packages/ai-orchestrator/antigravity-core/orchestration/.env` (or move to `~/.cache/huggingface/token` / secret store).
- **Validation procedure:** Verify `https://huggingface.co/api/whoami-v2` returns `401` with old token and `200` with new token.
- **Revocation procedure:** In HuggingFace -> Settings -> Access Tokens (`https://huggingface.co/settings/tokens`), revoke/delete the exposed token.
- **Rollback procedure:** Create a replacement read-only token before revoking the old one.
- **Exact operator commands:**
  ```bash
  # 1. Create new Read-only token at https://huggingface.co/settings/tokens -> revoke old token
  # 2. Validate old token returns 401 and new token returns 200
  curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $OLD_HF_TOKEN" https://huggingface.co/api/whoami-v2
  curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $NEW_HF_TOKEN" https://huggingface.co/api/whoami-v2
  ```

---

## 20. OpenClaw (Plus Orchestrator Admin Password)

- **Service:** OpenClaw Gateway (`OPENCLAW_GATEWAY_TOKEN` / `CLAWDBOT_GATEWAY_TOKEN`) and Orchestrator Dashboard Auth (`ORCHESTRATOR_PASSWORD` / `ORCHESTRATOR_FIX_KEY`).
- **Location of exposure:**
  - OpenClaw: `.jules_bases/jules_284/docker-compose.openclaw.yml` (L38), `.jules_bases/jules_285/docker-compose.openclaw.yml` (L38), `.agent/scripts/.jules_bases/jules_310/docker-compose.openclaw.yml` (L38), `backups/antigravity_backup/lib/clawdbot-bridge.js` (L22), `HEAD:infra/docker/docker-compose.openclaw.yml` (remediated in working tree).
  - Orchestrator Admin Password: `orchestration/index.js:2561` (`correctPassword` fallback literal, `sha=e738143baf`), `backups/antigravity_backup/index.js:2496`, `.jules_bases/*/orchestration/index.js:2455,5141`.
  - Orchestrator Fix Key: `orchestration/.env.example:66`, `backups/antigravity_backup/.env.example:66` (static non-placeholder default).
- **Known consumers:** `infra/docker/docker-compose.openclaw.yml` (`getxo-control-manager` `--token`), `orchestration/lib/clawdbot-bridge.js`, `orchestration/index.js`.
- **Confirmed active status:** **Potentially Active (Compromised)** — Static literals committed in `HEAD`.
- **Rotation priority:** **P0 — Immediate** (OpenClaw gateway controls local workspace execution); **P1 — High** (`ORCHESTRATOR_PASSWORD`, `ORCHESTRATOR_FIX_KEY`).
- **Required dependencies:** Remove hardcoded fallback in `orchestration/index.js:2561`, set strong random `OPENCLAW_GATEWAY_TOKEN`, `ORCHESTRATOR_PASSWORD`, and `ORCHESTRATOR_FIX_KEY` in host `.env`, and restart `control-manager` + `orchestrator`.
- **Validation procedure:** Verify `http://127.0.0.1:18789/health` rejects the old static token (`401`/`403`) and accepts `$NEW_OPENCLAW_TOKEN`; verify `orchestrator` rejects the old fallback admin password.
- **Revocation procedure:** Recreating `control-manager` and `orchestrator` containers with the new env vars and deleting `.jules_bases/*` / `backups/` static literals immediately revokes the old tokens.
- **Rollback procedure:** Restore previous `.env` values and restart `control-manager` / `orchestrator`.
- **Exact operator commands:**
  ```bash
  NEW_OC_TOKEN=$(openssl rand -hex 32)
  NEW_ORCH_PASS=$(openssl rand -base64 24 | tr -d '/+=')
  NEW_FIX_KEY=$(openssl rand -hex 24)
  # 1. Set OPENCLAW_GATEWAY_TOKEN, ORCHESTRATOR_PASSWORD, ORCHESTRATOR_FIX_KEY in VPS/local .env
  # 2. Restart OpenClaw and Orchestrator
  docker compose -f infra/docker/docker-compose.openclaw.yml up -d control-manager
  docker compose up -d orchestrator
  # 3. Verify old OpenClaw token fails and new token succeeds
  curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $OLD_OC_TOKEN" http://127.0.0.1:18789/health
  curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $NEW_OC_TOKEN" http://127.0.0.1:18789/health
  ```
