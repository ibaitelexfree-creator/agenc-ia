# DEVELOP DOCKER SECURITY INDEPENDENT FORENSIC AUDIT

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Repository Root:** `C:\Users\User\Desktop\agenc-ia`  
**Audit Deliverable Path:** `C:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web\DEVELOP_DOCKER_SECURITY_INDEPENDENT_AUDIT.md`  
**Branch:** `develop` (`develop...origin/develop`)  
**Baseline `HEAD` (Audit Start `2026-12-16 18:06 +0700`):** `4b07ecc66860229f66796f65f6070fdf75042ae2`  
**Current `HEAD` (Observed Post-External Push `2026-12-16 18:10:21 +0700`):** `38e6689916d4e4e5c49f27ada5dfe09f28add813`  
**Audited Report:** `C:\Users\User\Desktop\agenc-ia\DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md` (previous decision: `PASS` static)  
**Audit Date:** `2026-12-16`  
**Audit Mode:** Strictly Read-Only Independent Static & Forensic Verification (6 independent specialist agents: Docker Security Auditor, Docker Build Architecture Reviewer, Runtime Environment Auditor, Dockerignore Forensic Auditor, Git Integrity Auditor, Independent Challenger).  
**Dynamic Docker Build / Container Runtime Status:** **`NOT VERIFIED`** *(prohibited by absolute safety constraints)*  

---

## FINAL INDEPENDENT DECISION: **`FAIL`**

**Changes must NOT proceed to deployment or piecemeal staging/commit in the current state.**  
While the **working-tree** secret-isolation design of `Dockerfile.develop`, `docker-compose.develop.yml`, and `.dockerignore` successfully removes the 7 private/runtime-only credentials from `ARG`, `ENV`, and `build.args` (and Next.js 14 degrades cleanly without them during `next build`), **this independent audit identified CRITICAL Git integrity failures, a live broken/unhardened push to `origin/develop`, HIGH-severity `.dockerignore` / build-context leaks, and overstated static validation claims** that invalidate the prior `PASS` decision.

---

## 1. Executive Summary

Six independent, strictly read-only forensic audits were executed in parallel against `C:\Users\User\Desktop\agenc-ia` without modifying any repository file, Git index entry, stash, or `.git/AUTO_MERGE`, and without executing Docker or SSH commands.

### Key Conclusions
1. **Working-Tree Secret Isolation (`Dockerfile.develop` & `docker-compose.develop.yml`) Works Statically, But Was Bypassed in Git:**
   - The working tree of `Dockerfile.develop` (`75` lines) declares **0** private secrets in `ARG` or `ENV` (only 5 public `ARG`s and 6 public `ENV`s + `NEXT_TELEMETRY_DISABLED=1`).
   - The working tree of `docker-compose.develop.yml` (`45` lines) passes **0** private secrets in `build.args` and injects runtime secrets exclusively via `env_file: - .env` (symlinked to `../.env.develop` on the VPS).
   - **HOWEVER**, at audit start (`18:06 +0700`), `docker-compose.develop.yml` had `MM` status: its staged Git index (`0947864d`) **still contained all 7 private/runtime-only secrets in `build.args`**, while hardened `.dockerignore` (` M`) and `Dockerfile.develop` (`??`) were not staged.
2. **Critical Mid-Audit External Commit (`38e66899`) Broke `origin/develop` and Committed the Unhardened Compose File:**
   - At `2026-12-16 18:10:21 +0700`, an external commit and push created `38e6689916d4e4e5c49f27ada5dfe09f28add813` (`feat(guarda-material,courses): ...`) on `develop` and pushed it to `origin/develop`.
   - Because the index already held 45 pre-staged files from an earlier conflicted `git pull --rebase --autostash`, `38e66899` swept `.github/workflows/deploy-develop.yml` (`691ef5b9`), the **earlier unhardened `docker-compose.develop.yml` (`0947864d` with 7 secret `build.args`)**, `next.config.mjs`, `middleware.ts`, `supabase/*.ts`, `layout.tsx`, and `page.tsx` onto `origin/develop`—**while leaving `Dockerfile.develop` (`??`), hardened `.dockerignore` (` M`), hardened `docker-compose.develop.yml` (` M`), and 37 untracked source/layout/validation files (`env-validation.mjs`, `FullIntlLayout.tsx`, `namespaces.ts`, `BlogThumbnail.tsx`, `oauth-redirect.ts`, `session-hint.ts`, `/api/newsletter/status/route.ts`, 23 route `layout.tsx` files) missing from `origin/develop`**.
   - Additionally, a packed Git object (`af64e496066f0fef3646ebc0087d2ad5dcd8811b`, `BoatsTab.tsx`) in `.git/objects/pack/pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` is corrupt (`inflate: data stream error`).
3. **`.dockerignore` Leaks Active SQLite Databases, a 168.11 MiB Tarball Containing `.env.local`, and `public/` Internal Docs:**
   - Full repository build-context simulation (`5,333` files / `580.26 MiB` passing `.dockerignore`, excluding `.git`/`node_modules`) proved that `orchestration/v3_orchestration.sqlite` (`749,568 B`), `-shm` (`32,768 B`), and `-wal` (`0 B`) **do enter the Docker build context** alongside `461` other unused `orchestration/` files (`5.48 MiB`), because `.dockerignore` only excludes `orchestration/*.db`.
   - `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`168.11 MiB`) is ignored by `.gitignore` (`*.tar.gz`) but **not** by `.dockerignore`, and `tar -tzf` confirms it contains `./.env.local`, which enters `COPY . .` on any local Docker build.
   - `apps/getxobelaeskola-web/public/PLANES DE IMPLEMENTACION/` (`21` `.md` files, `1.01 MiB`) and `public/robots.txt.bak` pass `.dockerignore` and are copied directly into the final Stage 3 `runner` image under Next.js `public/`.
4. **Previous Report Claims Overstated or Contradicted:**
   - The `31/31` Vitest suite (`env-validation.test.ts`, `asset-cache-policy.test.ts`) passes, **but contains zero assertions** verifying that private `ARG`/`ENV`/`build.args` were removed from `Dockerfile.develop`/`docker-compose.develop.yml` or that `.dockerignore` blocks `.env*`.
   - `.dockerignore:82-83` (`scripts` + `!scripts/ci-build.js`) relies on parent-directory exclusion + child negation, which is unreliable under classic Docker directory-pruning (`SkipDir`) semantics.
   - `DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md` Section 11 #2 instructs verifying `/api/health`, which **does not exist** in `apps/getxobelaeskola-web/src/app/api/`.

### Critical Technical Investigations (A–J) Quick Reference

| ID | Question | Independent Answer |
|---|---|---|
| **A** | Can any private secret enter Docker through `ARG`, `ENV`, `build.args`, `COPY` or another mechanism? | **Working tree `ARG`/`ENV`/`build.args` & CI `.env*`: NO. Staged/pushed `docker-compose.develop.yml` (`0947864d`) & local `staging_bundle.tar.gz`: YES.** Working-tree `Dockerfile.develop` and `docker-compose.develop.yml` pass 0 private secrets, and `.dockerignore` blocks all real `.env*` / key / credential files. However, `HEAD` (`38e66899`) committed the earlier `0947864d` Compose file with 7 secret `build.args` and the old 10-line `.dockerignore`, and local builds include untracked `staging_bundle.tar.gz` containing `./.env.local` in `builder` (`COPY . .`). |
| **B** | Does excluding `.env` files from `.dockerignore` interfere with Docker Compose reading `.env` on the VPS? | **NO.** `.dockerignore` filters only the Docker CLI -> daemon build-context tar stream (`COPY . .`). Docker Compose reads `$DEV_DIR/.env` (symlinked to `../.env.develop`) directly on the host filesystem for `${VAR}` YAML interpolation and `env_file: - .env` injection. |
| **C** | Does `env_file` correctly inject private credentials when the container starts? | **YES (Statically Verified for working-tree pair; Runtime `NOT VERIFIED`).** `docker-compose.develop.yml` preserves `env_file: - .env`, and `Dockerfile.develop` `runner` sets only 6 non-secret runtime `ENV`s (`NODE_ENV`, `APP_ENV`, `NEXT_PUBLIC_APP_ENV`, `NEXT_TELEMETRY_DISABLED`, `PORT`, `HOSTNAME`) without overwriting private secrets. Caveat: `GOOGLE_PRIVATE_KEY` requires single-line unquoted `\n` formatting (or modern Compose V2). |
| **D** | Are all required Next.js standalone files copied correctly? | **YES for core Next.js standalone boot, WITH defects.** Next.js 14.2.35 resolves `outputFileTracingRoot` to `/app` via `/app/package-lock.json`, emitting `apps/getxobelaeskola-web/server.js` and hoisted `node_modules/next`; `runner` copies `.next/standalone`, `public`, `.next/static`, and `messages` cleanly. Defects: redundant `chown -R` on `public/images` duplicates ~`173.72 MB` in OverlayFS; `deps` omits workspace `package.json`s; `/api/notion/sync` references missing `scripts/supabase-notion-bridge.js` & JSON maps. |
| **E** | Could removing private credentials from build time break SSG, sitemap, Google Calendar, Stripe, Resend, or Supabase admin? | **`next build` does NOT crash, BUT `/sitemap.xml` degrades to static-only.** `admin.ts`, `stripe.ts`, `resend.ts`, `google-calendar.ts`, `webhook/route.ts`, and `sitemap.ts` all degrade cleanly during `phase-production-build`. However, `src/app/sitemap.ts` lacks `dynamic = 'force-dynamic'` / `revalidate`, so Next.js 14 statically prerenders `/sitemap.xml` at build time using `SUPABASE_SERVICE_ROLE_KEY='placeholder'`, omitting dynamic `/[locale]/courses/[slug]` URLs at runtime. |
| **F** | Are there any missing environment variables required by the application at runtime? | **Public `NEXT_PUBLIC_*`: NO missing vars. Runtime `../.env.develop` & pre-flight: YES (HIGH gap).** All active `NEXT_PUBLIC_*` vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_APP_ENV`) are present (`NEXT_PUBLIC_SITE_URL` is unused in DEVELOP mode; `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` has 0 refs in `src/`). However, `deploy-develop.yml` pre-flight validates only 4 vars (`SUPABASE_*` + `APP_URL`), leaving `STRIPE_*`, `RESEND_API_KEY`, `GOOGLE_*`, `CRON_SECRET`, `INTERNAL_API_SECRET`, `IOT_API_KEY`, AI/weather/Notion/Firebase keys unverified on the VPS. |
| **G** | Are SQLite databases and other unnecessary orchestration files entering the build context? | **YES.** `orchestration/v3_orchestration.sqlite` (`749,568 B`), `-shm` (`32,768 B`), `-wal` (`0 B`), plus `461` other `orchestration/` files (`5.48 MiB`), `staging_bundle.tar.gz` (`168.11 MiB`), `.agent/` + `.agents/` (`5.34 MiB`), `infra/docker/.git/`, and ~`3,083` unnecessary files (`~221.3 MiB` / `38.1%` of the `580.26 MiB` context) pass `.dockerignore` into `COPY . .`. |
| **H** | Does the existing deployment workflow remain compatible with the modified Docker architecture? | **Working-tree/committed `deploy-develop.yml` (`691ef5b9`) IS designed for hardened `Dockerfile.develop` + `docker-compose.develop.yml`, BUT is currently broken on `origin/develop`** because `38e66899` pushed `deploy-develop.yml` and `0947864d` without `Dockerfile.develop` or `env-validation.mjs`, and pre-flight omits runtime secrets. |
| **I** | Is the current staged/unstaged Git situation safe for a future commit? | **NO — CRITICAL UNSAFE STATE.** At audit start, `docker-compose.develop.yml` (`MM`) held unhardened `0947864d` in the index; at `18:10:21 +0700`, `38e66899` pushed the 45 pre-staged files + `0947864d` to `origin/develop`, leaving `Dockerfile.develop`, hardened `.dockerignore`, hardened `docker-compose.develop.yml`, and 37 required app files untracked/unstaged. Even running `git add .dockerignore Dockerfile.develop docker-compose.develop.yml` + `git commit` will leave `develop` broken until all required dependencies are reconciled. |
| **J** | Is there any reason the changes should NOT be deployed to DEVELOP? | **YES — Multiple blockers.** (1) `origin/develop` (`38e66899`) is broken and still contains `0947864d` secret `build.args` + unhardened `.dockerignore`; (2) `Dockerfile.develop` and 37 imported app files are missing from `origin/develop`; (3) `.dockerignore` leaks `v3_orchestration.sqlite*`, `staging_bundle.tar.gz` (`.env.local`), and `public/PLANES DE IMPLEMENTACION/`; (4) corrupt Git pack object `af64e496`; (5) dynamic Docker build/runtime execution remains `NOT VERIFIED`. |

---

## 2. Previous Implementation Assessment

An independent cross-check of `C:\Users\User\Desktop\agenc-ia\DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md` against repository files, tests, and Git metadata confirms which prior claims hold and which do not:

| Prior Report Claim | Independent Audit Verification |
|---|---|
| `Dockerfile.develop` (`75` lines) has `5` public `ARG`s and `6` public `ENV`s (+ `NEXT_TELEMETRY_DISABLED=1`), `0` private secrets | **CONFIRMED** on working tree (`Dockerfile.develop:19-34, 49-52, 72-73`). However, `Dockerfile.develop` is still **untracked (`??`)** and absent from `origin/develop`. |
| `docker-compose.develop.yml` (`45` lines) restricts `build.args` to `5` public keys and injects secrets via `env_file: - .env` | **CONFIRMED FOR WORKING TREE ONLY (`3b01d4fd`).** The prior report underplayed the operational hazard of `MM` status: staged index `0947864d` still contained all 7 private `build.args` and was subsequently pushed into `HEAD` (`38e66899`) mid-audit. |
| `.dockerignore` (`83` lines) blocks `.env*`, keys/credentials, `backups`, `scratch`, `logs`, `tmp`, and preserves `.env*.example` | **PARTIALLY CONFIRMED / OVERSTATED.** Existing `.env*` and `.env*.example` handling works, **but** `orchestration/v3_orchestration.sqlite*`, `staging_bundle.tar.gz` (containing `./.env.local`), `infra/docker/.git/`, `public/PLANES DE IMPLEMENTACION/`, `public/robots.txt.bak`, `.agent/`, `.agents/` pass through, and `scripts` + `!scripts/ci-build.js` has directory-pruning fragility. |
| `scripts/ci-build.js` has `ignored=False` (`DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md:138`) | **CHALLENGED.** `.dockerignore:82-83` excludes parent directory `scripts` before `!scripts/ci-build.js`, which fails under classic Docker `SkipDir` directory-pruning semantics (mitigated because `Dockerfile.develop` does not call `scripts/ci-build.js`). |
| `31/31` Vitest tests passed (`env-validation.test.ts`, `asset-cache-policy.test.ts`) | **EXECUTION CONFIRMED, COVERAGE CHALLENGED.** Independently re-run: `2/2` files, `31/31` tests pass. However, `env-validation.test.ts:652-705` only checks Supabase/URL isolation and `rm -f` order—it has **zero assertions** on private `ARG`/`ENV`/`build.args` removal or `.dockerignore` `.env*` exclusions. |
| `0` production file modifications (`Dockerfile`, `docker-compose.yml`, staging compose, prod workflow) | **CONFIRMED.** Production and staging configurations remain completely untouched. |
| Section 11 #2: verify `/api/health` after dynamic build | **REFUTED.** No `/api/health` route exists in `apps/getxobelaeskola-web/src/app/api/`. |
| Section 9: `HEAD` is `4b07ecc6`, `.git/AUTO_MERGE` = `True`, `docker-compose.develop.yml` = `MM` | **SUPERSEDED MID-AUDIT.** At `18:10:21 +0700`, external commit `38e66899` pushed the 45 pre-staged files + 13 app files to `origin/develop`, clearing `.git/AUTO_MERGE` and leaving `docker-compose.develop.yml` as ` M` (working tree `3b01d4fd` vs `HEAD` `0947864d`). |

---

## 3. Security Vulnerabilities Discovered

### 3.1 Secret Exposure Vectors (`ARG`, `ENV`, `build.args`, `COPY`, Source)
1. **Committed `origin/develop` (`38e66899`) `docker-compose.develop.yml` (`0947864d`) Still Declares 7 Secret `build.args`:**
   - `git show 38e66899:docker-compose.develop.yml` lines 10–18 pass `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `GOOGLE_CALENDAR_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `STRIPE_WEBHOOK_SECRET`, and `RESEND_API_KEY` into `services.web-develop.build.args`.
   - Simultaneously, `38e66899:.dockerignore` (`eea5188b`, 10 lines) does **not** exclude root `.env` (`ln -sf ../.env.develop .env`), nested `.env*`, or `orchestration/.credentials`.
2. **Working-Tree `Dockerfile.develop` & `docker-compose.develop.yml` Have Zero Private `ARG`/`ENV`/`build.args`:**
   - `Dockerfile.develop` (`180ad30e`) declares exactly 5 public `ARG`s (lines 22–26: `APP_ENV=develop`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_APP_URL`), 7 non-secret `builder` `ENV`s (lines 19, 29–34), and 6 non-secret `runner` `ENV`s (lines 49–52, 72–73).
   - Working-tree `docker-compose.develop.yml` (`3b01d4fd`, lines 6–11) forwards only those 5 public variables in `build.args`.
3. **Local-Build `.env.local` Exposure via `staging_bundle.tar.gz`:**
   - `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`176,271,360 B` / `168.11 MiB`) is ignored by `.gitignore:66` (`*.tar.gz`), **not** ignored by `.dockerignore`, and `tar -tzf` confirms `./.env.local` is packed inside it. A local `docker build` sends it into `builder` via `COPY . .` (line 18), though not into `runner` (lines 60–63) and it is absent from clean CI clones.
4. **Defense-in-Depth `rm -f` Gap in `Dockerfile.develop:38`:**
   - `rm -f` lists 8 explicit `.env*` filenames *after* `COPY . .` (cannot purge an earlier `COPY` layer) and omits `.env.develop.local` / `.env.production.local` / `.env.staging`. Currently mitigated in CI by `.dockerignore:17-20` (`.env`, `.env.*`, `**/.env`, `**/.env.*`).
5. **Pre-Existing Hardcoded Runtime Fallbacks & Secrets in Application Code (Outside Docker Hardening Diff, Compiled into `runner`):**
   - `src/app/api/notion/sync/route.ts:17`: hardcoded secret comparison (`secret !== '...'`).
   - `src/app/api/email/send/route.ts:16`: `INTERNAL_API_SECRET` falls back to a hardcoded string when unset.
   - `src/app/api/iot/wind/route.ts:11`: `IOT_API_KEY` falls back to a hardcoded string when unset.
   - `src/app/api/cron/process-newsletters/route.ts:37-41` & `src/app/api/cron/check-alerts/route.ts:12`: if `CRON_SECRET` is unset in `../.env.develop`, Bearer auth is bypassed.
6. **Production Contamination Check:**
   - **Verified `0` modifications** to `Dockerfile`, `docker-compose.yml`, `apps/getxobelaeskola-web/docker-compose.yml`, `apps/getxobelaeskola-web/docker-compose.staging.yml`, and `.github/workflows/deploy-getxobelaeskola.yml`.
   - Zero production project refs (`xbledhifomblirxurtyv`), production domains (`getxobelaeskola.com`, `getxobelaeskola.cloud`), or `../.env.production` fallbacks appear in `.dockerignore`, `Dockerfile.develop`, `docker-compose.develop.yml`, or `.github/workflows/deploy-develop.yml`.

---

## 4. Docker Build Architecture Assessment

Independent review of `Dockerfile.develop` against Next.js `14.2.35` standalone internals (`next/dist/server/config.js`, `next/dist/lib/find-root.js`, `next/dist/build/utils.js`) and `apps/getxobelaeskola-web/next.config.mjs`:

### 4.1 What Is Verified Correct
- **Node.js 22 Alpine Compatibility (`node:22-alpine`):** Satisfies `engines.node >= 20.0.0`. `next@14.2.35` (`@next/swc-linux-x64-musl`) and `sharp@0.34.5` (`@img/sharp-linuxmusl-x64`, `@img/sharp-libvips-linuxmusl-x64`) ship musl prebuilds; no `node-canvas` or `playwright` runtime deps exist (`next.config.mjs:71-72` uses custom `imageLoader.ts`). `instrumentation.ts` (`dns.setDefaultResultOrder('ipv4first')`), `googleapis`, `stripe`, `firebase-admin`, `pg`, `resend`, and `@supabase/*` are compatible with Node 22 Alpine.
- **Monorepo Standalone Output Path (`Dockerfile.develop:60-66, 75`):** Because `apps/getxobelaeskola-web/next.config.mjs` omits `experimental.outputFileTracingRoot`, Next.js walks upward to `/app/package-lock.json` and sets `outputFileTracingRoot = /app`, emitting:
  - `.next/standalone/apps/getxobelaeskola-web/server.js`
  - `.next/standalone/node_modules/next` (hoisted at root per `package-lock.json:19631`)
  `Dockerfile.develop` copies `.next/standalone` to `./`, `public` to `./apps/getxobelaeskola-web/public`, `.next/static` to `./apps/getxobelaeskola-web/.next/static`, and `messages` to `./apps/getxobelaeskola-web/messages`, checks `test -d node_modules/next`, and executes `node apps/getxobelaeskola-web/server.js`.
- **Non-Root Execution:** `runner` creates `nodejs` (`gid=1001`) and `nextjs` (`uid=1001`), copies standalone/public/static/messages with `--chown=nextjs:nodejs` (preserving write access for ISR cache under `.next`), sets `USER nextjs`, exposes `3000`, and pins `PORT=3000`, `HOSTNAME=0.0.0.0`.
- **Improvements over Production `Dockerfile`:** Unlike production `Dockerfile` (`Dockerfile:24-50`, which writes placeholder `.env.local` and duplicates `public`/`.next/static`/`node_modules`), `Dockerfile.develop` eliminates placeholder env poisoning, strips all private build `ARG`/`ENV`s, deduplicates standalone copies, and enforces `assertValidDevelopSupabaseEnv` + `assertValidDevelopAppUrl(..., { requireHttps: true })` pre-build.

### 4.2 Architectural Defects Identified
1. **`[MEDIUM]` Redundant `chown -R` Duplicates ~173.72 MB in `runner` (`Dockerfile.develop:61, 66-68`):**
   - Line 61 already copies `public` with `--chown=nextjs:nodejs`. Line 67–68 then executes `mkdir -p apps/getxobelaeskola-web/public/images && chown -R nextjs:nodejs apps/getxobelaeskola-web/public/images` in a separate `RUN` layer, triggering OverlayFS copy-up on all `173.72 MB` of files under `public/images/`.
2. **`[MEDIUM]` `deps` Stage Omits Workspace `package.json`s & Uses `npm install` Instead of `npm ci` (`Dockerfile.develop:7-10`):**
   - Root `package.json:5-8` defines `"workspaces": ["apps/*", "packages/*"]`, yet `deps` copies only `package.json package-lock.json ./` and runs `npm install --legacy-peer-deps`.
   - Workspace-only dependencies (`@vercel/analytics`, `@vercel/speed-insights` in `apps/getxobelaeskola-web/package.json:45-46`) are skipped in `deps` (build currently survives only because `AnalyticsConsentGate.tsx` returns `null` and other deps are duplicated in root `package.json`), and `npm install` risks lockfile drift vs `npm ci`.
3. **`[MEDIUM]` Missing Runtime Files for `/api/notion/sync` (`src/app/api/notion/sync/route.ts:34`, `src/lib/services/notion-sync.ts:40-44`):**
   - `/api/notion/sync` spawns `node ${path.join(process.cwd(), 'scripts', 'supabase-notion-bridge.js')}` and reads `scripts/table_to_notion_map.json` + `supabase_schema.json`. None of these three files exist on disk under `apps/getxobelaeskola-web/` or in `runner`.
4. **`[MEDIUM]` Missing `HEALTHCHECK` and `/api/health` Endpoint:** Neither `Dockerfile.develop` nor `docker-compose.develop.yml` defines a healthcheck, and `src/app/api/health` does not exist.
5. **`[LOW]` `puppeteer` `postinstall` & `libc6-compat` Placement & Fragile `CMD` Fallback:**
   - `puppeteer@^24.37.5` (`devDependencies`) downloads ~`150-200 MB` glibc Chromium into `/root/.cache/puppeteer` during `deps` (`PUPPETEER_SKIP_DOWNLOAD=true` not set).
   - `libc6-compat` is installed only in `deps` (line 5), not `builder` or `runner`.
   - `experimental.outputFileTracingRoot` is implicit in `next.config.mjs`, and the `CMD` `else exec node server.js` fallback would boot without `public/`, `.next/static/`, or `messages/`.
   - `messages/` contains backup/template artifacts (`es.json.corrupted`, `es.json.original`, `es.json.template`) shipped into `runner`.

---

## 5. Runtime Environment Assessment

### 5.1 8-Stage Environment Variable Lifecycle
1. **GitHub Actions (`.github/workflows/deploy-develop.yml`, staged/committed `691ef5b9`):** Uses `appleboy/ssh-action@v1.0.3` with `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_APP_DIR`. Zero app secrets transit Actions.
2. **VPS Shell (`deploy-develop.yml:46-54, 124-136`):** Parses `../.env.develop` with AWK (`extract_env_val`) without `source`-ing or printing secret values; runs `env-validation.mjs` inside a subshell and `unset`s temp vars before Compose.
3. **VPS Host File (`../.env.develop`):** Enforced non-empty (`[ ! -f ] || [ ! -s ]`), canonicalized via `readlink -f`, blocked from resolving to `$PROD_DIR/.env`, `../.env.production`, or `../.env`, and checked against `xbledhifomblirxurtyv` and production domains. **Gap:** Only 4 vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, `SUPABASE_SERVICE_ROLE_KEY`) are validated pre-flight.
4. **`.env` Symlink (`deploy-develop.yml:61-75`):** Creates `ln -sf ../.env.develop .env` inside `$DEV_DIR`.
5. **Docker Compose Interpolation (`docker-compose.develop.yml`):** Working tree (`3b01d4fd`) interpolates only 4 public build vars (`NEXT_PUBLIC_SUPABASE_URL:?`, `NEXT_PUBLIC_SUPABASE_ANON_KEY:?`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:-`, `NEXT_PUBLIC_APP_URL:?`) + runtime `NEXT_PUBLIC_APP_URL:?`. *(Staged/committed `0947864d` still interpolates all 7 private secrets in `build.args`!)*
6. **Docker Build Arguments (`Dockerfile.develop:21-42`):** Only the 5 public `ARG`s + 6 public `ENV`s (`NEXT_PUBLIC_APP_ENV=${APP_ENV}`).
7. **Container Runtime Environment (`docker-compose.develop.yml:31-39`):** `env_file: - .env` injects all runtime variables from `../.env.develop`; `environment:` pins `NODE_ENV=production`, `APP_ENV=develop`, `NEXT_PUBLIC_APP_ENV=develop`, `PORT=3000`, `HOSTNAME=0.0.0.0`, `NEXT_PUBLIC_APP_URL`.
8. **Next.js Server/Client Execution:** Only `NEXT_PUBLIC_*` vars are inlined at build time; server routes/modules read private secrets dynamically from `process.env.*`.

### 5.2 Audit of the 7 Priority Credentials & Runtime Consumers
| Variable | Build-Time Need | Runtime Consumers & Graceful Degradation | Findings / Caveats |
|---|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | **None** (`admin.ts:21,41` skips during `phase-production-build`) | `admin.ts`, `metering.ts`, `/api/module/[id]`, `/api/notion/sync` | Fails closed at DEVELOP runtime (`admin.ts:41-82`). **`sitemap.ts`** prerenders at build time with `'placeholder'` -> omits dynamic courses from `/sitemap.xml`. |
| `STRIPE_SECRET_KEY` | **None** (`stripe.ts:5,14` exports `null`) | Checkout/membership/webhook routes, `actions/stripe.ts`, `automation-service.ts` | Runtime routes guard `if (!stripe)` -> HTTP `503`. Unchecked in `deploy-develop.yml` pre-flight. |
| `STRIPE_WEBHOOK_SECRET` | **None** (`api/webhook/route.ts:9` unused until `POST`) | `src/app/api/webhook/route.ts:30` | If missing at runtime when `STRIPE_SECRET_KEY` is set, returns `400` instead of `503`. Unchecked in pre-flight. |
| `GOOGLE_PRIVATE_KEY` | **None** (`google-calendar.ts:8,11-15` safe with `undefined`) | `google-calendar.ts` -> admin calendar APIs, webhook handlers, course pages | `.replace(/\\n/g, '\n')` works with single-line unquoted `\n` in `env_file`. Raw multiline PEM or quoted keys on older Compose parsers fail PEM decoding. |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | **None** | `src/lib/google-calendar.ts` | Unchecked in `deploy-develop.yml` pre-flight. |
| `GOOGLE_CALENDAR_ID` | **None** | `src/lib/google-calendar.ts` | Unchecked in `deploy-develop.yml` pre-flight. |
| `RESEND_API_KEY` | **None** (`resend.ts:11` exports `null`) | `resend.ts` -> contact, email, cron, newsletter, webhook routes | Unchecked in `deploy-develop.yml` pre-flight (degrades to simulation log mode). |

### 5.3 Exhaustive `NEXT_PUBLIC_*` & Other Server Env Scan
- All active `NEXT_PUBLIC_*` variables in `src/` and `next.config.mjs` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_APP_ENV`) are present in `Dockerfile.develop` and `docker-compose.develop.yml`.
- `NEXT_PUBLIC_SITE_URL` (`oauth-redirect.ts:56`) is unused in DEVELOP mode (`oauth-redirect.ts:122-182`).
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` has **0** references in `src/` or `next.config.mjs` (safe optional `:-` in working tree `docker-compose.develop.yml`, unguarded in committed `0947864d`).
- Other server-only variables used in `src/` (`CRON_SECRET`, `INTERNAL_API_SECRET`, `IOT_API_KEY`, `WIND_SENSOR_API_KEY`, `GOOGLE_AI_API_KEY`, `GOOGLE_API_KEY`, `OPENAI_API_KEY`, `OPENAI_API_KEYS`, `NOTION_TOKEN`, `AEMET_API_KEY`, `EUSKALMET_*`, `FIREBASE_*`, `GOOGLE_SHEETS_WEBHOOK_URL`, `DEFAULT_FROM_EMAIL`, `ADMIN_EMAIL`) are absent from `Dockerfile.develop`/`build.args` and depend entirely on VPS `../.env.develop` completeness. `.env.example` (5 vars) and `.env.production.example` are incomplete, and no `.env.develop.example` exists.

---

## 6. `.dockerignore` Forensic Assessment

Line-by-line forensic evaluation of working-tree `C:\Users\User\Desktop\agenc-ia\.dockerignore` (`83` lines; note that `HEAD` `38e66899` still has the old 10-line `.dockerignore` `eea5188b`):

- **`.env*` Exclusion & `.env*.example` Preservation (`lines 17-24`):**
  - Blocks all 4 existing real `.env*` files on disk (`.env.local`, `apps/getxobelaeskola-web/.env.local`, `apps/mana-congelados/.env.local`, `packages/ai-orchestrator/antigravity-core/orchestration/.env`) and host-symlinked `.env` -> `../.env.develop`.
  - Preserves all 5 non-backup `.env*.example` templates (`.env.example`, `apps/getxobelaeskola-web/.env.example`, `.env.production.example`, `apps/inmobiliaria-demo/.env.example`, `orchestration/.env.example`), while `backups/antigravity_backup/.env.example` stays excluded by `**/backups` on line 55.
  - **Gap:** Missing `.envrc`, `.env_*`, and `*.env` (e.g., `prod.env`).
- **`node_modules` & `.next` (`lines 2-5`):** Excludes all `10` `node_modules` trees and all `5` `.next` directories across the monorepo.
- **Keys, Certificates, Credentials (`lines 27-50`):** Blocks existing `.pem` files in `.venv` and `orchestration/.credentials`. Missing preventive patterns: `*.cer`, `*.der`, `*.ppk`, `*.gpg`, `*.asc`, `id_rsa*`, `id_ed25519*`, `*firebase*adminsdk*`, `*.secret*`.
- **Nested Tooling & Root-Anchored Patterns (`lines 14, 65-75`):**
  - `.git` (line 14) is root-anchored only -> **misses `infra/docker/.git/`** (`17` files).
  - `.Jules`, `.jules_bases`, `.openclaw`, `.n8n_local` are root-anchored and case-sensitive -> **misses `orchestration/.jules`**, **`.agent/scripts/.jules_bases/`** (`25` files), and **`infra/docker/.openclaw/`**.
  - `*.log*` is root-anchored -> misses nested `**/*.log*`.
  - `.agent/` (`223` files), `apps/getxobelaeskola-web/.agents/` (`386` files), `memory/`, `project_memory/`, `__pycache__/`, `**/*.pyc`, and `.pytest_cache/` are unignored.
- **`scripts` + `!scripts/ci-build.js` Negation Defect (`lines 82-83`):**
  - Excluding parent directory `scripts` rather than `scripts/*` + `scripts/**/*` breaks `!scripts/ci-build.js` under classic Docker `SkipDir` directory-pruning semantics (contradicting `DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md:138`). Additionally, `Dockerfile.develop` does not invoke `scripts/ci-build.js`, and root-anchored `scripts` does not exclude `apps/getxobelaeskola-web/scripts/` (`12` files) or `orchestration/scripts/` (`55` files).
- **Backup, Package & Archive Gaps:**
  - `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`168.11 MiB`, containing `./.env.local`) is NOT ignored.
  - `apps/getxobelaeskola-web/public/PLANES DE IMPLEMENTACION/` (`21` `.md` files, `1.01 MiB`) and `apps/getxobelaeskola-web/public/robots.txt.bak` (`173 B`) pass `.dockerignore` and enter the final `runner` image.
  - `kali-archive-keyring_2025.1_all.deb` and root `*.txt` log dumps (`run_log.txt`, `diag_output.txt`, etc.) are unignored.

---

## 7. SQLite and Build-Context Assessment

Full repository tree simulation (excluding `.git` and `node_modules`) under working-tree `.dockerignore` rules shows **5,333 files totaling 608,447,666 bytes (580.26 MiB)** enter `COPY . .` in `Dockerfile.develop` Stage 2 (`builder`). Only ~`2,250` files (~`359 MiB`) are required by `apps/getxobelaeskola-web`; **~3,083 files (~221.3 MiB / 38.1%) are unnecessary build-context bloat**.

### Critical SQLite Investigation (`orchestration/v3_orchestration.sqlite*`)
- **Can they enter the Docker build context?** **YES.** `orchestration/v3_orchestration.sqlite` (`749,568 B`), `orchestration/v3_orchestration.sqlite-shm` (`32,768 B`), and `orchestration/v3_orchestration.sqlite-wal` (`0 B`) reside in root `orchestration/` and bypass `.dockerignore:74-75` (`orchestration/*.db`, `orchestration/*.err`).
- **Should they be excluded?** **YES.** Static import scans of `Dockerfile.develop`, `package.json`, `apps/getxobelaeskola-web/package.json`, `next.config.mjs`, `tsconfig.json:42` (which explicitly excludes `"orchestration"`), and `apps/getxobelaeskola-web/src/**` confirm **zero dependencies** on `orchestration/`, `packages/`, root `src/`, or root `scripts/`.
- **Other `orchestration/` & Unnecessary Artifacts Passing `COPY . .`:**
  - `orchestration/**`: `464` files / `5.48 MiB` (SQLite DB + WAL/SHM, `storage/screenshots/` 51 PNGs, `orchestrator-api/`, `dashboard/`, `scripts/`, `tests/`, `.claude/`, `.github/`, `.jules/`, `antigravity-mcp-config.json`).
  - `apps/getxobelaeskola-web/staging_bundle.tar.gz`: `1` file / `168.11 MiB` (contains `./.env.local`).
  - Root legacy app (`src/`, `public/`, `messages/`): `930` files / `11.23 MiB`.
  - Unrelated workspace apps (`inmobiliaria-demo`, `mission-control-ui`, `mana-congelados`): `212` files / `20.57 MiB`.
  - `apps/getxobelaeskola-web/.agents/` + root `.agent/`: `609` files / `5.34 MiB` (including `.agent/mcp_config.json` & `.agent/scripts/.jules_bases/`).
  - `android/` + `ios/` + `docs/` + `supabase/` + `n8n-manager/` + `data/` + `infra/` + root `V8_*.md`/`PHASE_10_*.md`/`lighthouse-*.json`/`*.txt`: ~`845` files / ~`10.5 MiB`.
  - *(Note: Stage 3 `runner` copies only `.next/standalone`, `public`, `.next/static`, and `messages`, so `orchestration/` and `staging_bundle.tar.gz` stop at `builder`—except `public/PLANES DE IMPLEMENTACION/` and `public/robots.txt.bak`, which DO enter `runner`.)*

---

## 8. Git Integrity Assessment

### 8.1 Forensic Timeline (Baseline vs. Mid-Audit Mutation)
| Item | At Audit Start (`18:06:11 +0700`) | Current Verified State (`18:17:58 +0700`) |
|---|---|---|
| **Branch** | `develop...origin/develop` | `develop...origin/develop` (`0 0`) |
| **`HEAD`** | `4b07ecc66860229f66796f65f6070fdf75042ae2` | **`38e6689916d4e4e5c49f27ada5dfe09f28add813`** *(external commit+push at `18:10:21 +0700`)* |
| **Staged Index** | **45 pre-staged files** (left over from `03:06:03` conflicted `pull --rebase --autostash`), incl. `deploy-develop.yml` (`691ef5b9`) & unhardened `docker-compose.develop.yml` (`0947864d`) | **0 staged files** (`git diff --cached` empty — `38e66899` swept all 45 pre-staged + 13 GuardaMaterial/i18n/courses files onto `origin/develop`) |
| **`.git/AUTO_MERGE`** | `True` (`50cded8a`) | `False` (cleared by `38e66899` commit) |
| **`git ls-files -u`** | `0` unmerged entries | `0` unmerged entries |
| **Stashes (`3`)** | `stash@{0}` (`fdd0cc69`, `autostash`), `stash@{1}` (`2def803e`), `stash@{2}` (`7f97fb5a`) | **All 3 intact** (`ORIG_HEAD` `eb9caae2` also present) |

### 8.2 Staged/Committed vs. Working-Tree `docker-compose.develop.yml` Comparison
- **Baseline `HEAD` (`4b07ecc6`, blob `76de5b24`):** Referenced `dockerfile: Dockerfile`, lacked `APP_ENV`, lacked `:?` fail-fast guards, hardcoded `https://develop.controlmanager.cloud`, and passed all 7 private secrets in `build.args`.
- **Staged at `18:06` & Now Committed in `38e66899` (`0947864d`):** **Earlier intermediate configuration** from before the `04:57:29` secret-removal hardening. Switches to `Dockerfile.develop`, adds `APP_ENV=develop`, `:?` guards, `getxo-dev-compress`, and runtime `environment:`—**but STILL passes all 7 private/runtime secrets (`SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `GOOGLE_CALENDAR_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`) in `build.args` and lacks `:-` on `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`**.
- **Working Tree (`3b01d4fd`, mtime `04:57:29`, status ` M` unstaged):** Hardened configuration removing all 7 private/runtime variables from `build.args` and adding `:-` to `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.

### 8.3 Unstaged, Untracked & Repository Corruption Hazards
1. **Unstaged Modified Files (`4`):**
   - `.dockerignore` (`eea5188b` -> hardened `1baf411d`)
   - `docker-compose.develop.yml` (`0947864d` -> hardened `3b01d4fd`)
   - `apps/getxobelaeskola-web/src/app/[locale]/courses/[slug]/page.tsx` (`150 €` + `bautismo-windsurf` — split from `courses/page.tsx` committed in `38e66899`!)
   - `apps/getxobelaeskola-web/src/instrumentation.ts` (Edge-safe dynamic `await import('dns')`)
2. **Untracked Files (`54` + `DEVELOP_DOCKER_SECURITY_INDEPENDENT_AUDIT.md`):**
   - **Critical Missing Dependencies Imported/Used by `38e66899`:** `Dockerfile.develop` (`180ad30e`), `src/lib/supabase/env-validation.mjs` (+ `.d.ts`), `src/lib/i18n/namespaces.ts`, `src/components/providers/FullIntlLayout.tsx`, `src/components/sections/Blog/BlogThumbnail.tsx`, `src/lib/auth/oauth-redirect.ts`, `src/lib/auth/session-hint.ts`, `src/app/api/newsletter/status/route.ts`, and `23` route `layout.tsx` files (`auth`, `club`, `contact`, `contacto`, `cookies`, `courses`, `experiences`, `glosario`, `home-1..4,10..13`, `instructor`, `rental`, `servicios`, `staff`, `tools`, `verify`, `wind-lab`).
   - **New Tests (`5`):** `newsletter/status/route.test.ts`, `asset-cache-policy.test.ts`, `oauth-redirect.test.ts`, `homepage-perf-regressions.test.ts`, `env-validation.test.ts`.
   - **Non-App/Report Files (`18`):** `apps/getxobelaeskola-web/docker-compose.yml`, `docker-compose.staging.yml`, and `16` `PHASE_*`/`*_REPORT.md` files (plus this audit report) — **never run `git add -A`**.
3. **Corrupt Packed Git Object (`HIGH`):**
   - `git cat-file -p af64e496066f0fef3646ebc0087d2ad5dcd8811b` (`apps/getxobelaeskola-web/src/components/staff/BoatsTab.tsx`) fails with `error: inflate: data stream error (incorrect data check)` in `.git/objects/pack/pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` (working-tree file still hashes to `af64e496`).
4. **Future Commit Warning:** Running `git add .dockerignore Dockerfile.develop docker-compose.develop.yml` + `git commit` would commit ONLY those 3 files—still leaving `origin/develop` broken on the 37 untracked app/workflow dependencies and split `courses/[slug]/page.tsx`.

---

## 9. Deployment Workflow Compatibility

- `.github/workflows/deploy-develop.yml` (`691ef5b9`, now live on `origin/develop` via `38e66899`) is **architecturally compatible** with working-tree `Dockerfile.develop` and `docker-compose.develop.yml`:
  - Triggers on `Dockerfile.develop` (`line 9`), `docker-compose.develop.yml` (`line 10`), and `apps/getxobelaeskola-web/**` (`line 7`).
  - Enforces strict `../.env.develop` isolation (`lines 56-136`), creates `ln -sf ../.env.develop .env` (`line 75`), validates `env-validation.mjs`, and runs `docker compose -p getxo-develop -f docker-compose.develop.yml up -d --build web-develop` (`line 137`).
- **Active Compatibility Breakage & Pre-Flight Gap:**
  1. `38e66899` already triggered/lives on `origin/develop` with `691ef5b9`, yet `env-validation.mjs` and `Dockerfile.develop` are missing from `origin/develop` -> workflow fails at pre-flight / build until reconciled.
  2. `deploy-develop.yml:101-135` validates only 4 variables; removing the other 7 variables from `build.args` means missing `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, `GOOGLE_*`, or `CRON_SECRET` in VPS `../.env.develop` will no longer fail Compose interpolation at build time.

---

## 10. Detailed Findings Classified by Severity

### CRITICAL
- **C-1 — `origin/develop` (`38e66899`) Broken & Unhardened Mid-Audit; Secret `build.args` (`0947864d`) Pushed Without `Dockerfile.develop` or Required Imports**
  - **Evidence:** `git log -n 2` (`38e66899` at `18:10:21 +0700` over `4b07ecc6`), `git show 38e66899:docker-compose.develop.yml` (`0947864d`), `git show 38e66899:.dockerignore` (`eea5188b`), and `git status --short` showing `Dockerfile.develop`, `env-validation.mjs`, `FullIntlLayout.tsx`, `namespaces.ts`, `BlogThumbnail.tsx`, `oauth-redirect.ts`, `session-hint.ts`, `/api/newsletter/status/route.ts`, and `23` `layout.tsx` files all untracked (`??`), while hardened `docker-compose.develop.yml` (`3b01d4fd`) and `.dockerignore` (`1baf411d`) remain unstaged (` M`).
  - **Impact:** `origin/develop` cannot build or pass pre-flight (`deploy-develop.yml` references missing `env-validation.mjs` and `Dockerfile.develop`), still carries 7 secret `build.args` + unhardened `.dockerignore`, and staging only the 3 Docker files leaves 37 missing app dependencies.

### HIGH
- **H-1 — Active SQLite Database (`orchestration/v3_orchestration.sqlite*`) & 461 Unused `orchestration/` Files Enter `COPY . .`**
  - **Evidence:** `.dockerignore:74-75` (`orchestration/*.db`, `orchestration/*.err`) misses `orchestration/v3_orchestration.sqlite` (`749,568 B`), `-shm` (`32,768 B`), `-wal` (`0 B`), and `461` other files (`5.48 MiB`). `apps/getxobelaeskola-web` has 0 dependencies on `orchestration/`.
- **H-2 — Unignored `staging_bundle.tar.gz` (`168.11 MiB`) Contains `./.env.local` and ~221.3 MiB Context Bloat**
  - **Evidence:** `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`176,271,360 B`) is `.gitignore`d (`*.tar.gz`) but NOT `.dockerignore`d; `tar -tzf` confirms `./.env.local` is inside; `5,333` files / `580.26 MiB` pass `.dockerignore` (`38.1%` unnecessary bloat).
- **H-3 — `public/PLANES DE IMPLEMENTACION/` (`21` `.md` Files) & `public/robots.txt.bak` Enter Final Stage 3 `runner` Image**
  - **Evidence:** `apps/getxobelaeskola-web/public/PLANES DE IMPLEMENTACION/` (`1.01 MiB`) and `public/robots.txt.bak` (`173 B`) pass `.dockerignore` and are copied by `Dockerfile.develop:61` into `runner`'s publicly served `public/` directory.
- **H-4 — Corrupt Packed Git Object (`af64e496`) in `.git/objects/pack/` & Split `courses/[slug]` Pricing Update**
  - **Evidence:** `git cat-file -p af64e496066f0fef3646ebc0087d2ad5dcd8811b` (`BoatsTab.tsx`) fails zlib inflation (`pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack`), while `courses/page.tsx` (`150 €`) was pushed in `38e66899` without `courses/[slug]/page.tsx` (` M`).
- **H-5 — Pre-Flight Validation Gap in `deploy-develop.yml` for Runtime-Only Secrets & Cron Auth Bypass Risk**
  - **Evidence:** `.github/workflows/deploy-develop.yml:101-135` checks only 4 vars (`SUPABASE_*` + `APP_URL`); `STRIPE_*`, `RESEND_API_KEY`, `GOOGLE_*`, and `CRON_SECRET` are unchecked (missing `CRON_SECRET` disables auth on `/api/cron/process-newsletters:37-41` & `/api/cron/check-alerts:12`; `INTERNAL_API_SECRET` & `IOT_API_KEY` fall back to hardcoded defaults).

### MEDIUM
- **M-1 — Redundant `chown -R` on `public/images` Duplicates ~173.72 MB in `runner` OverlayFS** (`Dockerfile.develop:61, 66-68`).
- **M-2 — `deps` Stage Omits Workspace `package.json`s & Uses `npm install` Instead of `npm ci`** (`Dockerfile.develop:7-10`, skipping workspace-only `@vercel/analytics` & `@vercel/speed-insights`).
- **M-3 — `.dockerignore` Directory-Pruning Bug (`scripts` + `!scripts/ci-build.js`), Nested `.git` (`infra/docker/.git/`), Root-Anchored Patterns, and Missing Preventive Wildcards** (`*.sqlite*`, `**/*.db*`, `*.tar.gz`, `*.bak`, `*.deb`, `*.cer`, `*.der`, `*.ppk`, `*.gpg`, `*.asc`, `id_rsa*`, `id_ed25519*`, `*firebase*adminsdk*`, `.envrc`, `**/.agent`, `**/.agents`, `**/__pycache__`, `**/.pytest_cache`, `**/*.log*`, `**/*.err`, `**/.jules*`, `**/.openclaw`).
- **M-4 — `src/app/sitemap.ts` Statically Prerendered Without `SUPABASE_SERVICE_ROLE_KEY` at Build Time** (emits static routes only, omitting dynamic course slugs).
- **M-5 — Missing Runtime Files for `/api/notion/sync` (`scripts/supabase-notion-bridge.js`, `table_to_notion_map.json`, `supabase_schema.json`)** (`route.ts:34`, `notion-sync.ts:40-44`).
- **M-6 — No `HEALTHCHECK` & Non-Existent `/api/health` Endpoint Cited in Prior Report** (`DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md:200`).
- **M-7 — Vitest `31/31` Suite Does Not Assert Secret Removal in `Dockerfile.develop`/`build.args` or `.dockerignore` Rules** (`env-validation.test.ts:652-705`).
- **M-8 — `GOOGLE_PRIVATE_KEY` Parsing Sensitivity Across Compose `env_file` Parsers** (`google-calendar.ts:8` + `env_file: - .env`).
- **M-9 — Uncommitted `src/instrumentation.ts` (` M`), Stash Residue (`stash@{0..2}` + `ORIG_HEAD`), & 18 Untracked Report/Compose Files** risking `git add -A` contamination.

### LOW
- **L-1 — `puppeteer` `postinstall` Downloads Unused ~150–200 MB Glibc Chromium in `deps` on Alpine** (`Dockerfile.develop:9-10`, `package.json:115`).
- **L-2 — `libc6-compat` Installed Only in `deps`, Absent in `builder` and `runner`** (`Dockerfile.develop:5`).
- **L-3 — Implicit `outputFileTracingRoot` & Broken `CMD` Fallback (`else exec node server.js`)** (`next.config.mjs`, `Dockerfile.develop:75`).
- **L-4 — `docker-compose.develop.yml` `env_file: .env` Couples Local/Manual Runs to Workflow Symlink & `Dockerfile.develop:38` `rm -f` Omits `.env*.local`**.
- **L-5 — Non-Runtime `messages/es.json.{corrupted,original,template}` Shipped in `runner`**.
- **L-6 — Incomplete `.env*.example` Templates, Unused `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `400` vs `503` on Missing `STRIPE_WEBHOOK_SECRET`, Hardcoded Email/Domain Fallbacks, & `fsmonitor--daemon.ipc` Error**.

### INFORMATIONAL
- **I-1 — Pre-Existing Hardcoded Secret in `src/app/api/notion/sync/route.ts:17`** (outside Docker diff, compiled into `runner`; recommend rotating to env var).
- **I-2 — Production Configuration Integrity Confirmed (`0` edits)**; `Dockerfile.develop` substantially improves on production `Dockerfile` (no placeholder `.env.local`, no duplicate `node_modules`).
- **I-3 — `apps/getxobelaeskola-web` Build Isolation Confirmed** (0 imports from `orchestration/`, `packages/`, or root `src/`/`scripts/`).
- **I-4 — Dynamic Docker Build / `docker history` / Live Container Runtime Execution Remain `NOT VERIFIED`**.

---

## 11. Required Remediation Actions

1. **Reconcile & Repair Git Repository State (CRITICAL):**
   - Repair corrupt pack object `af64e496066f0fef3646ebc0087d2ad5dcd8811b` (confirming working-tree `BoatsTab.tsx` matches `af64e496` before `git hash-object -w` / repack or fresh clone verification).
   - Explicitly audit, stage, and commit **all together** (never `git add -A`):
     - Hardened `.dockerignore`, `Dockerfile.develop`, hardened `docker-compose.develop.yml` (`3b01d4fd`),
     - Unstaged fixes `src/app/[locale]/courses/[slug]/page.tsx` and `src/instrumentation.ts`,
     - All `37` untracked runtime/build/test files required by `38e66899` (`env-validation.mjs`, `.d.ts`, `namespaces.ts`, `FullIntlLayout.tsx`, `BlogThumbnail.tsx`, `oauth-redirect.ts`, `session-hint.ts`, `api/newsletter/status/route.ts`, `23` route `layout.tsx` files, `5` test files).
   - Exclude the `18+` non-app report markdown files and `apps/getxobelaeskola-web/docker-compose*.yml` (and keep `staging_bundle.tar.gz` out of Git and Docker context).
2. **Harden `.dockerignore` Further Before Build (HIGH):**
   - Exclude `orchestration` (or `**/*.sqlite*`, `**/*.db*`, `**/*.err`, `**/*.log*`), `*.tar.gz`, `**/*.tar.gz`, `*.bak`, `**/*.bak`, `*.deb`, `**/.git`, `**/.agent`, `**/.agents`, `**/.jules*`, `**/.Jules`, `**/.openclaw`, `**/.n8n_local`, `**/__pycache__`, `**/.pytest_cache`, `**/*.pyc`, `apps/getxobelaeskola-web/public/PLANES DE IMPLEMENTACION`, unused workspace apps/root legacy `src`/`public`/`messages`/`android`/`ios`, and preventive key patterns (`*.cer`, `*.der`, `*.ppk`, `*.gpg`, `*.asc`, `id_rsa*`, `id_ed25519*`, `*firebase*adminsdk*`, `.envrc`).
   - Replace `scripts` + `!scripts/ci-build.js` with `**/scripts` (or `scripts/*` + `scripts/**/*` if `ci-build.js` is intentionally kept).
3. **Fix `Dockerfile.develop` Layer Bloat & `deps` Determinism (MEDIUM):**
   - Remove redundant `chown -R nextjs:nodejs apps/getxobelaeskola-web/public/images` (`Dockerfile.develop:67-68`) to save ~`173.72 MB` in `runner`.
   - Copy workspace `package.json` files into `deps` and use `PUPPETEER_SKIP_DOWNLOAD=true` + `npm ci --legacy-peer-deps` (or `npm install` if lockfile workspaces require).
   - Add `HEALTHCHECK` (alongside a lightweight `/api/health` route) or remove `/api/health` from operational runbooks.
4. **Harden VPS `../.env.develop` & `deploy-develop.yml` Pre-Flight Checks (HIGH):**
   - Verify on the VPS that `../.env.develop` populates `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` (single-line unquoted `\n`), `GOOGLE_CALENDAR_ID`, `CRON_SECRET`, `INTERNAL_API_SECRET`, `IOT_API_KEY`, and active AI/weather/Notion/Firebase keys, and add presence checks in `deploy-develop.yml`.
5. **Add Real Docker Hardening Regression Tests & Fix `sitemap.ts` (MEDIUM):**
   - Extend `env-validation.test.ts` to assert zero private `ARG`/`ENV`/`build.args` in `Dockerfile.develop` and `docker-compose.develop.yml`, plus `.dockerignore` exclusions (`**/.env*`, `**/*.sqlite*`, `*.tar.gz`, `!.env*.example`).
   - Add `export const dynamic = 'force-dynamic';` to `src/app/sitemap.ts` if dynamic course slugs are desired in DEVELOP `/sitemap.xml`.

---

## 12. Recommended Next Steps

1. **Do NOT deploy `HEAD` (`38e66899`) to DEVELOP** until Remediation Action #1 reconciles `origin/develop`.
2. Apply Remediation Actions #2–#5 (including `.dockerignore` SQLite/tarball/`public/PLANES DE IMPLEMENTACION` hardening and `Dockerfile.develop` `chown -R` removal) in a clean review pass.
3. Perform controlled manual Git staging (explicit path list only) and verify `git diff --cached` contains zero secrets and all 37 required app modules.
4. Run **Controlled Dynamic Validation** on the target builder/VPS:
   - `docker compose -p getxo-develop -f docker-compose.develop.yml build`
   - Verify `docker history --no-trunc` & `docker inspect` contain zero private credentials and `staging_bundle.tar.gz` / `v3_orchestration.sqlite*` are absent from the build context.
   - Start `web-develop` with `../.env.develop` (`env_file: - .env`) and verify HTTP `200` on `/es`, `/sitemap.xml`, `/api/newsletter/status`, and authenticated Stripe/Supabase/Google Calendar runtime paths.

---

## 13. Percentage-Based Completion Table

| Audit Workstream | Completion | Status | Grounded Summary |
|---|---|---|---|
| Docker Secret Boundary Audit (Working Tree) | **100%** | **PASS (Working Tree)** / **FAIL (`HEAD` `38e66899`)** | `0` private `ARG`/`ENV`/`build.args` in working tree; `HEAD` still holds unhardened `0947864d`. |
| Docker Build & Standalone Architecture Audit | **100%** | **PASS WITH DEFECTS** | Core standalone path mapping verified; `174 MB` `chown -R` bloat, `deps` workspace gap, missing `/api/health` & Notion bridge files found. |
| Runtime Environment & 8-Stage Lifecycle Audit | **100%** | **PARTIAL / GAPS** | `next build` & `env_file` isolation sound; pre-flight checks only 4 vars, `sitemap.ts` static-only, `CRON_SECRET`/`GOOGLE_PRIVATE_KEY` caveats. |
| `.dockerignore` & SQLite / Context Forensics | **100%** | **FAIL** | `v3_orchestration.sqlite*`, `staging_bundle.tar.gz` (`./.env.local`), `public/PLANES DE IMPLEMENTACION/`, and `scripts` pruning bug confirmed. |
| Git Integrity & Workflow Compatibility Audit | **100%** | **FAIL (CRITICAL)** | Mid-audit push `38e66899` broke `origin/develop` (`Dockerfile.develop` & 37 app deps untracked, `0947864d` pushed, corrupt pack object `af64e496`). |
| Adversarial Challenge & Test Audit (`31/31`) | **100%** | **COMPLETE** | `31/31` Vitest re-verified, but lacks Docker/Compose/ignore secret assertions; `/api/health` non-existent. |
| Dynamic Docker Build & Runtime Execution | **0%** | **`NOT VERIFIED`** | Strictly unexecuted per mission safety constraints. |

---

## 14. Final Independent Decision

**FINAL INDEPENDENT DECISION: `FAIL`**

Under Section 7 of the audit gate criteria, **critical Git integrity defects** (the staged-vs-working-tree `docker-compose.develop.yml` split culminating in mid-audit commit `38e66899` pushing unhardened `build.args` and broken missing-module imports to `origin/develop`, plus corrupt pack object `af64e496`), **high-severity `.dockerignore` / build-context leaks** (`orchestration/v3_orchestration.sqlite*`, `staging_bundle.tar.gz` containing `./.env.local`, and `public/PLANES DE IMPLEMENTACION/` entering `runner`), and **deployment pre-flight gaps** require full remediation before any controlled commit or deployment to DEVELOP may proceed.
