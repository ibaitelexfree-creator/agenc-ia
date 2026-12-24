# DEVELOP DOCKER SECURITY HARDENING REPORT

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Repository:** `C:\Users\User\Desktop\agenc-ia`  
**Branch:** `develop`  
**Git HEAD:** `4b07ecc66860229f66796f65f6070fdf75042ae2`  
**Date:** 2026-12-16 (UTC 2026-12-15T22:06Z)  
**Final Decision:** **PASS** *(all mandatory static security & validation requirements satisfied; dynamic Docker build/container execution explicitly marked `NOT VERIFIED` per safety constraints)*

---

## 1. Executive Summary

A controlled security remediation and build-isolation hardening was completed for the **DEVELOP** Docker pipeline (`develop.controlmanager.cloud`) across the three authorized infrastructure files:

1. `.dockerignore`
2. `Dockerfile.develop`
3. `docker-compose.develop.yml`

Previously, private runtime credentials (`SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GOOGLE_PRIVATE_KEY`, `RESEND_API_KEY`) and internal Google service identifiers (`GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_CALENDAR_ID`) were transmitted into the Docker build via `docker-compose.develop.yml` `build.args` and persisted as `ARG`/`ENV` directives in `Dockerfile.develop`. In addition, `.dockerignore` only excluded root `.env.local`, leaving root `.env` (symlinked to `../.env.develop` by `.github/workflows/deploy-develop.yml` prior to `--build`), nested `.env*` files, credential files, and sensitive local directories exposed to the Docker build context and `COPY . .` layer.

Codebase inspection confirmed that `next.config.mjs`, `env-validation.mjs`, `src/lib/supabase/admin.ts`, `src/lib/stripe.ts`, `src/lib/resend.ts`, `src/lib/google-calendar.ts`, and `src/app/sitemap.ts` are architected to build cleanly without private credentials (and without requiring BuildKit `--mount=type=secret`). All private credentials and internal Google service configuration were removed from `Dockerfile.develop` `ARG`/`ENV` and `docker-compose.develop.yml` `build.args`, `.dockerignore` was hardened to block all real environment and credential files while preserving non-secret `.env*.example` templates, and runtime injection remains isolated through `.env` (`ln -sf ../.env.develop .env`) via `env_file: - .env`.

**Scope & Safety Summary:**
- **0** unauthorized modified existing files (`DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md` is the Section 8 deliverable report explicitly authorized by `ORIGINAL_REQUEST.md` Section 8).
- **0** production configuration modifications (`Dockerfile`, `docker-compose.yml`, `docker-compose.staging.yml`, `deploy-getxobelaeskola.yml`, `deploy-develop.yml` untouched).
- **31/31** Vitest tests passed (`2/2` test files), YAML & Dockerfile static checks passed, and all Git preservation invariants (`HEAD`, index hashes, stashes, `.git/AUTO_MERGE`) remained intact.

---

## 2. Original Vulnerabilities

1. **Private Credentials in Docker `ARG` and Build-Stage `ENV` (`Dockerfile.develop`):**
   - `Dockerfile.develop` (originally 89 lines) declared `ARG` and `ENV` for `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `GOOGLE_PRIVATE_KEY`, `STRIPE_WEBHOOK_SECRET`, and `RESEND_API_KEY`, plus internal runtime-only server variables `GOOGLE_CALENDAR_ID` and `GOOGLE_SERVICE_ACCOUNT_EMAIL`.
   - **Risk:** Build `ARG` and `ENV` values persist in BuildKit build caches, intermediate image layers, and image history/metadata, and unnecessarily expose runtime-only secrets during `npm run build`.
2. **Private Credentials in Compose `build.args` (`docker-compose.develop.yml`):**
   - `docker-compose.develop.yml` (originally 52 lines) passed all 7 private/runtime-only variables into `services.web-develop.build.args`.
   - **Risk:** Transmitted runtime secrets to the Docker build daemon even though `env_file: - .env` already injects them at container startup.
3. **Incomplete `.dockerignore` Build-Context Isolation (`.dockerignore`):**
   - Original `.dockerignore` (10 lines) only excluded root `.env.local`, `node_modules`, `.next`, `.git`, `public/uploads`, `README.md`, `DEPLOY.md`, `scripts` (`!scripts/ci-build.js`), and `*.log`.
   - **Risk:**
     - Root `.env` (symlinked by `.github/workflows/deploy-develop.yml` via `ln -sf ../.env.develop .env` before `docker compose ... up -d --build`) was **not** ignored and was copied into the `builder` layer by `COPY . .` *before* `RUN ... rm -f .env ...` deleted it in a subsequent layer.
     - Nested env files (`apps/getxobelaeskola-web/.env.local`, `apps/mana-congelados/.env.local`, `packages/ai-orchestrator/antigravity-core/orchestration/.env`) and credential files (`orchestration/.credentials`) were not excluded.
     - Private key/cert/service-account patterns (`*.pem`, `*.key`, `*.p12`, `*service-account*`, `*credentials*`), nested `**/node_modules` / `**/.next`, `backups/`, `scratch/`, `logs/`, `tmp/`, `.venv`, and `.n8n_local` were not excluded.

---

## 3. Security Architecture Before and After

| Layer / Boundary | Before Remediation | After Remediation |
|---|---|---|
| **Docker Build Context (`.dockerignore`)** | Only root `.env.local` excluded; root `.env` (symlink to `../.env.develop`), nested `.env*`, `orchestration/.credentials`, key/cert globs, nested `node_modules`/`.next`, `backups/`, `scratch/`, `logs/`, `tmp/` entered build context. | Excludes `.env`, `.env.*`, `**/.env`, `**/.env.*`, key/cert/credential globs, `**/node_modules`, `**/.next`, `backups/`, `scratch/`, `logs/`, `tmp/`, `.n8n_local`, `.venv`, while preserving `.env.example`, `.env.*.example`, `**/.env.example`, `**/.env.*.example`, and all required build/app files. |
| **Dockerfile `builder` Stage (`Dockerfile.develop`)** | 12 `ARG`s and 13 `ENV`s including 5 private secrets + 2 runtime-only Google server configs; `COPY . .` baked un-ignored `.env*` into an intermediate layer prior to `rm -f`. | Only **5** public `ARG`s and **6** public `ENV`s (+ `NEXT_TELEMETRY_DISABLED=1`). **0** private secrets in `ARG` or `ENV`. `.dockerignore` blocks `.env*` before `COPY . .`; `rm -f` retained as defense-in-depth before `assertValidDevelopSupabaseEnv` & `assertValidDevelopAppUrl`. |
| **Compose Build vs Runtime (`docker-compose.develop.yml`)** | `build.args` forwarded 12 variables (including 7 private/runtime-only variables) to `docker build`. | `build.args` passes ONLY the 5 public build configuration variables. Private secrets enter exclusively at container runtime via `env_file: - .env` (symlinked to `../.env.develop` by `deploy-develop.yml`), with `APP_ENV=develop`, `NEXT_PUBLIC_APP_ENV=develop`, `NODE_ENV=production`, `PORT=3000`, `HOSTNAME=0.0.0.0`, and required `NEXT_PUBLIC_APP_URL` pinned in `environment:`. |
| **Final Image (`runner` Stage)** | `node:22-alpine`, non-root `nextjs:nodejs` (1001), standalone output, public `ENV`s only. | Preserved unchanged (`nextjs:nodejs`, `PORT=3000`, `HOSTNAME=0.0.0.0`, standalone `server.js` `CMD`), with zero `.env*` or private secrets reachable from `builder` artifacts or build metadata. |

---

## 4. Changes Made to Each Authorized File

- **Authorized existing files modified (`3`):**
  1. **`.dockerignore`** (`10` -> `83` lines; `+75` / `-2` in `git diff --stat`: `+77 -2` total diff lines reported across `.dockerignore`):
     - Added root & nested exclusions for dependencies/artifacts (`node_modules`, `**/node_modules`, `.next`, `**/.next`, `out`, `**/out`, `.vercel`, `**/.vercel`, `*.tsbuildinfo`, `**/*.tsbuildinfo`).
     - Added `.env`, `.env.*`, `**/.env`, `**/.env.*` followed by explicit template exceptions `!.env.example`, `!.env.*.example`, `!**/.env.example`, `!**/.env.*.example`.
     - Added private key, certificate, and credential patterns (`*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.crt`, `*.jks`, `*.keystore`, `*service-account*`, `*service_account*`, `*credentials*`, `*.credentials`, `**/Google Flow - *`, `**/*Google Flow*`, including `**/` recursive variants).
     - Added `backups`, `scratch`, `logs`, `tmp` (root + trailing slash + `**/`), `**/*.log`, `*.log*`, `.n8n_local`, `.venv`, `**/.venv`, `.Jules`, `.jules_bases`, `.openclaw`, `orchestration/*.db`, `orchestration/*.err`, `apps/getxobelaeskola-web/public/uploads`, while preserving existing `public/uploads`, `README.md`, `DEPLOY.md`, `scripts`, and `!scripts/ci-build.js`.
  2. **`Dockerfile.develop`** (`89` -> `75` lines; untracked `??` file updated):
     - Removed private/runtime-only `ARG` and `ENV` declarations: `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `GOOGLE_CALENDAR_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`.
     - Retained only the 5 public `ARG`s (`APP_ENV=develop`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_APP_URL`) and 6 public `ENV`s (`APP_ENV`, `NEXT_PUBLIC_APP_ENV`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_APP_URL`) plus `NEXT_TELEMETRY_DISABLED=1`.
     - Preserved Stage 1 (`deps` with `node:22-alpine`, `libc6-compat`, `npm install --legacy-peer-deps`), Stage 2 fail-fast `rm -f .env*`, non-empty check, `assertValidDevelopSupabaseEnv(process.env)`, `assertValidDevelopAppUrl(process.env, { requireHttps: true })`, `npm run build --workspace=apps/getxobelaeskola-web`, and Stage 3 (`runner` with `nextjs:nodejs` 1001, standalone/public/static/messages copies, `test -d node_modules/next`, `USER nextjs`, `EXPOSE 3000`, `PORT=3000`, `HOSTNAME=0.0.0.0`, `server.js` `CMD`).
  3. **`docker-compose.develop.yml`** (`52` -> `45` lines; working tree modified while staged index entry `0947864dc6d40d65afb61853bf9d13e3f31c2f78` preserved untouched -> status `MM`):
     - Removed `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `GOOGLE_CALENDAR_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `STRIPE_WEBHOOK_SECRET`, and `RESEND_API_KEY` from `services.web-develop.build.args`.
     - Retained the 5 public `build.args` (`APP_ENV: develop`, required `:?` `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, and optional `${NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:-}`).
     - Preserved `env_file: - .env`, `environment:` (`NODE_ENV=production`, `APP_ENV=develop`, `NEXT_PUBLIC_APP_ENV=develop`, `PORT=3000`, `HOSTNAME=0.0.0.0`, `NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL:?...}`), `image`, `container_name`, `restart`, `expose`, all Traefik labels (`develop.controlmanager.cloud`, `getxo-dev-noindex`, `getxo-dev-compress` with `excludedcontenttypes=video/mp4,video/webm,image/webp,image/avif`, `getxo-dev-http`, `getxo-dev`), and external network `n8n_default`.
- **Section 8 deliverable report created (`1`):**
  - `C:\Users\User\Desktop\agenc-ia\DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md` (explicitly authorized by `ORIGINAL_REQUEST.md` Section 8).
- **Unauthorized modified existing files:** **`0`**.

---

## 5. Build-Time Versus Runtime Variable Matrix

| Variable | Classification | Build-Time (`Dockerfile.develop` `ARG`/`ENV` & Compose `build.args`) | Runtime (`docker-compose.develop.yml` `env_file` / `environment`) | Codebase & Validation Notes |
|---|---|---|---|---|
| `APP_ENV` | Public build & runtime config | **YES** (`ARG APP_ENV=develop`, `ENV APP_ENV=${APP_ENV}`) | **YES** (`APP_ENV=develop` in `runner` & Compose `environment`) | Used by `isDevelopTarget()` in `env-validation.mjs`, `next.config.mjs`, `middleware.ts`, `admin.ts`, `server.ts`, `client.ts`, `oauth-redirect.ts`, `origin-resolver.ts`. |
| `NEXT_PUBLIC_APP_ENV` | Public build & runtime config | **YES** (`ENV NEXT_PUBLIC_APP_ENV=${APP_ENV}`) | **YES** (`NEXT_PUBLIC_APP_ENV=develop` in `runner` & Compose `environment`) | Inlined for browser bundle `isDevelopTarget()` checks; asserted by `env-validation.test.ts`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Public Supabase URL | **YES** (required `:?` in Compose `build.args`) | **YES** (via `env_file: - .env`) | Required at build by `next.config.mjs` (`assertValidDevelopSupabaseEnv`) and `Dockerfile.develop`; non-prod ref enforced. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase anon key | **YES** (required `:?` in Compose `build.args`) | **YES** (via `env_file: - .env`) | Required at build by `next.config.mjs` (`assertValidDevelopSupabaseEnv`) and `Dockerfile.develop`; JWT `ref` match enforced. |
| `NEXT_PUBLIC_APP_URL` | Public DEVELOP origin URL | **YES** (required `:?` in Compose `build.args`) | **YES** (required `:?` in Compose `environment` + `.env`) | Required at build by `next.config.mjs` (`assertValidDevelopAppUrl(..., { requireHttps: true })`) and `Dockerfile.develop`. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Public Stripe publishable key | **YES (optional)** (`${NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:-}`) | **YES** (via `env_file: - .env` if set) | Public client `pk_*` key; optional so unset/empty does not fail Compose interpolation or build. |
| `NODE_ENV` | Runtime mode | Managed by `next build` (`production`) | **YES** (`NODE_ENV=production` in `runner` & Compose `environment`) | Controls HTTPS enforcement & production standalone runtime behavior. |
| `PORT` / `HOSTNAME` | Runtime server binding | No | **YES** (`PORT=3000`, `HOSTNAME=0.0.0.0` in `runner` & Compose `environment`) | Matches `EXPOSE 3000` and Traefik `loadbalancer.server.port=3000`. |
| `SUPABASE_SERVICE_ROLE_KEY` | **PRIVATE SECRET** | **NO (Removed)** | **YES** (`env_file: - .env`) | `admin.ts` explicitly permits absence during `NEXT_PHASE === 'phase-production-build'`, fails closed at DEVELOP runtime (`env-validation.test.ts:496-568`). |
| `STRIPE_SECRET_KEY` | **PRIVATE SECRET** | **NO (Removed)** | **YES** (`env_file: - .env`) | `stripe.ts` exports `null` with warning when absent; used only in runtime API routes & server actions. |
| `STRIPE_WEBHOOK_SECRET` | **PRIVATE SECRET** | **NO (Removed)** | **YES** (`env_file: - .env`) | Read only in runtime `POST /api/webhook` handler (`src/app/api/webhook/route.ts`). |
| `GOOGLE_PRIVATE_KEY` | **PRIVATE SECRET** | **NO (Removed)** | **YES** (`env_file: - .env`) | `google-calendar.ts` skips sync cleanly when absent during SSG (`listGoogleEvents()` returns `[]`). |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | **RUNTIME SERVER CREDENTIAL** | **NO (Removed)** | **YES** (`env_file: - .env`) | Non-public; paired exclusively with `GOOGLE_PRIVATE_KEY` in `google-calendar.ts` at runtime. |
| `GOOGLE_CALENDAR_ID` | **RUNTIME SERVER CONFIG** | **NO (Removed)** | **YES** (`env_file: - .env`) | Non-public; paired exclusively with `GOOGLE_PRIVATE_KEY` in `google-calendar.ts` at runtime. |
| `RESEND_API_KEY` | **PRIVATE SECRET** | **NO (Removed)** | **YES** (`env_file: - .env`) | `resend.ts` exports `null` with warning when absent; runtime-only email sending. |
| Other server secrets (`CRON_SECRET`, `INTERNAL_API_SECRET`, `AEMET_API_KEY`, `IOT_API_KEY`, `WIND_SENSOR_API_KEY`, `GOOGLE_API_KEY`, `GOOGLE_AI_API_KEY`, `OPENAI_API_KEY`, `NOTION_TOKEN`, `EUSKALMET_PRIVATE_KEY`, `FIREBASE_PRIVATE_KEY`, `DEFAULT_FROM_EMAIL`, `ADMIN_EMAIL`) | **PRIVATE / RUNTIME** | **NO (Never present)** | **YES** (`env_file: - .env` when defined in `.env.develop`) | Never declared in `Dockerfile.develop` or `docker-compose.develop.yml` `build.args`. |

---

## 6. Docker Secrets Exposure Analysis

1. **Variable Names vs. Secret Values:**
   - References to `process.env.SUPABASE_SERVICE_ROLE_KEY`, `process.env.STRIPE_SECRET_KEY`, `process.env.GOOGLE_PRIVATE_KEY`, `process.env.STRIPE_WEBHOOK_SECRET`, and `process.env.RESEND_API_KEY` exist in server-side TypeScript modules (`admin.ts`, `stripe.ts`, `google-calendar.ts`, `webhook/route.ts`, `resend.ts`) and error/test strings. Presence of an identifier name is **not** a secret leak: none of those variables are `NEXT_PUBLIC_*`, none are passed in `Dockerfile.develop` `ARG`/`ENV` or Compose `build.args`, and Next.js does not inline non-`NEXT_PUBLIC_*` variables into client browser bundles.
   - Public variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_APP_ENV`, optional `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`) are intentionally browser-public configuration and are validated against production references (`xbledhifomblirxurtyv`, `getxobelaeskola.com`, `getxobelaeskola.cloud`) via `env-validation.mjs`.
2. **BuildKit Secret Mount Evaluation (`--mount=type=secret`):**
   - Grounded static inspection of `apps/getxobelaeskola-web` confirmed **no BuildKit secret mount is needed** because every server-secret consumer degrades gracefully during `next build`:
     - `env-validation.mjs` (`validateDevelopSupabaseEnv`): validates `SUPABASE_SERVICE_ROLE_KEY` *only if* non-empty; succeeds with valid `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
     - `src/lib/supabase/admin.ts`: detects `process.env.NEXT_PHASE === 'phase-production-build'`, skips requiring `SUPABASE_SERVICE_ROLE_KEY` during build (returning an uncached placeholder client while still blocking `xbledhifomblirxurtyv`), and enforces full JWT + project-ref validation at runtime.
     - `src/app/sitemap.ts`: wraps `createAdminClient()` query in `try/catch` and falls back to static sitemap routes if the placeholder client cannot reach Supabase at build time.
     - `src/lib/stripe.ts` & `src/lib/resend.ts`: export `null` with a console warning when `STRIPE_SECRET_KEY` / `RESEND_API_KEY` are absent.
     - `src/lib/google-calendar.ts`: `listGoogleEvents()` returns `[]` immediately when `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, or `GOOGLE_CALENDAR_ID` is absent, allowing `src/app/[locale]/courses/[slug]/page.tsx` (`generateStaticParams`) to prerender using static fallback data.
   - Eliminating BuildKit secret mounts avoids temporary secret files during build and guarantees zero secret values exist in `builder` layers or `next build` artifacts.
3. **Host `.env` Symlink vs. Build Context Isolation:**
   - `.github/workflows/deploy-develop.yml` creates `ln -sf ../.env.develop .env` inside `$DEV_DIR` before invoking `docker compose -p getxo-develop -f docker-compose.develop.yml up -d --build web-develop`.
   - With `.env` and `**/.env*` excluded in `.dockerignore`, Docker does **not** send `.env` (or any real `.env*` file) in the build context to the daemon, while Docker Compose on the host still reads `.env` for `${VAR}` interpolation and runtime `env_file: - .env` container injection.

---

## 7. `.dockerignore` Coverage

Verified statically against repository file paths (filenames/paths enumerated only; **0** `.env*` or credential contents read):

- **Excluded Real Environment Files (`ignored=True`):**
  - `.env.local`, `apps/getxobelaeskola-web/.env.local`, `apps/mana-congelados/.env.local`, `packages/ai-orchestrator/antigravity-core/orchestration/.env`
  - Simulated CI/host env paths: `.env`, `.env.develop`, `.env.production`, `.env.staging`, `apps/getxobelaeskola-web/.env`, `apps/getxobelaeskola-web/.env.develop`
- **Excluded Credentials, Keys, Logs, Backups, Scratch, Caches (`ignored=True`):**
  - `orchestration/.credentials`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.crt`, `*.jks`, `*.keystore`, `*service-account*`, `*service_account*`, `*credentials*`, `*.credentials`, `**/Google Flow - *`, `**/*Google Flow*`
  - `backups/`, `backups/antigravity_backup/mission-control.db`, `orchestration/backups/`, `orchestration/storage/backups/`
  - `scratch/`, `apps/getxobelaeskola-web/scratch/`, `apps/getxobelaeskola-web/src/scratch/`
  - `logs/`, `orchestration/logs/`, `scripts/legacy/logs/`, `*.log`, `**/*.log` (`build_errors.log`, `debug-keys.log`, `apps/getxobelaeskola-web/tsc.log`)
  - `tmp/`, `node_modules/`, `**/node_modules/`, `.next/`, `**/.next/`, `.vercel/`, `**/.vercel/`, `.venv/`, `v825-gpu-bridge/.venv/`, `.n8n_local/`, `.Jules/`, `.jules_bases/`, `.openclaw/`, `.git/`
- **Preserved Non-Secret Templates & Build Inputs (`ignored=False`):**
  - `.env.example`, `apps/getxobelaeskola-web/.env.example`, `apps/getxobelaeskola-web/.env.production.example`, `apps/inmobiliaria-demo/.env.example`, `orchestration/.env.example`
  - `package.json`, `package-lock.json`, `scripts/ci-build.js` (`!scripts/ci-build.js`), `apps/getxobelaeskola-web/package.json`, `apps/getxobelaeskola-web/next.config.mjs`, `apps/getxobelaeskola-web/i18n.ts`, `apps/getxobelaeskola-web/src/**`, `apps/getxobelaeskola-web/public/**` (except `public/uploads`), `apps/getxobelaeskola-web/messages/**`, `apps/getxobelaeskola-web/scripts/supabase-notion-bridge.js`
  - Production `Dockerfile`, `apps/mission-control-ui/Dockerfile`, and `orchestration/Dockerfile` build inputs remain intact.

---

## 8. Static Validation Results

### 8.1 Section 6 Required Checks Table

| Check | Expected Result | Actual Result | Verification Method / Evidence |
|---|---|---|---|
| Private `ARG` declarations | `0` | **`0` (PASS - Static)**; `NOT VERIFIED` (`docker history`) | `Dockerfile.develop` contains only 5 public `ARG`s (`APP_ENV`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_APP_URL`). |
| Private build-stage `ENV` declarations | `0` | **`0` (PASS - Static)**; `NOT VERIFIED` (`docker inspect`) | `Dockerfile.develop` `builder` contains only `NEXT_TELEMETRY_DISABLED=1` and 6 public `ENV`s; `runner` contains 6 non-secret runtime `ENV`s. |
| Private Compose `build.args` | `0` | **`0` (PASS - Static)** | `docker-compose.develop.yml` `services.web-develop.build.args` parsed via `yaml.safe_load`: exact 5 public keys only. |
| Real `.env` files in build context | `0` | **`0` (PASS - Static)**; `NOT VERIFIED` (`docker build` daemon transfer) | `.dockerignore` pattern evaluation confirmed `.env`, `.env.*`, `**/.env`, `**/.env.*` match all real/CI `.env*` paths while preserving `*.env*.example`. |
| Production environment fallbacks | `0` | **`0` (PASS - Static)** | `0` matches for `xbledhifomblirxurtyv`, `getxobelaeskola.com`, `getxobelaeskola.cloud`, `../.env.production`, `$PROD_DIR/.env`, or `:-` on required develop vars across all 3 files. |
| Production configuration modifications | `0` | **`0` (PASS - Static)** | `git diff -- .github/workflows/deploy-develop.yml Dockerfile docker-compose.yml apps/getxobelaeskola-web/docker-compose.staging.yml apps/getxobelaeskola-web/docker-compose.yml` is empty. |
| Unauthorized modified files | `0` | **`0` (PASS - Static)** | Only `.dockerignore`, `Dockerfile.develop`, `docker-compose.develop.yml` modified/created, plus this Section 8 report `DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md`. |
| Dockerfile static validation | `PASS` | **`PASS` (Static)**; `NOT VERIFIED` (`docker build`) | 3 stages (`deps`, `builder`, `runner`), `node:22-alpine`, `libc6-compat`, `nextjs:nodejs` (1001), `USER nextjs`, `EXPOSE 3000`, `PORT=3000`, `HOSTNAME=0.0.0.0`, Vitest static checks pass. |
| Compose YAML validation | `PASS` | **`PASS` (Static)**; `NOT VERIFIED` (`docker compose config`) | `yaml.safe_load` succeeded; `:?` checks, Traefik labels, `getxo-dev-noindex`, `getxo-dev-compress`, `n8n_default` external network, and Vitest assertions pass. |
| Runtime secret propagation | `PASS` | **`PASS` (Static)**; `NOT VERIFIED` (live container `env`) | `docker-compose.develop.yml` preserves `env_file: - .env` + `environment:`; `runner` stage does not strip `.env` or overwrite runtime secrets. |
| Standalone output compatibility | `PASS` | **`PASS` (Static)**; `NOT VERIFIED` (built artifact execution) | `next.config.mjs:91` sets `output: isCapacitor ? 'export' : 'standalone'`; `Dockerfile.develop` copies `.next/standalone`, `public`, `.next/static`, `messages`, verifies `test -d node_modules/next`, and executes `apps/getxobelaeskola-web/server.js`. |

### 8.2 Executed Test & Gate Summary

- **Vitest Suite (`npm test --workspace=apps/getxobelaeskola-web -- src/lib/supabase/env-validation.test.ts src/lib/asset-cache-policy.test.ts`):**
  - `src/lib/asset-cache-policy.test.ts`: **6/6 passed**
  - `src/lib/supabase/env-validation.test.ts`: **25/25 passed**
  - **Total:** **2/2 files, 31/31 tests passed** (exit code `0`).
- **Gate 1 (QA & Regression Static Validation):** **PASS** (Vitest 31/31, PyYAML parse, Dockerfile static parser, `.dockerignore` coverage, Git index & preservation).
- **Gate 2 (Independent Security Audit & Challenger Review):** **PASS** (0 private `ARG`/`ENV`/`build.args`, 0 prod fallbacks, `.dockerignore` template exceptions verified, static runtime propagation & standalone compatibility verified).
- **Dynamic Docker Checks:** Explicitly **`NOT VERIFIED`** (`docker build`, `docker history`, `docker inspect`, `docker compose up`, and live container runtime verification were not executed per strict non-execution constraints).

---

## 9. Before / After Git Preservation Comparison

| Git Preservation Item | Before Remediation (Baseline) | After Remediation (Verified) | Status |
|---|---|---|---|
| **Current Branch** | `develop` | `develop` | Preserved |
| **Current `HEAD`** | `4b07ecc66860229f66796f65f6070fdf75042ae2` | `4b07ecc66860229f66796f65f6070fdf75042ae2` | Preserved |
| **`git ls-files -u` (Unmerged Entries)** | `0` | `0` | Preserved |
| **`git stash list`** | 3 stashes (`stash@{0}`, `stash@{1}`, `stash@{2}`) | 3 stashes (`stash@{0}`, `stash@{1}`, `stash@{2}`) | Preserved |
| **`.git/AUTO_MERGE` Existence** | `True` | `True` | Preserved |
| **Staged Index Hash: `docker-compose.develop.yml`** | `0947864dc6d40d65afb61853bf9d13e3f31c2f78` (`M `) | `0947864dc6d40d65afb61853bf9d13e3f31c2f78` (`MM` — index untouched, working tree updated) | Preserved |
| **Staged Index Hash: `.github/workflows/deploy-develop.yml`** | `691ef5b93fe6f7cf7abee4540e3c72b68a9613ab` (`M `) | `691ef5b93fe6f7cf7abee4540e3c72b68a9613ab` (`M ` — untouched) | Preserved |
| **Status of Authorized Files (`git status --short`)** | `.dockerignore` (clean), `Dockerfile.develop` (`??`), `docker-compose.develop.yml` (`M `) | ` M .dockerignore`, `?? Dockerfile.develop`, `MM docker-compose.develop.yml` (+ `?? DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md`) | Expected |

---

## 10. Remaining Risks

1. **Dynamic Docker Build & Runtime Execution (`NOT VERIFIED` locally):** Because Docker was prohibited, actual `docker compose -p getxo-develop -f docker-compose.develop.yml build` and container startup have not yet been executed against the hardened files.
2. **Pre-Existing VPS `../.env.develop` Hygiene:** Runtime security still depends on the VPS host file `../.env.develop` containing isolated develop-only credentials (`SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_CALENDAR_ID`, `RESEND_API_KEY`, etc.) with `0600`/restricted host permissions. (Note: `deploy-develop.yml` validates `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, and `SUPABASE_SERVICE_ROLE_KEY` pre-flight.)
3. **Unrelated Repository Files Outside Authorized Scope:** `orchestration/v3_orchestration.sqlite`, `v3_orchestration.sqlite-shm`, and `v3_orchestration.sqlite-wal` exist in `orchestration/` (which is not used by `apps/getxobelaeskola-web`, though still copied by `COPY . .` unless excluded if desired in future `orchestration` hardening; `.dockerignore` already excludes `orchestration/*.db`, `orchestration/*.err`, and `orchestration/.credentials`).

---

## 11. Deployment Blockers

Before pushing/deploying to `develop`:
1. **Manual Review & Staging:** User must manually review the diffs for `.dockerignore`, `Dockerfile.develop`, `docker-compose.develop.yml`, and `DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md`, and stage/commit them explicitly (Git index was deliberately left untouched).
2. **Dynamic Build & Container Verification:** Execute `docker compose -p getxo-develop -f docker-compose.develop.yml up -d --build web-develop` on the target VPS (or safe CI runner), and verify `docker history getxo-web-develop:latest` / `docker inspect` contain zero private secrets while runtime API routes (`/api/health` / webhook / Supabase / calendar) have runtime env access.
3. **VPS `../.env.develop` Completeness Check:** Confirm all required runtime-only variables (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_CALENDAR_ID`, `SUPABASE_SERVICE_ROLE_KEY`, etc.) are populated in `../.env.develop` on the VPS since they are no longer passed as build args.

---

## 12. Explicit Non-Execution Statement

It is explicitly confirmed that **no** Docker build, image creation, container start/stop, deployment, VPS/SSH operation, GitHub Action trigger, DNS/Cloudflare change, Git commit, Git push, Git index staging/reset (`git add`/`git reset`), stash mutation, or `.git/AUTO_MERGE` deletion was performed during this operation.

---

## 13. Percentage-Based Completion Table

| Workstream | Completion | Status | Notes |
|---|---|---|---|
| Architecture & Secret Boundary Audit | **100%** | Complete | Build-time vs. runtime usage traced across `next.config.mjs`, `env-validation.mjs`, `admin.ts`, `stripe.ts`, `resend.ts`, `google-calendar.ts`, `sitemap.ts`. |
| `.dockerignore` Hardening | **100%** | Complete | Real `.env*`, credentials/keys, logs, backups, scratch, nested caches excluded; `.env*.example` & build inputs preserved. |
| `Dockerfile.develop` Hardening | **100%** | Complete | All 7 private/runtime-only `ARG` & `ENV` declarations removed; 5 public `ARG`s retained; standalone & fail-closed checks preserved. |
| `docker-compose.develop.yml` Hardening | **100%** | Complete | `build.args` restricted to 5 public keys; runtime secrets preserved via `env_file: - .env` + `environment:` pinning. |
| Static Validation & Security Audit (Gates 1 & 2) | **100%** | **PASS (Static)** | Vitest `31/31` passed; YAML, Dockerfile, `.dockerignore`, and Git preservation verified. |
| Dynamic Docker Build & Runtime Execution | **0%** | **`NOT VERIFIED`** | Intentionally unexecuted per strict scope & safety prohibitions. |
| Section 8 Deliverable Report | **100%** | Complete | `DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md` authored at repository root. |

---

## 14. Final Decision

**FINAL DECISION: `PASS`**

All mandatory static security requirements, build/runtime isolation boundaries, `.dockerignore` protections, compatibility invariants (`env-validation.test.ts`, `asset-cache-policy.test.ts`), and Git preservation rules are verified satisfied with zero unauthorized modifications and zero secret exposure. Dynamic Docker image build and container execution checks remain explicitly **`NOT VERIFIED`** pending controlled execution by the operator or CI/CD pipeline.
