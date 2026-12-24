# Forensic Git Conflict & Security Regression Investigation (`develop`)

- **Project / Repository:** Getxo Bela Eskola / ControlManager (`C:\Users\User\Desktop\agenc-ia`)
- **Application:** `apps/getxobelaeskola-web`
- **Branch:** `develop`
- **Previous Baseline Commit:** `67cd871eef129b3e63f4c139e5d22f76bb5f74f6` (`2026-12-06 19:42:36 +0700`)
- **Current `HEAD`:** `4b07ecc66860229f66796f65f6070fdf75042ae2` (`2026-12-16 03:05:33 +0700` author / `03:06:02 +0700` committer)
- **Pre-Rebase Local Commit (`ORIG_HEAD`):** `eb9caae261cc92366587da7a7ec4eebf4f99c8ee` (`2026-12-16 03:05:33 +0700`)
- **Fetched Upstream Tip (`FETCH_HEAD`):** `d6f2028dec30b0b9fa805f59bed00c4d661c95f4` (`2026-12-15 16:46:53 +0700`)
- **Investigation Mode:** Strictly Read-Only Forensic Investigation (No code edits, no conflict resolution, no Git index/working-tree mutations, no infrastructure access)
- **Deliverable Date:** `2026-12-16` (`03:38:50`–`03:51:45 +0700` observation window)

---

## A. Executive Summary

### What Happened
The unresolved Git merge conflicts (`UU`) on `develop` were created at **`2026-12-16 03:06:01–03:06:03 +0700`** during an automated/operator **`git pull --rebase --autostash origin develop`** executed on top of a dirty working tree containing the audited DEVELOP security/OAuth/cache-policy remediation and homepage performance/i18n work:

1. Immediately prior (`03:05:33 +0700`), local commit `eb9caae2` (`fix(guarda-material): widen pricing card, remove eyebrow, fix hero title clipping`) was created on top of baseline `67cd871e`.
2. At `03:06:01 +0700`, `git pull --rebase --autostash origin develop` saved the 45 modified tracked working-tree files into `stash@{0}` (`fdd0cc69`), fetched `17` upstream commits from `origin/develop` (ending at `d6f2028d`), and cleanly rebased `eb9caae2` onto `d6f2028d` to create current `HEAD` `4b07ecc6` (`03:06:02 +0700`).
3. At `03:06:03 +0700`, Git attempted to re-apply `stash@{0}` onto `4b07ecc6`. The 3-way merge cleanly applied and staged `43` tracked files (`M `), **conflicted (`UU`)** on two files that had also been modified upstream between `67cd871e` and `d6f2028d`—`apps/getxobelaeskola-web/next.config.mjs` (changed in `1d358722`) and `apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx` (changed in `dae3bac9`, `88bd87a6`, `c02ac477`)—wrote `.git/AUTO_MERGE` (`50cded8a`), and retained `stash@{0}` on the stash stack.
4. **Two-Phase Divergence Observed in `next.config.mjs`:**
   - **At `03:13:39 +0700` (`FINAL_OPERATIONAL_READINESS_REPORT.md`):** `apps/getxobelaeskola-web/next.config.mjs` on disk matched `.git/AUTO_MERGE` blob `66ac73e8` (`194` lines, conflict markers at lines `24`, `94`, `125`), with `<<<<<<< Updated upstream` (Stage 2 `1e44b78a`) reintroducing the legacy production Supabase fallback (`xbledhifomblirxurtyv`) and unguarded `immutable` cache headers. Live Vitest failed `2/6` suites (`RollupError` at `next.config.mjs:24:0`).
   - **At `03:26:04 +0700` (Split Disk-vs-Index State):** `apps/getxobelaeskola-web/next.config.mjs` on disk was overwritten with exact Index Stage 3 (`ef219ceb` / `stash@{0}`, `4,690` bytes, `122` lines, `0` conflict markers) **without running `git add`**. While this caused the 6 focused Vitest suites to pass `105/105` on disk, it created a **false-green operational signal**: `next.config.mjs` remains `UU` unmerged in the Git index (retaining Stage 2 `1e44b78a` with `xbledhifomblirxurtyv` and keeping `.git/AUTO_MERGE` active), `1d358722`'s `getxobelaeskola.com` / `www.getxobelaeskola.com` `images.remotePatterns` and `CSP frame-ancestors` additions were silently dropped from disk, and `Section1Hero.tsx` remains blocked by active conflict markers at lines `397`, `442`, and `483`.
5. **Concurrent Workspace Drift (`03:24:27`–`03:51:45 +0700`):** Additional edits continued in the unmerged working tree (`courses/page.tsx` -> `MM`, `courses/[slug]/page.tsx` -> ` M`, `instrumentation.ts`, `servicios/material/page.tsx`, `messages/{en,es,eu,fr}.json`, and `GuardaMaterial/*` + `GuardaMaterial.test.tsx`). Subsequently, at **`03:51:45 +0700`** (during Gate 2 verification), an external concurrent workspace process also overwrote `Section1Hero.tsx` on disk from `.git/AUTO_MERGE` (`7a09c4ea`, `857` lines, markers at `397, 442, 483`) to exact Index Stage 3 (`9b14878c`, `810` lines, `26,805` bytes, `velero_*.avif?v=1`) **without running `git add`**. Both `next.config.mjs` and `Section1Hero.tsx` now share the same split disk-vs-index `UU` state: Stage 3 on disk, Stages `1/2/3` still `UU` in `git ls-files -u`, `.git/AUTO_MERGE` still preserving the raw conflicted blobs, and Stage 2 upstream fixes (`1d358722` `.com` hosts/CSP and `c02ac477` `velero_*_v2.{avif,webp}?v=7` alpha-mask assets) silently dropped from disk.

### Recoverability Without Losing Work
**Yes — the repository is fully recoverable without losing either the audited DEVELOP security/OAuth/performance work or valid upstream fixes.** Every original version is preserved intact across Git commit objects (`67cd871e`, `1d358722`, `c02ac477`, `4b07ecc6`), `git ls-files -u` Stages `1`/`2`/`3`, `stash@{0}` (`fdd0cc69`), and the live working tree.

### Audit Baseline Filename Clarification
`ORIGINAL_REQUEST.md` refers to `"Previous audit: FINAL_DEVELOP_READINESS_REPORT.md"`. Repository-wide inspection confirms **`FINAL_DEVELOP_READINESS_REPORT.md` does not exist** anywhere in `C:\Users\User\Desktop\agenc-ia`. The actual baseline and post-conflict audit documents inside `apps/getxobelaeskola-web/` are:
1. **`apps/getxobelaeskola-web/FINAL_DEVELOP_READINESS_AUDIT.md`** — Authoritative baseline audit at commit `67cd871e` + uncommitted M1–M3 security/OAuth/cache-policy remediation (`CONDITIONAL PASS`, `105/105` tests across the `6` focused suites).
2. **`apps/getxobelaeskola-web/FINAL_SECURITY_PERFORMANCE_CLOSURE.md`** — Preceding closure report at `67cd871e` (`CONDITIONAL PASS`, `65/65` focused tests, later expanded to `105/105` in `FINAL_DEVELOP_READINESS_AUDIT.md`).
3. **`apps/getxobelaeskola-web/FINAL_OPERATIONAL_READINESS_REPORT.md`** — Post-conflict operational check at `HEAD` `4b07ecc6` capturing the `03:13:39` conflicted `next.config.mjs` state (`FAIL` / `NO-GO`, `2 failed | 4 passed (6)`, `74/74` passing in the remaining `4` suites).

---

## B. Git Timeline

### B.1 Chronological Table (`67cd871e` through `4b07ecc6` + Reflog & Workspace Events)

`git rev-list --count 67cd871e..4b07ecc6` confirms **18 linear commits** (0 merge commits) on `develop` after `67cd871e`.

| # / Event | Timestamp (`+0700`) | Hash / Object | Author / Origin (`git` / Report Metadata) | Subject / Event Description | Touched Files / Key Evidence |
|---|---|---|---|---|---|
| **Baseline** | `2026-12-06 19:42:36` | `67cd871eef129b3e63f4c139e5d22f76bb5f74f6` (`67cd871e`) | `Getxo Bela Eskola Repo <ibaitelexfree@gmail.com>` | `fix(i18n): translate course subtitles, prices, durations and ages across es/en/eu/fr` | `messages/{en,es,eu,fr}.json`, `src/components/courses/CourseCard.tsx` |
| **1** | `2026-12-08 11:24:09` (author) / `11:26:26` (committer) | `dae3bac93535bb3b5438a0e17e3a5d69f835d680` (`dae3bac9`) | `farida88121 <farida88121@gmail.com>` | `fix(hero): close transparent holes in sailboat mast parallax images` | `A` `public/images/home/parallax/velero_{desktop,mobile}_v2.{avif,webp}`; `M` **`src/components/sections/Section1Hero.tsx`** (`?v=2`) |
| **2** | `2026-12-09 13:34:32` | `1d35872279736111f05dd96812688865fbb51a6c` (`1d358722`) | `farida88121 <farida88121@gmail.com>` | `Update project files and assets` | `M` **`apps/getxobelaeskola-web/next.config.mjs`**, `M` root `next.config.mjs`, `M` `src/middleware.ts`, `A` `src/app/auth/confirm/route.ts`, `M` `project_memory/GLOBAL_STATE.md` (cites `Antigravity / @[debugger] + @[devops-engineer]`), `A` `getxo_bela_eskola_urls_es.csv`, `A` `public/images/Replacing_boats_with_paddle_boards_cd97145b.jpg`, `A` `public/images/home/parallax/\340\271\201...jpg`, `A` root `public/images/*` (5 images) |
| **3** | `2026-12-09 17:37:16` | `a678b913bf51d81fffbb236ece04513b90e63f59` (`a678b913`) | `farida88121 <farida88121@gmail.com>` | `chore(assets): update homepage parallax boat images with clean alpha` | `M` `public/images/home/parallax/velero_{desktop,mobile}_v2.{avif,webp}` |
| **4** | `2026-12-09 18:28:49` | `88bd87a6420791cc0c03d0603f9125a8d89f2490` (`88bd87a6`) | `farida88121 <farida88121@gmail.com>` | `chore(assets): retouch boat mast/bow alpha and bump cache version` | `M` `velero_{desktop,mobile}_v2.{avif,webp}`; `M` **`src/components/sections/Section1Hero.tsx`** (`?v=2` -> `?v=5`) |
| **5** | `2026-12-09 19:16:52` | `99b8937f562ce8c0a8a05c85365f6d2a65e5f7f9` (`99b8937f`) | `farida88121 <farida88121@gmail.com>` | `Update image for entrenamientos-infantiles-continuos course` | `A` `public/images/courses/entrenamientos-infantiles-continuos.jpg`; `M` `courses/page.tsx`, `courses/[slug]/page.tsx` |
| **6** | `2026-12-10 14:40:24` | `b652d95c20d2718152699f05af4cc61ffba46219` (`b652d95c`) | `farida88121 <farida88121@gmail.com>` | `chore(courses): update images for vela-ligera-avanzado and udalekuak-campamentos` | `A` `public/images/courses/{udalekuak-campamentos,vela-ligera-avanzado}.jpg`; `M` `courses/page.tsx`, `courses/[slug]/page.tsx` |
| **7** | `2026-12-10 15:41:07` | `6dc8866ac869027ff5b2e47f4c23de1891198391` (`6dc8866a`) | `farida88121 <farida88121@gmail.com>` | `chore: update windsurf course image` | `A` `public/images/experiences/windsurf-iniciacion.jpg`; `M` `courses/page.tsx`, `courses/[slug]/page.tsx` |
| **8** | `2026-12-10 17:21:43` | `720fbad1432f24dfd7d10395f45524d7714d445e` (`720fbad1`) | `farida88121 <farida88121@gmail.com>` | `Update Boat Maintenance and Sailmaking & Repair course images` | `A` `public/images/{costura-reparacion-velas,mantenimiento-embarcaciones}.jpg`; `M` `courses/page.tsx`, `courses/[slug]/page.tsx` |
| **9** | `2026-12-10 18:56:49` | `6c0448805d2aabc72963987834ad798aa2c5d16e` (`6c044880`) | `farida88121 <farida88121@gmail.com>` | `Update facilities hero background image` | `A` `public/images/facilities-hero.jpg`; `M` `src/app/[locale]/club/instalaciones/page.tsx` |
| **10** | `2026-12-10 20:58:36` | `c02ac477396c7ca156e871c2d1eb7b5b8b46ca97` (`c02ac477`) | `farida88121 <farida88121@gmail.com>` | `fix(hero): restore mast/boom-vang alpha mask and smooth edges in parallax boat images` | `M` `velero_{desktop,mobile}_v2.{avif,webp}`; `M` **`src/components/sections/Section1Hero.tsx`** (`?v=5` -> `?v=7`) |
| **11** | `2026-12-10 21:35:43` | `24c5487ecba9ad63a0ec93fee721ccab29e4d6f5` (`24c5487e`) | `farida88121 <farida88121@gmail.com>` | `fix(i18n): restore missing que_es_la_vela card keys in es.json` | `M` `apps/getxobelaeskola-web/messages/es.json` (L1692–1695) |
| **12** | `2026-12-11 16:58:08` | `d975b4d138d62eacd307e0a60bff40c853bdd953` (`d975b4d1`) | `farida88121 <farida88121@gmail.com>` | `style(instalaciones): change header badge text color to black` | `M` `src/app/[locale]/club/instalaciones/page.tsx` |
| **13** | `2026-12-11 18:09:39` | `b0d301ad760dc37d7d433858ea33e0e7b35663d1` (`b0d301ad`) | `farida88121 <farida88121@gmail.com>` | `chore: update vela-ligera-avanzado course image` | `M` `public/images/courses/vela-ligera-avanzado.jpg` |
| **14** | `2026-12-12 16:38:11` | `6401d65146700522200bd2bb84151944e44f5a5a` (`6401d651`) | `farida88121 <farida88121@gmail.com>` | `chore(rental): update J-80 without skipper image` | `M` `public/images/alquiler-j80-sin-patron.jpg`, `src/lib/imageManifest.json` |
| **15** | `2026-12-14 16:47:35` | `3d4fbc4b43b46cbd1dd65029f22bf749a73fb05d` (`3d4fbc4b`) | `farida88121 <farida88121@gmail.com>` | `Update 420 rental card image to versioned 420-v2` | `A` `420-v2.jpg`, `M` `420.jpg`, `A/M` `_r/420*.webp`, `M` `RentalCard.tsx` |
| **16** | `2026-12-14 19:01:40` | `d9916970de62bd8882c2b8983e51f9166f5f1101` (`d9916970`) | `farida88121 <farida88121@gmail.com>` | `chore(images): replace tarpoon-patron image for Tarpoon with skipper` | `M` `public/images/tarpoon-patron.jpg`, `src/lib/imageManifest.json` |
| **Pre-rebase Audits** | `2026-12-15 21:41:34` & `2026-12-16 01:36:51` | Untracked reports | Coordinator + M1–M4 workflow (per audit docs) | `FINAL_SECURITY_PERFORMANCE_CLOSURE.md` (`65/65`) & `FINAL_DEVELOP_READINESS_AUDIT.md` (`105/105`, `CONDITIONAL PASS`) | Audited uncommitted M1–M3 security/OAuth/cache work + `2026-12-15` perf/i18n edits sitting atop `67cd871e` |
| **17** (`FETCH_HEAD`) | `2026-12-15 16:46:53` | `d6f2028dec30b0b9fa805f59bed00c4d661c95f4` (`d6f2028d`) | `farida88121 <farida88121@gmail.com>` | `Update Windsurf Board Mooring image in RentalCard` | `A` `windsurf-board-mooring-v2.jpg`, `M` `windsurf-board-mooring.jpg`, `M` `RentalCard.tsx` |
| **Local `ORIG_HEAD`** | `2026-12-16 03:05:33` | `eb9caae261cc92366587da7a7ec4eebf4f99c8ee` (`eb9caae2`) | `Getxo Bela Eskola Repo <ibaitelexfree@gmail.com>` | `fix(guarda-material): widen pricing card, remove eyebrow, fix hero title clipping` (parent `67cd871e`) | `GuardaMaterial.module.css`, `GuardaMaterial/components/HeroSection.tsx` (leaving 45 dirty tracked files uncommitted) |
| **Autostash + Rebase** | `2026-12-16 03:06:01`–`03:06:02` | `fdd0cc69` (`stash@{0}`) -> `4b07ecc66860229f66796f65f6070fdf75042ae2` (`4b07ecc6`, **#18 / `HEAD`**) | `Getxo Bela Eskola Repo <ibaitelexfree@gmail.com>` | `git pull --rebase --autostash origin develop`: stashed 45 dirty files (`fdd0cc69`), checked out `d6f2028d`, rebased `eb9caae2` onto `d6f2028d` (`4b07ecc6`) | `.git/ORIG_HEAD` (`eb9caae2`), `.git/FETCH_HEAD` (`d6f2028d`), `refs/stash` (`fdd0cc69`) |
| **Conflict Event** | `2026-12-16 03:06:03` | `.git/AUTO_MERGE` (`50cded8a`) | Git autostash apply | Re-applying `stash@{0}` onto `4b07ecc6` cleanly staged `43` files (`M `), **conflicted (`UU`)** on `next.config.mjs` (`66ac73e8`) & `Section1Hero.tsx` (`7a09c4ea`), and retained `stash@{0}` | `UU next.config.mjs`, `UU Section1Hero.tsx`, `43` `M ` files |
| **Operational Check** | `2026-12-16 03:13:39` | Untracked report | Operational Readiness Verification | `FINAL_OPERATIONAL_READINESS_REPORT.md` (`FAIL` / `NO-GO`, `2 failed \| 4 passed (6)`, `74/74`) | Documented `next.config.mjs` `194`-line `UU` markers (`24, 94, 125`) & `xbledhifomblirxurtyv` (`61–62`) |
| **Post-Rebase Edits** | `2026-12-16 03:24:27` | Uncommitted disk edits | Unattributed workspace edit | Added `bautismo-windsurf` (`45 €`) & updated `windsurf-iniciacion-perfeccionamiento` (`150 €`) | `courses/page.tsx` (`M ` -> `MM`), `courses/[slug]/page.tsx` (` M`) |
| **Disk Overwrite** | `2026-12-16 03:26:04` | `ef219ceb` (Stage 3 on disk) | Unattributed disk overwrite | Overwrote `next.config.mjs` on disk with Stage 3 (`ef219ceb`) **without `git add`** | `next.config.mjs` (`122` lines, `0` markers on disk, still `UU` in index) |
| **Live Drift** | `2026-12-16 03:43:27`–`03:48:04` | Uncommitted disk edits | Concurrent external workspace edits | Expanded `guarda_material` i18n, updated `instrumentation.ts`, `servicios/material/page.tsx`, `GuardaMaterial/*` (`7` files) + `GuardaMaterial.test.tsx` | `messages/{en,es,eu,fr}.json`, `instrumentation.ts`, `servicios/material/page.tsx`, `GuardaMaterial/*` |
| **Hero Disk Overwrite** | `2026-12-16 03:51:45` | `9b14878c` (Stage 3 on disk) | Concurrent external workspace process | Overwrote `Section1Hero.tsx` on disk from `7a09c4ea` (`857` L, markers `397, 442, 483`) to Stage 3 `9b14878c` (`810` L, `26,805` B, `?v=1`) **without `git add`** | `Section1Hero.tsx` (`0` markers on disk, still `UU` in index; dropped `c02ac477` `_v2.*?v=7`) |

> **Deploy / Docker Commits Note:** Zero commits in `67cd871e..4b07ecc6` modified `.github/workflows/deploy-develop.yml`, `docker-compose.develop.yml`, `Dockerfile.develop`, `Dockerfile`, `docker-compose.yml`, or `.github/workflows/deploy-getxobelaeskola.yml`.

### B.2 Explicit Answers to Workstream A Items 1–7

1. **Which commits were introduced after the previous audit (`67cd871e`)?**
   - **18 commits** (`67cd871e..4b07ecc6`): **17 upstream commits** by `farida88121` (`dae3bac9` through `d6f2028d`) plus **1 rebased local commit** `4b07ecc6` by `Getxo Bela Eskola Repo` (rebased from pre-pull local commit `eb9caae2`).
2. **Which commits modified `next.config.mjs`?**
   - Only commit **`1d358722`** (`2026-12-09 13:34:32 +0700`) modified `apps/getxobelaeskola-web/next.config.mjs` (and also modified repo-root `next.config.mjs`).
3. **Which commits modified `Section1Hero.tsx`?**
   - **`dae3bac9`** (`2026-12-08`), **`88bd87a6`** (`2026-12-09`), and **`c02ac477`** (`2026-12-10`).
4. **Whether a merge, rebase, cherry-pick, or interrupted operation occurred?**
   - **Yes:** `git pull --rebase --autostash origin develop` ran at `2026-12-16 03:06:01–03:06:03 +0700`. The rebase phase itself finished (`REBASE_HEAD` and `.git/rebase-merge` are absent, and `4b07ecc6` became `HEAD`), after which the **autostash apply** phase of `stash@{0}` (`fdd0cc69`) collided with upstream changes in `4b07ecc6` and stopped with `UU` unmerged conflicts, leaving `.git/AUTO_MERGE`, `.git/ORIG_HEAD`, `43` staged `M ` files, and `stash@{0}` intact.
5. **Whether the current conflicts originated from a specific commit?**
   - Not from a malformed commit; they originated from the **3-way merge collision** when `autostash` re-applied uncommitted local work (`stash@{0}`, based on `67cd871e`/`eb9caae2`) onto `4b07ecc6` (which contained `1d358722`'s `next.config.mjs` edits and `dae3bac9`/`88bd87a6`/`c02ac477`'s `Section1Hero.tsx` edits).
6. **Whether the changes came from Teamwork agents, another developer, an external branch, or another operation (evidence-only)?**
   - Upstream commits `dae3bac9`–`d6f2028d` on `origin/develop` carry author/committer `farida88121 <farida88121@gmail.com>` (with `project_memory/GLOBAL_STATE.md` inside `1d358722` attributing `.com` domain diagnosis to `Antigravity / @[debugger] + @[devops-engineer]`).
   - Local commits `67cd871e`, `eb9caae2`, `4b07ecc6`, and `stash@{0}` (`fdd0cc69`) carry author/committer `Getxo Bela Eskola Repo <ibaitelexfree@gmail.com>`.
   - `FINAL_SECURITY_PERFORMANCE_CLOSURE.md` and `FINAL_DEVELOP_READINESS_AUDIT.md` document that the M1–M3 security/OAuth/cache-policy changes in `stash@{0}` and the untracked M1–M3 files were authored during a Coordinator + Milestones 1–4 workflow on top of `67cd871e`.
   - No git/report metadata identifies who performed the post-rebase working-tree edits at `03:24:27`, `03:26:04`, or `03:43:27–03:48:04`.
7. **Whether any previous security fixes were overwritten or partially reverted?**
   - **Yes, in two phases:**
     1. At `03:06:03`, `autostash` apply generated `AUTO_MERGE` blob `66ac73e8` (`194` lines) for `next.config.mjs`, embedding `1d358722`'s legacy `xbledhifomblirxurtyv` fallback (lines `61–62`) and unguarded `immutable` headers inside `<<<<<<< Updated upstream`, breaking `next.config.mjs` parsing at line `24` (`03:13:39` `FAIL`).
     2. At `03:26:04`, overwriting `next.config.mjs` on disk with Stage 3 (`ef219ceb`) restored M1–M3 protections on disk, **but** left `UU` + Stage 2 (`1e44b78a` containing `xbledhifomblirxurtyv`) in the Git index and silently dropped `1d358722`'s `getxobelaeskola.com` / `www.getxobelaeskola.com` `images.remotePatterns` and `CSP frame-ancestors` additions.
     3. By contrast, `src/middleware.ts` and `messages/es.json` merged cleanly (preserving both `1d358722`/`24c5487e` upstream additions and M1–M3/i18n local edits).

---

## C. Conflict Analysis

### C.1 File 1: `apps/getxobelaeskola-web/next.config.mjs`

#### Dual State: Historical `AUTO_MERGE` (`66ac73e8`) vs. Live Split State (Post-`03:26:04`)
1. **Historical Conflicted Working-Tree State (`03:06:03`–`03:13:39`, preserved in `.git/AUTO_MERGE`):**
   - `.git/AUTO_MERGE` (`50cded8a` -> blob `66ac73e84492c138dfcd90042471012a01623708`, **`194` lines**):
     - Lines `1–23`: Cleanly merged imports (`createRequire`, `createNextIntlPlugin`) and `ASSET_CACHE_POLICIES` from Stage 3.
     - **Conflict Markers:** Line **`24`** (`<<<<<<< Updated upstream`), Line **`94`** (`=======`), Line **`125`** (`>>>>>>> Stashed changes`).
     - Lines `25–93` (`<<<<<<< Updated upstream` from Stage 2 `1e44b78a`): static `const nextConfig` containing `productionBrowserSourceMaps: true` (line `27`), `1d358722`'s `getxobelaeskola.com` / `www.getxobelaeskola.com` `images.remotePatterns` (lines `39–40`), unconditional `transpilePackages` (lines `52–59`), hardcoded legacy production Supabase fallbacks (`https://xbledhifomblirxurtyv.supabase.co` and `<REDACTED_PROD_ANON_JWT>`) at **lines `61–62`**, unguarded `async headers()` with `Cache-Control: public, max-age=31536000, immutable` on `/images/_r/:path*` (lines `67–70`), and `1d358722`'s expanded `Content-Security-Policy` `frame-ancestors` (`'self' https://getxobelaeskola.com https://www.getxobelaeskola.com https://*.getxobelaeskola.com https://getxobelaeskola.cloud https://www.getxobelaeskola.cloud https://*.getxobelaeskola.cloud`, line `75`).
     - **`isCapacitor` Scope Bug in `66ac73e8`:** Stage 3 deleted `const isCapacitor = process.env.IS_CAPACITOR === 'true';` (Stage 2 line `12`) above line `24`, leaving `isCapacitor` referenced at lines **`50`**, **`65`**, and **`83`** inside `Updated upstream` without a declaration (`ReferenceError` if kept).
     - Lines `95–124` (`>>>>>>> Stashed changes`): `export function buildAssetHeaders(isCapacitor = false)`.
     - Lines `127–194`: Cleanly merged `createNextConfig`, `export default function nextConfigFactory(phase)` (which returned the conflicted block above `createNextConfig`).
   - Caused live Vitest at `03:13:39` to fail `2/6` suites (`RollupError: Parse failure: Merge conflict marker encountered. At file: /next.config.mjs:24:0`).

2. **Live Split Disk-vs-Index State (Since `2026-12-16 03:26:04 +0700`):**
   - **On Disk (`git hash-object`):** **`ef219ceb57712ed659187b08588c427b963fd421`** (`4,690` bytes, **`122` lines**, **`0` conflict markers**) — byte-for-byte identical to **Index Stage 3** / `stash@{0}`.
   - **In Git Index (`git ls-files -u --stage`):** Still **`UU` unmerged** with all three stages intact and `.git/AUTO_MERGE` active:
     - **Stage 1** (base `67cd871e` / `eb9caae2`): `65e4b7f805656527e801d578609d9c50c5bfad23` (`82` lines)
     - **Stage 2** (`Updated upstream` / `4b07ecc6` via `1d358722`): `1e44b78a7b9f9172835f847f1ffca7e57857819a` (`84` lines)
     - **Stage 3** (`Stashed changes` / `stash@{0}`): `ef219ceb57712ed659187b08588c427b963fd421` (`122` lines)

#### Three-Way Logical Comparison (`65e4b7f8` vs `1e44b78a` vs `ef219ceb`)

| Symbol / Config Area | Stage 1 (`65e4b7f8`, `67cd871e`) | Stage 2 (`1e44b78a`, `1d358722`) | Stage 3 (`ef219ceb`, `stash@{0}` / Disk) |
|---|---|---|---|
| **Config Architecture** | Static `const nextConfig` + `withNextIntl(nextConfig)` | Same static object | Exported `createNextConfig(env, options)` + `nextConfigFactory(phase)` |
| **`resolveNextPublicSupabaseEnv`** | Absent; hardcoded `xbledhifomblirxurtyv` + `<REDACTED_PROD_ANON_JWT>` fallback | Absent; hardcoded `xbledhifomblirxurtyv` + `<REDACTED_PROD_ANON_JWT>` fallback (lines `50–51`) | Calls `resolveNextPublicSupabaseEnv(env, { isBuildPhase })` — **zero** prod fallback |
| **`assertValidDevelopAppUrl` / `NEXT_PUBLIC_APP_URL` / `NEXT_PUBLIC_APP_ENV`** | Absent | Absent | When `isDevelopTarget(env) && isBuildPhase`, runs `assertValidDevelopAppUrl(env, { requireHttps: true })` and sets `NEXT_PUBLIC_APP_ENV: 'develop'` & `NEXT_PUBLIC_APP_URL: validApp.origin` |
| **`buildAssetHeaders`** | Absent; unguarded `immutable` on `/images/_r/:path*` only | Same as Stage 1 | `ASSET_CACHE_POLICIES` + `buildAssetHeaders(isCapacitor)`: bounded `604800`+SWR on `/images/:path*`, `/images/_r/:path*`, `/videos/:path*`; `max-age=0, must-revalidate` on `/sw.js` |
| **`images.remotePatterns`** | `unsplash`, `pexels`, `**.supabase.co`, `getxobelaeskola.cloud`, `lh3.googleusercontent.com`, `modern.getxobelaeskola.cloud` | **Added `getxobelaeskola.com` & `www.getxobelaeskola.com`** (lines `28–29`) | Stage 1 list only (**dropped `.com` hosts from `1d358722`**) |
| **`CSP frame-ancestors`** | `'self' https://getxobelaeskola.cloud https://www.getxobelaeskola.cloud https://*.getxobelaeskola.cloud` | **Added `https://getxobelaeskola.com https://www.getxobelaeskola.com https://*.getxobelaeskola.com`** (line `64`) | Stage 1 CSP only (**dropped `.com` domains from `1d358722`**) |
| **Other Options (`outside conflict`)** | `productionBrowserSourceMaps: true`, unconditional 6 Capacitor `transpilePackages`, no `instrumentationHook` | Same as Stage 1 | `productionBrowserSourceMaps: false`, `experimental.instrumentationHook: true`, conditional `transpilePackages: isCapacitor ? [...] : []` |

#### Repo-Root `C:\Users\User\Desktop\agenc-ia\next.config.mjs`
Commit `1d358722` also updated repo-root `next.config.mjs` (`64` lines, `2,715` bytes, not conflicted) with the same `.com` `remotePatterns` / `CSP` additions while retaining hardcoded `xbledhifomblirxurtyv` at lines `37–38`. Because `Dockerfile`, `Dockerfile.develop`, `scripts/ci-build.js`, and `apps/getxobelaeskola-web/package.json` invoke `next build` inside workspace `apps/getxobelaeskola-web`, root `next.config.mjs` does **not** affect `apps/getxobelaeskola-web` builds or runtime, though it remains a legacy root artifact.

---

### C.2 File 2: `apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx`

#### Conflict State, `03:51:45` Live Split-State Addendum, & Index Stages
- **Original Conflict State (`03:06:03`–`03:48:04`, preserved in `.git/AUTO_MERGE`):** `28,580` bytes / **`857` lines**, `SHA-1` **`7a09c4ea2a25e6069ce4f5f3c560f4927479fa93`** (tree `50cded8a`), with active conflict markers at Line **`397`** (`<<<<<<< Updated upstream`), Line **`442`** (`=======`), and Line **`483`** (`>>>>>>> Stashed changes`), and surrounding lines (`1–396`, `484–857`) from Stage 3 (`9b14878c`).
- **Live Split Disk-vs-Index Addendum (`2026-12-16 03:51:45 +0700`):** During Gate 2 verification, an external concurrent workspace process overwrote `Section1Hero.tsx` on disk from `7a09c4ea` (`857` lines) to exact **Index Stage 3 (`9b14878c`, `810` lines, `26,805` bytes, `velero_*.avif?v=1`) without running `git add`**. Consequently, `Section1Hero.tsx` now exhibits the exact same split disk-vs-index `UU` state as `next.config.mjs`: Stage 3 on disk (`0` conflict markers), Stages `1/2/3` still `UU` in `git ls-files -u`, `.git/AUTO_MERGE` (`50cded8a`) still preserving `7a09c4ea`, and Stage 2 `c02ac477`'s `velero_*_v2.{avif,webp}?v=7` alpha-mask fixes silently dropped from disk.
- **Git Index (`git ls-files -u --stage`):** `UU` unmerged:
  - **Stage 1** (`67cd871e` / `eb9caae2`): `f92a85c61d1ef34eefa54a81f1b8c086d81aceb8` (`875` lines)
  - **Stage 2** (`Updated upstream` / `4b07ecc6` via `dae3bac9` -> `88bd87a6` -> `c02ac477`): `3e2ae96f257669e7e6824cb4b82eff233571eec8` (`875` lines)
  - **Stage 3** (`Stashed changes` / `stash@{0}`): `9b14878c212ca7dfd13e4bbc26046467cb228d9e` (`810` lines)

#### Logical Changes on Each Side & Baseline Relationship
1. **Stage 1 -> Stage 2 (`Updated upstream`, lines `398–441`):**
   - Commits `dae3bac9` (`?v=2`), `88bd87a6` (`?v=5`), and `c02ac477` (`?v=7`) updated the sailboat `<picture>` assets across 5 `srcSet`/`src` URLs from `velero_{mobile,desktop}.{avif,webp}?v=1` to **`velero_mobile_v2.avif?v=7`**, **`velero_desktop_v2.avif?v=7`**, **`velero_mobile_v2.webp?v=7`**, and **`velero_desktop_v2.webp?v=7`** to close transparent holes in the mast/boom-vang alpha mask and smooth edges. All four `_v2` assets exist on disk in `public/images/home/parallax/`.
   - **Legacy Code Retained in Stage 2:** Kept the `67cd871e` JS-computed `aspect` positioning (`aspect.width > 0`, inline `left`/`top`/`width`/`height`), `ref={boatRef}`, `onLoad={() => setBarcoLoaded(true)}`, and width-descriptor `srcSet` (`768w, 1920w` + `sizes`).
2. **Stage 1 -> Stage 3 (`Stashed changes`, lines `1–396`, `443–482`, `484–857`):**
   - **Pre-existing Uncommitted Performance / Rendering / Accessibility Refactor (NOT in `67cd871e`, present in working tree before rebase):**
     - Replaced `AnimatePresence` / `mounted` / `containerVariants` / `itemVariants` gating with immediate SSR-friendly visible rendering (`opacity: 1` on hero text and `.hero-blobs-grid`, lines `499–512`, `613–622`, `694–705`) and removed unused loading state (`tierraLoaded`, `nubesLoaded`, `barcoLoaded`, `videoLoaded`, `allHeroAssetsLoaded`) and `aspect` resize timers (`setTimeout(..., 100/500)`, `boatRef`, `tierraRef`, `nubesRef`, `boatContainerRef`).
     - Replaced JS layout sizing with pure CSS `.hero-boat-layer` + `--boat-shift` media queries (`lines 515–568`) so the hero boat renders immediately without first-paint hiding (`aspect.width > 0`).
     - Added `usePrefersReducedMotion()` (`src/hooks/useMediaQuery.ts`) to disable bobbing/entrance animations (`lines 386`, `615`) and gated cloud `<video>` (`cloudVideoRef`, `preload="metadata"`) via `IntersectionObserver` (`threshold: 0.05`) + `!document.hidden` + `!prefersReducedMotion` (`lines 72–110`, `304–328`).
     - Converted the boat `<picture>` (`lines 443–482`) to explicit `<source media="(max-width: 768px)">` and `<source media="(min-width: 769px)">` with `maxWidth: 'none'` to match `<head>` preloads 1:1, but referenced stale `?v=1` filenames because `stash@{0}` branched off `67cd871e` before `dae3bac9`.

#### Why Neither Side Can Simply Replace the Other (`TS2304` & Preload Coordination)
- **Keeping `Updated upstream` (`398–441`) against Stage 3 (`1–396`, `484–857`) immediately breaks TypeScript/Next.js compilation:**
  - `TS2304: Cannot find name 'aspect'` at lines **`398`** (`aspect.width > 0`), **`403`** (`aspect.left`), **`404`** (`aspect.top`), **`405`** (`aspect.width`), **`406`** (`aspect.height`).
  - `TS2304: Cannot find name 'boatRef'` at line **`425`** (`ref={boatRef}`).
  - `TS2304: Cannot find name 'setBarcoLoaded'` at line **`430`** (`onLoad={() => setBarcoLoaded(true)}`).
  - Inline `position: 'absolute'` / `left` / `top` / `width` / `height` overrides `.hero-boat-layer` CSS (`--boat-shift`, `aspect-ratio: 1920 / 1072`, `translate: 0 5%` at lines `515–568`).
- **Keeping `Stashed changes` (`443–482`) verbatim** discards `c02ac477`'s mast/boom-vang alpha-mask visual fixes (`velero_*_v2.{avif,webp}?v=7`).
- **Coordinated Preload Dependency (`src/app/[locale]/layout.tsx` lines `51–52`):** `layout.tsx` (currently staged `M ` from `stash@{0}`) preloads `/images/home/parallax/velero_mobile.avif?v=1` (line `51`) and `/images/home/parallax/velero_desktop.avif?v=1` (line `52`). Upgrading `Section1Hero.tsx` to `velero_*_v2.{avif,webp}?v=7` **must** also update `layout.tsx` lines `51–52` to `velero_mobile_v2.avif?v=7` and `velero_desktop_v2.avif?v=7` to avoid double-downloading the LCP boat image.

---

## D. Working Tree Integrity

### D.1 `git status --porcelain=v1 -uall` Timeline & Live Drift

Because another process/editor continued modifying files during the read-only investigation window, three exact snapshots were recorded:

| Snapshot Timestamp (`+0700`) | `M ` (Staged) | `MM` (Partially Staged) | ` M` (Unstaged Tracked) | `UU` (Unmerged) | `??` (Untracked) | Total Entries | Delta Summary |
|---|---:|---:|---:|---:|---:|---:|---|
| **`03:38:50`** (Initial Baseline) | `42` | `1` | `1` | `2` | `51` | `97` | Post-`03:24:27` `courses/*` & `03:26:04` `next.config.mjs` overwrite |
| **`03:45:45`** (Mid-Investigation) | `41` | `2` | `6` | `2` | `51` | `102` | `03:43:27`–`03:44:22` edits to `instrumentation.ts`, `servicios/material/page.tsx`, `messages/{en,es,eu,fr}.json` (`es.json` `M ` -> `MM`) |
| **`03:48:04`** (Live Pre-Report Check) | `41` | `2` | `13` | `2` | `52` | `110` | Concurrent edits to `7` `GuardaMaterial/*` files (` M`) + new `GuardaMaterial.test.tsx` (`??`) |
| **`03:51:45`** (Gate 2 Live Addendum) | `41` | `2` | `13` | `2` | `53` | `111` | External process overwrote `Section1Hero.tsx` on disk with Stage 3 (`9b14878c`, `810` L, `26,805` B) without `git add`; `FORENSIC_GIT_CONFLICT_INVESTIGATION.md` added (`??`) |

*(Note: Writing this authorized deliverable adds 1 more untracked entry `?? apps/getxobelaeskola-web/FORENSIC_GIT_CONFLICT_INVESTIGATION.md`, bringing `??` to `53`.)*

### D.2 Complete Categorized Inventory of Modified, Partially Staged, Unmerged, and Untracked Files

1. **Staged Tracked (`M ` — `41` files at `03:48:04`; `42` at `03:38:50` before `messages/es.json` shifted to `MM`), all written and staged by `autostash` apply at `03:06:03`:**
   - **Deploy / CI / Root Config (`2`):** `.github/workflows/deploy-develop.yml`, `docker-compose.develop.yml`
   - **App Security / Supabase / Auth / Middleware (`15`):** `apps/getxobelaeskola-web/public/sw.js`, `src/app/api/auth/callback/route.ts`, `src/app/api/auth/callback/route.test.ts`, `src/app/api/auth/logout/route.ts`, `src/app/api/certificates/verify/[hash]/route.ts`, `src/app/api/notion/sync/route.ts`, `src/components/auth/GoogleAuthButton.tsx`, `src/components/auth/LoginForm.tsx`, `src/components/auth/RegisterForm.tsx`, `src/app/[locale]/auth/forgot-password/ForgotPasswordClient.tsx`, `src/lib/security/origin-resolver.ts`, `src/lib/supabase/admin.ts`, `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/middleware.ts` *(15 files including `sw.js`, `origin-resolver.ts`, `supabase/*`, `middleware.ts`, auth routes/components)*
   - **Layouts / Pages / Perf / Components (`24`):** `src/app/[locale]/academy/layout.tsx`, `admin/layout.tsx`, `auth/register-success/page.tsx`, `layout.tsx`, `page.tsx`, `servicios/tienda/layout.tsx`, `student/layout.tsx`, `tienda/layout.tsx`, `unsubscribe/page.tsx`, `src/components/blobs/BlobCard.tsx`, `src/components/home-prototypes/{ParchmentWrapper,Section2Curved,Section3Curved,Section4To5BeigeExtension}.tsx`, `src/components/layout/{Footer,Navbar}.tsx`, `src/components/sections/Blog/{BlogCard,BlogSection}.tsx`, `src/components/sections/Reviews/Reviews.module.css`, `src/components/sections/Section4Why.tsx`, `src/components/shared/{CollaboratorsGrid,Newsletter}.tsx`, `src/data/collaborators.json`, `src/lib/imageManifest.json`.

2. **Partially Staged (`MM` — `2` files):**
   - `apps/getxobelaeskola-web/src/app/[locale]/courses/page.tsx` — **Index (`98a1ccd1`):** clean 3-way merge of `stash@{0}`'s `<Suspense>` wrapper atop `4b07ecc6` (`a94aa7b3`); **Working Tree (`0e8c643e`, `03:24:27`):** added `c-bautismo-windsurf` (`45 €`) and updated `windsurf-iniciacion-perfeccionamiento` (`150 €`).
   - `apps/getxobelaeskola-web/messages/es.json` — **Index:** clean 3-way merge of `stash@{0}`'s `team_*` keys atop `24c5487e`'s `que_es_la_vela` keys; **Working Tree (`03:44:22`):** expanded `guarda_material` copy.

3. **Unstaged Tracked (` M` — `13` files as of `03:48:04`; `1` at `03:38:50`):**
   - `apps/getxobelaeskola-web/src/app/[locale]/courses/[slug]/page.tsx` (`03:24:27`, not in `stash@{0}`): added `'bautismo-windsurf'` (`45 €`) and updated `'windsurf-iniciacion-perfeccionamiento'` price `45` -> `150`.
   - `apps/getxobelaeskola-web/src/instrumentation.ts` (`03:43:27`): dynamic `import('dns')`.
   - `apps/getxobelaeskola-web/src/app/[locale]/servicios/material/page.tsx` (`03:44:22`): OG image update.
   - `apps/getxobelaeskola-web/messages/{en,eu,fr}.json` (`03:44:22`): expanded `guarda_material` copy.
   - `apps/getxobelaeskola-web/src/components/sections/GuardaMaterial/{GuardaMaterial.module.css,index.tsx}` and `components/{ClosingCTA,HeroSection,MaterialCarousel,PricingCard,ValueProps}.tsx` (concurrent edits observed at `03:48:04`).

4. **Unmerged (`UU` — `2` files, `git ls-files -u --stage`):**

| File | Stage 1 (Base `67cd871e`) | Stage 2 (`4b07ecc6` Upstream) | Stage 3 (`stash@{0}`) | On-Disk State |
|---|---|---|---|---|
| `apps/getxobelaeskola-web/next.config.mjs` | `100644 65e4b7f805656527e801d578609d9c50c5bfad23` | `100644 1e44b78a7b9f9172835f847f1ffca7e57857819a` | `100644 ef219ceb57712ed659187b08588c427b963fd421` | Matches Stage 3 (`ef219ceb`, `0` markers, `03:26:04`); `git add` never run |
| `apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx` | `100644 f92a85c61d1ef34eefa54a81f1b8c086d81aceb8` | `100644 3e2ae96f257669e7e6824cb4b82eff233571eec8` | `100644 9b14878c212ca7dfd13e4bbc26046467cb228d9e` | Matched `.git/AUTO_MERGE` (`7a09c4ea`, markers at `397, 442, 483`) through `03:48:04`; overwritten at `03:51:45` with Stage 3 (`9b14878c`, `0` markers) without `git add` |

5. **Untracked (`??` — `52` pre-report files; `51` at `03:38:50`):**
   - **M1–M3 Security / OAuth / Cache-Policy Files (`9`):** `Dockerfile.develop`, `apps/getxobelaeskola-web/FINAL_DEVELOP_READINESS_AUDIT.md`, `FINAL_SECURITY_PERFORMANCE_CLOSURE.md`, `src/lib/supabase/env-validation.{mjs,d.ts,test.ts}`, `src/lib/auth/oauth-redirect.{ts,test.ts}`, `src/lib/asset-cache-policy.test.ts`.
   - **Pre-Existing `2026-12-15` Perf / i18n / Newsletter Files (`30`):** `src/app/api/newsletter/status/route.{ts,test.ts}`, `src/components/providers/FullIntlLayout.tsx`, `src/components/sections/Blog/BlogThumbnail.tsx`, `src/lib/auth/session-hint.ts`, `src/lib/homepage-perf-regressions.test.ts`, `src/lib/i18n/namespaces.ts`, and `23` route-scoped `src/app/[locale]/*/layout.tsx` files (`auth`, `club`, `contact`, `contacto`, `cookies`, `courses`, `experiences`, `glosario`, `home-1..4`, `home-10..13`, `instructor`, `rental`, `servicios`, `staff`, `tools`, `verify`, `wind-lab`).
   - **Post-Conflict Report (`1`):** `apps/getxobelaeskola-web/FINAL_OPERATIONAL_READINESS_REPORT.md` (`2026-12-16 03:13:39`).
   - **Pre-Existing `2026-11-27`/`28` Compose & Phase 10 Docs (`11`):** `apps/getxobelaeskola-web/docker-compose.yml` (`1,520` B), `apps/getxobelaeskola-web/docker-compose.staging.yml` (`857` B), and `9` repo-root `PHASE_10_*.md` reports.
   - **Concurrent `GuardaMaterial` Test (`1`, observed at `03:48:04`):** `apps/getxobelaeskola-web/src/components/sections/GuardaMaterial/GuardaMaterial.test.tsx`.

### D.3 `.git/` State, Stashes, Pre-Existing & Unrelated Changes, and Non-Conflict Hazards

- **`.git/` State Files:** `HEAD` -> `refs/heads/develop` (`4b07ecc6`); `ORIG_HEAD` -> `eb9caae2`; `FETCH_HEAD` -> `d6f2028d`; `AUTO_MERGE` -> `50cded8a` (`next.config.mjs` `66ac73e8`, `Section1Hero.tsx` `7a09c4ea`); `COMMIT_EDITMSG` -> `fix(guarda-material)...`. `MERGE_HEAD`, `CHERRY_PICK_HEAD`, `REBASE_HEAD`, `rebase-merge`, and `rebase-apply` are all absent.
- **Stash Stack:**
  - `stash@{0}` (`fdd0cc69`, `2026-12-16 03:06:03`): `On develop: autostash` (`45` modified tracked files atop `eb9caae2`).
  - `stash@{1}` (`2def803e`, `2026-09-16`): `WIP on develop: 1ed98b7b style(about)...` (`9` files).
  - `stash@{2}` (`7f97fb5a`, `2026-07-08`): `WIP on develop: c1a0af0 feat(ui)...` (`Section3Adapts.tsx`).
- **Pre-existing vs `4b07ecc6` vs Unrelated Work:** All `43` staged `M ` files, `30` perf/i18n/newsletter untracked files, `9` M1–M3 untracked files, and `11` `2026-11-27/28` compose/Phase-10 untracked files predate `4b07ecc6`. Unrelated/root artifacts include `1d358722`'s root `next.config.mjs`, `5` root `public/images/*` files, `project_memory/GLOBAL_STATE.md`, `getxo_bela_eskola_urls_es.csv`, and an unexpected Thai-named image in `public/images/home/parallax/`, plus post-rebase concurrent edits (`courses/*`, `instrumentation.ts`, `servicios/material/page.tsx`, `messages/*.json`, `GuardaMaterial/*`).
- **Are the reported conflicts the only Git integrity problems?** **No.** Six additional Git integrity hazards exist alongside the two `UU` files:
  1. **Split disk-vs-index state on `next.config.mjs`** (`03:26:04` Stage 3 overwrite without `git add`, hiding `UU` + Stage 2 `xbledhifomblirxurtyv` in the index while dropping `1d358722`'s `.com` `remotePatterns`/`CSP`).
  2. **Unfinished `autostash` state** (`.git/AUTO_MERGE`, `.git/ORIG_HEAD`, and retained `stash@{0}` `fdd0cc69`; commits remain blocked by `UU`).
  3. **Large mixed staged index (`41` `M `) combined with `MM` partial staging** (`courses/page.tsx`, `messages/es.json`).
  4. **Active concurrent working-tree mutations** (`03:24:27` and `03:43:27–03:48:04`) happening on an unmerged tree.
  5. **Broken `fsmonitor` daemon IPC** (`core.fsmonitor = true` causing `error: fsmonitor_ipc__send_query: unspecified error on '.git/fsmonitor--daemon.ipc'` on every Git command).
  6. **Two stale WIP stashes** (`stash@{1}` from `2026-09-16` and `stash@{2}` from `2026-07-08`).

---

## E. Security Regression Matrix

**Why Live `105/105` Vitest Is a False-Green Operational Indicator:** After `03:26:04`, running the 6 focused Vitest suites (`npx vitest run ...`) passes `6 passed (6)` files / `105/105` tests **only** because `next.config.mjs` on disk was replaced with Stage 3 (`ef219ceb`). Git/operational integrity remains **compromised**: (1) both `next.config.mjs` and (since `03:51:45`) `Section1Hero.tsx` remain `UU` in the Git index with `.git/AUTO_MERGE` active and Stage 2 `1e44b78a` (`xbledhifomblirxurtyv`) retained in the index; (2) Stage 2 upstream additions (`1d358722`'s `getxobelaeskola.com` `remotePatterns`/`CSP frame-ancestors` and `c02ac477`'s `velero_*_v2.*?v=7` assets) were silently dropped from disk; and (3) clean `next build` / `tsc` remain unverified/blocked by `(RX)` `.next` ACLs and unmerged `UU` index state.

**Classification Legend:** **(a)** Intact in individual source files | **(b)** Compromised by unresolved `UU` index / incomplete working-tree resolution | **(c)** Currently untestable end-to-end | **(d)** Regressed on disk.

| Security protection | Previous baseline | Current state | Risk | Evidence |
|---|---|---|---|---|
| **1. DEVELOP Supabase fail-closed validation** | `PASS` (`FINAL_DEVELOP_READINESS_AUDIT.md` at `67cd871e` + M1–M3, `25/25` in `env-validation.test.ts`) | **(a)** Intact in source & disk `next.config.mjs` (`ef219ceb`); **(b)** Compromised in `UU` Git index; **(c)** Full build/runtime untestable E2E | **HIGH** (index `UU` blocks commit/CI; `next build` blocked) | `env-validation.mjs`, `client.ts`, `server.ts`, `admin.ts`, `middleware.ts` (`M `), `Dockerfile.develop`, `docker-compose.develop.yml`, `deploy-develop.yml`, and disk `next.config.mjs` pass `env-validation.test.ts` (`25/25`). However, `next.config.mjs` is `UU` in `git ls-files -u` (Stage 2 `1e44b78a` lacks validation), and `(RX)` `.next` ACLs + `.env.local` prod creds (+ `7a09c4ea` `Section1Hero.tsx` markers prior to `03:51:45`) block `next build`. |
| **2. Production Supabase project reference rejection (`xbledhifomblirxurtyv`)** | `PASS` (zero `xbledhifomblirxurtyv` fallbacks; rejected in code/CI) | **(a)** Intact on disk (`ef219ceb`, `env-validation.mjs`, CI); **(b)** `xbledhifomblirxurtyv` still retained in `UU` Index Stage 2 & `.git/AUTO_MERGE`; **(c)** Container E2E unverified | **CRITICAL** (Stage 2 `xbledhifomblirxurtyv` still in Git index; historical `66ac73e8` broke `03:13:39` run) | Disk `next.config.mjs` (`ef219ceb`) and `env-validation.mjs` (`FORBIDDEN_PROD_SUPABASE_REF = 'xbledhifomblirxurtyv'`) reject prod ref. Index Stage 2 (`1e44b78a` L50–51) and `.git/AUTO_MERGE` (`66ac73e8` L61–62) still hold `xbledhifomblirxurtyv` (`<REDACTED_PROD_ANON_JWT>`). Legacy root `next.config.mjs` (unrelated to workspace build) also retains it at L37–38. |
| **3. Supabase JWT project-reference consistency** | `PASS` (anon + service-role JWT `ref` === URL ref enforced in `env-validation.mjs`, `admin.ts`, CI) | **(a)** Intact in source files (`25/25`); **(c)** Live VPS `../.env.develop` JWTs unverified E2E | **MEDIUM** (external VPS env unverified) | `env-validation.mjs` (L317–374), `admin.ts` (L40–82), `certificates/verify/[hash]/route.ts`, `Dockerfile.develop`, and `deploy-develop.yml` are intact; `env-validation.test.ts` passes `25/25`. Live VPS `../.env.develop` was not accessed (`UNVERIFIED`). |
| **4. OAuth origin isolation** | `PASS` (`origin-resolver.ts`, `oauth-redirect.ts`, auth UI, `next.config.mjs`, `19/19`) | **(a)** Intact in source & disk `next.config.mjs`; **(b)** `next.config.mjs` `UU` blocks clean commit; **(c)** Build injection & Google/Supabase consoles untestable E2E | **HIGH** (build-time `NEXT_PUBLIC_APP_URL` / `NEXT_PUBLIC_APP_ENV` unverified in `next build`; external consoles `BLOCKED`) | `origin-resolver.ts`, `oauth-redirect.ts` (`19/19`), `GoogleAuthButton.tsx`, `RegisterForm.tsx`, `ForgotPasswordClient.tsx`, and disk `next.config.mjs` (`assertValidDevelopAppUrl`) are intact. `1d358722`'s `src/middleware.ts` (`isAuthConfirm`) merged cleanly (`M `). `next build` & Google Cloud / Supabase dashboards are blocked/unverified. |
| **5. OAuth callback fail-closed behavior** | `PASS` (`/api/auth/callback` & `/api/auth/logout` return `500` JSON + `no-store`, `45/45`) | **(a)** Intact in `/api/auth/callback` (`45/45`) & `/api/auth/logout`; **(a)/(c)** New `1d358722` `src/app/auth/confirm/route.ts` fails closed via unguarded throw & lacks unit test | **MEDIUM** (`callback` intact; `/auth/confirm` throws unhandled 500 rather than structured `no-store` JSON) | `src/app/api/auth/callback/route.ts` and `logout/route.ts` wrap `getPublicOrigin(request)` in `try/catch` (`45/45` passing). `1d358722` added `src/app/auth/confirm/route.ts`, which calls `getPublicOrigin(request)` at L22 without `try/catch` (still throws `[DEVELOP OAUTH ISOLATION]` before `verifyOtp`/redirect, so no prod fallback, but lacks JSON `500` + `no-store` & unit tests). |
| **6. No production fallback for DEVELOP** | `PASS` (zero `CANONICAL_PROD_ORIGIN` / `xbledhifomblirxurtyv` fallbacks) | **(a)** Intact on disk (`origin-resolver.ts`, `oauth-redirect.ts`, `notion/sync`, `ef219ceb`); **(b)** Stage 2 `xbledhifomblirxurtyv` fallback still in `UU` index | **HIGH** (`UU` index retains Stage 2 prod fallback) | All runtime/build modules on disk contain zero production fallbacks (`env-validation`, `oauth-redirect`, `callback` pass). Index Stage 2 (`1e44b78a`) retains `xbledhifomblirxurtyv` fallback until `next.config.mjs` is properly resolved and staged. |
| **7. Correct cache headers (& CSP/image host policy)** | `PASS` (`MUTABLE_MEDIA_BOUNDED` on `/images/*`, `/images/_r/*`, `/videos/*`; `SERVICE_WORKER` on `/sw.js`; `6/6`) | **(a)** Cache policy intact on disk (`6/6` + `6/6` `api-headers` + `4/4` `newsletter`); **(b)** `UU` index (Stage 2 had `immutable`); **(d) Regressed on disk** (`1d358722` `.com` `remotePatterns` & `CSP` dropped); **(c)** Live HTTP/`206` untestable | **HIGH** (`.com` `remotePatterns` & `CSP frame-ancestors` regressed on disk; `UU` index unresolved) | `buildAssetHeaders` on disk (`ef219ceb`), `api-headers.ts` (`6/6`), `newsletter/status/route.ts` (`4/4`), `public/sw.js`, and `docker-compose.develop.yml` pass (`asset-cache-policy.test.ts` `6/6`). However, `03:26:04` overwrite with Stage 3 dropped `1d358722`'s `getxobelaeskola.com` / `www.getxobelaeskola.com` `remotePatterns` and `CSP frame-ancestors` `.com` domains. |
| **8. Production configuration protection** | `PASS` (0 diffs on prod Docker/compose/workflow) | **(a)** Completely intact (`0` modifications) | **NONE** (unmodified) | `git diff -- Dockerfile docker-compose.yml .github/workflows/deploy-getxobelaeskola.yml` is empty (`exit 0`); untracked `apps/getxobelaeskola-web/docker-compose.yml` (`1,520` B) and `docker-compose.staging.yml` (`857` B) remain `??` and untouched. |

---

## F. Root Cause

### Proven Facts (Directly Backed by Git Objects, Reflog, Index Stages & File Timestamps)
1. **Uncommitted Work Collided with `origin/develop` During `pull --rebase --autostash`:** Prior to `03:06:01 +0700`, `45` modified tracked files (comprising the audited M1–M3 security/OAuth/cache work and `2026-12-15` performance/i18n work) sat uncommitted on top of `67cd871e`/`eb9caae2`, while `origin/develop` had advanced by `17` commits (`dae3bac9`–`d6f2028d`), including `1d358722` (which modified `next.config.mjs`) and `dae3bac9`/`88bd87a6`/`c02ac477` (which modified `Section1Hero.tsx`).
2. **Exact Conflict Mechanism (`03:06:01–03:06:03`):** `git pull --rebase --autostash origin develop` stashed those `45` files into `stash@{0}` (`fdd0cc69`), rebased `eb9caae2` onto `d6f2028d` to create `4b07ecc6`, and then invoked `autostash` apply. That 3-way merge cleanly staged `43` files (`M `) and produced `UU` conflicts on `next.config.mjs` (`66ac73e8`, where Stage 3 refactored `nextConfig` into `buildAssetHeaders`/`createNextConfig` across the exact lines `1d358722` edited) and `Section1Hero.tsx` (`7a09c4ea`, where Stage 3 replaced JS `aspect`/`boatRef`/`setBarcoLoaded` with CSS `.hero-boat-layer` across the exact `<picture>` block modified by `dae3bac9`/`88bd87a6`/`c02ac477`).
3. **Incomplete Disk Overwrite Created Split State (`03:26:04`):** After `FINAL_OPERATIONAL_READINESS_REPORT.md` failed at `03:13:39` due to `next.config.mjs` conflict markers, `next.config.mjs` on disk was replaced with exact Stage 3 (`ef219ceb`) without merging `1d358722`'s `.com` `remotePatterns`/`CSP` entries and without running `git add`, leaving `UU` + Stage 2 (`xbledhifomblirxurtyv`) in the index and `.git/AUTO_MERGE` active.
4. **Concurrent Uncoordinated Edits:** Additional edits occurred on `courses/*` (`03:24:27`), `instrumentation.ts` / `servicios/material/page.tsx` / `messages/*.json` (`03:43:27–03:44:22`), `GuardaMaterial/*` (`03:45–03:48`), and `Section1Hero.tsx` (`03:51:45` Stage 3 overwrite without `git add`) while the index remained unmerged.

### Hypotheses / Inferences (Plausible Operational Explanations, Not Directly Logged in Git)
1. **Why `eb9caae2` + `pull --rebase --autostash` Was Run:** An operator or IDE/agent workflow likely committed only the two `GuardaMaterial` files (`eb9caae2`) and pulled `origin/develop` (`pull.rebase` / `--autostash`) to sync before pushing, inadvertently sweeping the `45` uncommitted M1–M3 and performance files through `autostash`.
2. **Why `next.config.mjs` Was Overwritten at `03:26:04`:** Someone likely attempted a quick `"Accept Incoming/Stashed"` or file copy of `next.config.mjs` after seeing the `03:13:39` Vitest `RollupError`, stopping before resolving `Section1Hero.tsx` or staging `next.config.mjs` in Git.
3. **Why Concurrent Edits Continued (`03:43–03:48`):** Another parallel editor/agent session or IDE autosave appears to be actively working on `GuardaMaterial` / i18n copy in the same workspace directory without checking `git status` for `UU` conflicts.

---

## G. Proposed Recovery Plan (Do Not Apply During This Mission)

All steps below are strictly **for a subsequent, explicitly authorized repair task** and are ordered by **risk and dependency** so zero work is lost and no concurrent edits are clobbered.

### Step 0 — Pre-Repair Safety Freeze & Snapshot (Highest Priority, Zero Mutation to Code)
1. **Halt concurrent editors/agents** operating in `C:\Users\User\Desktop\agenc-ia` so no further drift occurs during repair.
2. **Verify read-only backup refs exist:** Confirm `stash@{0}` (`fdd0cc69`), `HEAD` (`4b07ecc6`), and `ORIG_HEAD` (`eb9caae2`) remain intact, and copy or export a patch/bundle outside the repo (or rely on existing `stash@{0}` + `git diff` snapshots) before touching any file. Do **not** touch `stash@{1}`, `stash@{2}`, `.env*`, or production files (`Dockerfile`, `docker-compose.yml`, `.github/workflows/deploy-getxobelaeskola.yml`, app `docker-compose.yml`, `docker-compose.staging.yml`).

### Step 1 — Resolve `apps/getxobelaeskola-web/next.config.mjs` (Security-Critical Blocker)
- **Relevant Commit History:** `67cd871e` (Stage 1 `65e4b7f8`) -> `1d358722` (Stage 2 `1e44b78a`, added `.com` `remotePatterns` + `CSP frame-ancestors`) vs `stash@{0}` (Stage 3 `ef219ceb`, M1–M3 `createNextConfig` + `resolveNextPublicSupabaseEnv` + `assertValidDevelopAppUrl` + `buildAssetHeaders`).
- **Conflict Explanation:** Stage 3 refactored static `nextConfig` into `createNextConfig` / `buildAssetHeaders` over the same region where `1d358722` added `.com` host/CSP rules; `03:26:04` restored Stage 3 on disk without `git add` and dropped `1d358722`'s `.com` entries.
- **Preserve:** All of Stage 3 (`ef219ceb`: `ASSET_CACHE_POLICIES`, `buildAssetHeaders`, `createNextConfig`, `resolveNextPublicSupabaseEnv`, `assertValidDevelopAppUrl`, `NEXT_PUBLIC_APP_ENV='develop'`, `NEXT_PUBLIC_APP_URL=validApp.origin`, `productionBrowserSourceMaps: false`, `experimental.instrumentationHook: true`, conditional `transpilePackages`) **PLUS** `1d358722`'s `getxobelaeskola.com` & `www.getxobelaeskola.com` `images.remotePatterns` and `https://getxobelaeskola.com https://www.getxobelaeskola.com https://*.getxobelaeskola.com` `CSP frame-ancestors`.
- **Discard:** Stage 2 (`1e44b78a`) hardcoded `xbledhifomblirxurtyv` URL & `<REDACTED_PROD_ANON_JWT>` fallback, `productionBrowserSourceMaps: true`, `immutable` `/images/_r/:path*`, unconditional `transpilePackages`, and static `nextConfig` object.
- **Security Considerations:** Verify zero occurrences of `xbledhifomblirxurtyv` in `apps/getxobelaeskola-web/next.config.mjs`; confirm `NEXT_PUBLIC_APP_ENV` and `NEXT_PUBLIC_APP_URL` fail closed during `phase-production-build` when `isDevelopTarget(env)` is true.
- **Conceptual Resolution / Pseudodiff (relative to current disk `ef219ceb`):**

```diff
--- a/apps/getxobelaeskola-web/next.config.mjs
+++ b/apps/getxobelaeskola-web/next.config.mjs
@@ -44,7 +44,7 @@
             source: '/:path*',
             headers: [
                 { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
-                { key: 'Content-Security-Policy', value: "frame-ancestors 'self' https://getxobelaeskola.cloud https://www.getxobelaeskola.cloud https://*.getxobelaeskola.cloud" },
+                { key: 'Content-Security-Policy', value: "frame-ancestors 'self' https://getxobelaeskola.com https://www.getxobelaeskola.com https://*.getxobelaeskola.com https://getxobelaeskola.cloud https://www.getxobelaeskola.cloud https://*.getxobelaeskola.cloud" },
                 { key: 'X-Content-Type-Options', value: 'nosniff' },
                 { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
             ],
@@ -77,6 +77,8 @@
                 { protocol: 'https', hostname: 'images.unsplash.com' },
                 { protocol: 'https', hostname: 'images.pexels.com' },
                 { protocol: 'https', hostname: '**.supabase.co' },
+                { protocol: 'https', hostname: 'getxobelaeskola.com' },
+                { protocol: 'https', hostname: 'www.getxobelaeskola.com' },
                 { protocol: 'https', hostname: 'getxobelaeskola.cloud' },
                 { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
                 { protocol: 'https', hostname: 'modern.getxobelaeskola.cloud' },
```

- **Required Tests:** `env-validation.test.ts` (`25/25`), `asset-cache-policy.test.ts` (`6/6`), plus an explicit assertion (or test check) confirming `.com` `remotePatterns` and `CSP frame-ancestors` are present alongside zero `xbledhifomblirxurtyv`.

### Step 2 — Resolve `apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx` + Coordinated `src/app/[locale]/layout.tsx`
- **Relevant Commit History:** `67cd871e` (Stage 1 `f92a85c6`) -> `dae3bac9` -> `88bd87a6` -> `c02ac477` (Stage 2 `3e2ae96f`, updated parallax boat assets to `velero_*_v2.{avif,webp}?v=7`) vs `stash@{0}` (Stage 3 `9b14878c`, CSS `.hero-boat-layer` + `--boat-shift`, `cloudVideoRef` IntersectionObserver, `usePrefersReducedMotion`, `<source media=...>`).
- **Conflict Explanation:** Stage 3 removed `aspect`, `boatRef`, and `setBarcoLoaded` across lines `1–396` and replaced the `<picture>` markup at `443–482`, colliding with Stage 2's asset URL updates (`398–441`) which still used the deleted JS hooks.
- **Preserve:** All of Stage 3's performance/CSS/accessibility refactor (`.hero-boat-layer` + `--boat-shift`, `cloudVideoRef` IntersectionObserver, `usePrefersReducedMotion`, immediate SSR visibility, `<source media="(max-width: 768px)">` / `<source media="(min-width: 769px)">` + `maxWidth: 'none'`) **AND** Stage 2's `velero_*_v2.{avif,webp}?v=7` alpha-mask boat assets (and update `src/app/[locale]/layout.tsx` lines `51–52` preloads to match).
- **Discard:** Stage 2's `aspect.width > 0` / `boatRef` / `setBarcoLoaded` JSX and width-descriptor `srcSet` (`398–441`, which trigger `TS2304`), and Stage 3's stale `?v=1` filenames (`449–468`).
- **Security Considerations:** Pure UI/media assets; ensure no external unapproved origins or unsafe inline script changes are introduced.
- **Conceptual Resolution / Pseudodiff (`Section1Hero.tsx` & `layout.tsx` lines `51–52`):**
  *(Note: Applies conceptually against the `.git/AUTO_MERGE` `7a09c4ea` conflicted state at lines `397–483`; against the post-`03:51:45` Stage 3 `9b14878c` file currently on disk, only the five `?v=1` -> `_v2.*?v=7` path updates inside `.hero-boat-layer` apply.)*

```diff
--- a/apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx
+++ b/apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx
@@ -397,86 +397,44 @@
-<<<<<<< Updated upstream
- ... (legacy aspect.width > 0 / boatRef / setBarcoLoaded with _v2.*?v=7)
-=======
           <div className="hero-boat-layer">
             <picture style={{ display: 'block', width: '100%', height: '100%' }}>
               {/* AVIF Sources (matched 1:1 to head preload media queries) */}
               <source
                 type="image/avif"
                 media="(max-width: 768px)"
-                srcSet="/images/home/parallax/velero_mobile.avif?v=1"
+                srcSet="/images/home/parallax/velero_mobile_v2.avif?v=7"
               />
               <source
                 type="image/avif"
                 media="(min-width: 769px)"
-                srcSet="/images/home/parallax/velero_desktop.avif?v=1"
+                srcSet="/images/home/parallax/velero_desktop_v2.avif?v=7"
               />
               {/* WebP Sources */}
               <source
                 type="image/webp"
                 media="(max-width: 768px)"
-                srcSet="/images/home/parallax/velero_mobile.webp?v=1"
+                srcSet="/images/home/parallax/velero_mobile_v2.webp?v=7"
               />
               <source
                 type="image/webp"
                 media="(min-width: 769px)"
-                srcSet="/images/home/parallax/velero_desktop.webp?v=1"
+                srcSet="/images/home/parallax/velero_desktop_v2.webp?v=7"
               />
               <img
-                src="/images/home/parallax/velero_desktop.webp?v=1"
+                src="/images/home/parallax/velero_desktop_v2.webp?v=7"
                 alt="Velero navegando en Getxo"
                 fetchPriority="high"
                 decoding="sync"
                 style={{
                   width: '100%',
                   height: '100%',
                   maxWidth: 'none',
                   objectFit: 'cover',
                   objectPosition: 'center',
                 }}
               />
             </picture>
             <SailboatAccesoButton />
           </div>
->>>>>>> Stashed changes
```

```diff
--- a/apps/getxobelaeskola-web/src/app/[locale]/layout.tsx
+++ b/apps/getxobelaeskola-web/src/app/[locale]/layout.tsx
@@ -49,7 +49,7 @@
       <head>
         <link rel="preload" href="/images/home/parallax/cielo%20extendido%20v2.webp?v=3" as="image" type="image/webp" fetchPriority="high" />
         <link rel="preload" href="/images/home/parallax/tierra.webp?v=5" as="image" type="image/webp" fetchPriority="high" />
-        <link rel="preload" href="/images/home/parallax/velero_mobile.avif?v=1" as="image" type="image/avif" media="(max-width: 768px)" fetchPriority="high" />
-        <link rel="preload" href="/images/home/parallax/velero_desktop.avif?v=1" as="image" type="image/avif" media="(min-width: 769px)" fetchPriority="high" />
+        <link rel="preload" href="/images/home/parallax/velero_mobile_v2.avif?v=7" as="image" type="image/avif" media="(max-width: 768px)" fetchPriority="high" />
+        <link rel="preload" href="/images/home/parallax/velero_desktop_v2.avif?v=7" as="image" type="image/avif" media="(min-width: 769px)" fetchPriority="high" />
       </head>
```

- **Required Tests:** `npx tsc --noEmit --incremental false` (confirm zero `TS2304`), `src/lib/homepage-perf-regressions.test.ts`, and visual/DOM check of `Section1Hero` + `velero_*_v2` preload matching.

### Step 3 — Clear `UU` Index State, Audit `M ` / `MM` / ` M` / `??`, & Clean Up `AUTO_MERGE` / `stash@{0}`
1. **Stage ONLY the two resolved conflict files + coordinated `layout.tsx`:** After verifying zero conflict markers in `next.config.mjs` and `Section1Hero.tsx`, run `git add` on `next.config.mjs`, `Section1Hero.tsx`, and `src/app/[locale]/layout.tsx` to clear all `UU` entries (`git ls-files -u` must return empty).
2. **Audit `MM`, ` M`, and `M ` before committing:**
   - Review the `41` staged `M ` files against `stash@{0}` (`fdd0cc69`) and `4b07ecc6` to confirm zero unintended merge regressions (especially `src/middleware.ts`, `messages/es.json`, and `courses/page.tsx`).
   - Decide intentionally with the product owner/operator whether to include or separate the concurrent post-rebase feature edits (`courses/page.tsx` & `courses/[slug]/page.tsx` `bautismo-windsurf` pricing, `instrumentation.ts`, `servicios/material/page.tsx`, `messages/{en,es,eu,fr}.json` `guarda_material` copy, and `GuardaMaterial/*` + `GuardaMaterial.test.tsx`). Do **not** blindly run `git add -A`.
   - Separate M1–M3 security/OAuth/cache commits (`Dockerfile.develop`, `docker-compose.develop.yml`, `.github/workflows/deploy-develop.yml`, `next.config.mjs`, `src/lib/*`, `src/middleware.ts`, auth routes/components) from unrelated perf/feature/report commits, and leave `apps/getxobelaeskola-web/docker-compose.yml`, `docker-compose.staging.yml`, `PHASE_10_*.md`, and `stash@{1..2}` untouched unless explicitly triaged.
3. **Drop `stash@{0}` and clear `.git/AUTO_MERGE` ONLY AFTER verification:** Once `git ls-files -u` is empty and all `stash@{0}` contents are verified preserved in the resolved working tree/commits, remove `.git/AUTO_MERGE` (or complete the commit) and drop `stash@{0}` (`fdd0cc69`). Never drop `stash@{1}` or `stash@{2}` without separate review.
4. **Optional Security Hardening & Git Hygiene Follow-Up:**
   - Wrap `getPublicOrigin(request)` in `src/app/auth/confirm/route.ts` (line `22`) with `try/catch` returning `500` JSON + `Cache-Control: no-store` (matching `/api/auth/callback` and `/api/auth/logout`) and add unit test coverage.
   - Restart or disable broken `core.fsmonitor` (`git fsmonitor--daemon stop/start` or `core.fsmonitor = false`) once authorized, and evaluate legacy root `next.config.mjs` (`xbledhifomblirxurtyv`) in a separate hygiene pass.

---

## H. Validation Plan

After an authorized repair completes Steps 1–3, execute **all** checks below in order before authorizing any `develop` build or deployment:

1. **Git Index & Conflict Hygiene Check:**
   - `git ls-files -u` returns **empty** (`0` unmerged entries).
   - Zero `<<<<<<<`, `=======`, `>>>>>>>` markers across `apps/getxobelaeskola-web/next.config.mjs`, `Section1Hero.tsx`, and the entire repo.
   - Zero occurrences of `xbledhifomblirxurtyv` inside `apps/getxobelaeskola-web/` (except explicit forbidden-ref constants/tests like `FORBIDDEN_PROD_SUPABASE_REF`).
   - Confirm `.com` entries (`getxobelaeskola.com`, `www.getxobelaeskola.com`, `*.getxobelaeskola.com`) are present in `apps/getxobelaeskola-web/next.config.mjs` `images.remotePatterns` and `CSP frame-ancestors`.
2. **Six Focused Regression Suites (`105/105` expected passing):**
   ```powershell
   npx vitest run src/lib/supabase/env-validation.test.ts src/lib/auth/oauth-redirect.test.ts src/lib/asset-cache-policy.test.ts src/app/api/auth/callback/route.test.ts src/lib/api-headers.test.ts src/app/api/newsletter/status/route.test.ts --reporter=dot
   ```
   - Expected: **`6 passed (6)` test files, `105 passed (105)` tests, exit `0`**.
   - Also run `src/lib/homepage-perf-regressions.test.ts` (and `GuardaMaterial.test.tsx` if kept).
3. **TypeScript Check (Outside `(RX)` Sandbox ACLs):**
   ```powershell
   npx tsc --noEmit --incremental false
   ```
   - Expected: **`0` errors** (requires writable/regenerated `.next/types` or clean build environment outside Windows `(RX)` ACLs).
4. **ESLint Check:**
   ```powershell
   npm run lint
   npx eslint --no-cache next.config.mjs src/components/sections/Section1Hero.tsx src/app/[locale]/layout.tsx src/middleware.ts src/app/auth/confirm/route.ts
   ```
   - Expected: **`0` errors** (note `npm run lint` requires writable `.next/cache/eslint`).
5. **Clean Production-Mode Build (`next build` / `Dockerfile.develop`):**
   - Execute outside `(RX)` ACLs or via `docker build -f Dockerfile.develop` with **isolated DEVELOP build args** (`NODE_ENV=production`, `APP_ENV=develop`, `NEXT_PUBLIC_APP_ENV=develop`, `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`, DEVELOP Supabase URL/anon key — **never** `.env.local` prod credentials).
   - Expected: `assertValidDevelopSupabaseEnv` + `assertValidDevelopAppUrl` pass pre-build, `next build` exits `0`, and `Section1Hero.tsx` + `next.config.mjs` bundle cleanly.
6. **Security Isolation Checks:**
   - Verify `git diff -- Dockerfile docker-compose.yml .github/workflows/deploy-getxobelaeskola.yml` is empty and `apps/getxobelaeskola-web/docker-compose*.yml` remain untouched.
   - Verify negative fail-closed tests reject `xbledhifomblirxurtyv`, prod origins (`getxobelaeskola.com`, `getxobelaeskola.cloud`), mismatched JWT `ref`, and missing `NEXT_PUBLIC_APP_URL`.
   - Complete the external operator checks still marked `BLOCKED`/`UNVERIFIED` in `FINAL_OPERATIONAL_READINESS_REPORT.md` (Google Cloud Console OAuth client, DEVELOP Supabase Dashboard URL/provider config, and VPS `../.env.develop`).

---

## I. Final Decision

**`RECOVERABLE — CLEAR REPAIR PATH`**

**Justification:** Every line of both the audited DEVELOP security/OAuth/cache-policy remediation + performance refactor (`stash@{0}` / Stage 3) and the upstream `.com` domain + `velero_*_v2` alpha-mask fixes (`4b07ecc6` / Stage 2) is intact in Git's object database and working tree. Neither `next.config.mjs` nor `Section1Hero.tsx` requires reconstruction from memory—each has a deterministic, line-exact merge resolution, provided `src/app/[locale]/layout.tsx` lines `51–52` are updated alongside `Section1Hero.tsx` and the concurrent working-tree edits (`03:24:27–03:48:04`) are triaged before staging/committing.

---

## Explicit Answers to the 5 Final Questions

1. **Why did the conflicts appear?**
   At `2026-12-16 03:06:01–03:06:03 +0700`, `git pull --rebase --autostash origin develop` ran while `45` modified tracked files (the uncommitted M1–M3 security/OAuth/cache work and `2026-12-15` performance/i18n work) sat dirty atop `67cd871e`/`eb9caae2`. After rebasing `eb9caae2` onto `origin/develop` (`d6f2028d`) to create `4b07ecc6`, Git re-applied `stash@{0}` (`fdd0cc69`), which collided (`UU`) on the two files upstream had modified since `67cd871e`: `apps/getxobelaeskola-web/next.config.mjs` (changed in `1d358722`) and `apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx` (changed in `dae3bac9`, `88bd87a6`, `c02ac477`).

2. **Which exact changes caused the regression?**
   - **Initial `03:06:03` / `03:13:39` regression:** Re-applying `stash@{0}` (`ef219ceb`, which refactored `nextConfig` into `buildAssetHeaders` and `createNextConfig`) onto `1d358722`'s `next.config.mjs` (`1e44b78a`) generated `.git/AUTO_MERGE` blob `66ac73e8` with conflict markers at lines `24`, `94`, `125` and `1d358722`'s legacy `xbledhifomblirxurtyv` fallback inside `<<<<<<< Updated upstream` (lines `61–62`), breaking `next.config.mjs` parsing and `2/6` Vitest suites.
   - **Subsequent `03:26:04` partial-overwrite regression:** Overwriting `next.config.mjs` on disk with Stage 3 (`ef219ceb`) without `git add` eliminated the markers on disk (producing a false-green `105/105` Vitest run), **but** left `next.config.mjs` as `UU` in the Git index (retaining Stage 2 `1e44b78a` with `xbledhifomblirxurtyv`) and silently dropped `1d358722`'s `getxobelaeskola.com` / `www.getxobelaeskola.com` `images.remotePatterns` and `CSP frame-ancestors` additions from disk.
   - **Hero regression / compilation blocker:** `Section1Hero.tsx` conflicted (`397`, `442`, `483` in `.git/AUTO_MERGE` `7a09c4ea`) between `c02ac477`'s `velero_*_v2.*?v=7` alpha-mask assets (`3e2ae96f`) and `stash@{0}`'s CSS `.hero-boat-layer` / `cloudVideoRef` refactor (`9b14878c`); at `03:51:45`, an external process overwrote `Section1Hero.tsx` on disk with Stage 3 (`9b14878c`) without `git add`, leaving `UU` unresolved in the index and silently dropping `c02ac477`'s `_v2.*?v=7` alpha-mask fixes from disk.

3. **Can we recover the previous security protections without losing newer work?**
   **Yes.** All M1–M3 security protections (`env-validation.mjs`, `origin-resolver.ts`, `oauth-redirect.ts`, `Dockerfile.develop`, `docker-compose.develop.yml`, `deploy-develop.yml`, `next.config.mjs` Stage 3 `ef219ceb`), all Stage 3 hero performance/accessibility improvements (`9b14878c`), and all valid upstream additions (`1d358722`'s `.com` `remotePatterns` + `CSP frame-ancestors` + `/auth/confirm` + `middleware.ts` bypass, `24c5487e`'s `es.json` keys, and `c02ac477`'s `velero_*_v2.*?v=7` assets) are preserved intact and can be combined cleanly without losing any post-`67cd871e` work.

4. **What is the safest order to repair the repository?**
   1. Freeze concurrent edits in the workspace and verify `stash@{0}` (`fdd0cc69`) / `HEAD` (`4b07ecc6`) are intact.
   2. Manually merge `1d358722`'s `.com` `remotePatterns` and `CSP frame-ancestors` into Stage 3 `ef219ceb` of `apps/getxobelaeskola-web/next.config.mjs` (discarding Stage 2's `xbledhifomblirxurtyv` fallback, `immutable` `/images/_r/:path*`, and `productionBrowserSourceMaps: true`).
   3. Manually merge `c02ac477`'s `velero_*_v2.{avif,webp}?v=7` asset URLs into Stage 3 `9b14878c`'s `.hero-boat-layer` `<picture>` in `Section1Hero.tsx` while updating `src/app/[locale]/layout.tsx` lines `51–52` preloads to match.
   4. Run `git add` on `next.config.mjs`, `Section1Hero.tsx`, and `layout.tsx` to clear `UU` in `git ls-files -u`, then triage and cleanly stage/separate the `41` `M `, `2` `MM`, `13` ` M`, and `52` `??` files (leaving prod/compose/Phase-10 files untouched) before removing `.git/AUTO_MERGE` and dropping `stash@{0}` after full verification.

5. **What is the minimum validation required before authorizing a DEVELOP build?**
   1. `git ls-files -u` is empty (`0` `UU` entries), zero conflict markers exist anywhere, zero `xbledhifomblirxurtyv` references exist in `apps/getxobelaeskola-web/next.config.mjs`, and `.com` `remotePatterns` + `CSP frame-ancestors` are verified present.
   2. The `6` focused security/regression Vitest suites pass **`105/105`** (`6 passed (6)`), plus `homepage-perf-regressions.test.ts` passes.
   3. `npx tsc --noEmit --incremental false` and ESLint (`npm run lint` / `npx eslint --no-cache`) pass with **`0` errors** outside Windows `(RX)` ACL constraints.
   4. A clean production-mode build (`next build` / `Dockerfile.develop`) succeeds with isolated DEVELOP environment variables (`APP_ENV=develop`, `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`, DEVELOP Supabase credentials), alongside unchanged production deployment files (`Dockerfile`, `docker-compose.yml`, `.github/workflows/deploy-getxobelaeskola.yml`) and operator sign-off on external Google Cloud Console, DEVELOP Supabase Dashboard, and VPS `../.env.develop` checks.
