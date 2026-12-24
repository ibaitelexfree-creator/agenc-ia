# GIT FORENSIC RECOVERY & SECURITY TRIAGE REPORT — GETXO BELA ESKOLA

- **Repository Root (`--show-toplevel`):** `c:\Users\User\Desktop\agenc-ia`
- **Target Application Directory:** `c:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web`
- **Investigation Mode:** Strictly Read-Only (zero repository file mutations outside this report, zero `.git` index/object/reflog modifications, zero Docker/test/build/lint executions, zero credential rotations, zero secret values printed)
- **Active Branch / `HEAD` / `origin/develop`:** `develop` @ `38e6689916d4e4e5c49f27ada5dfe09f28add813`
- **Reported Original Baseline:** `4b07ecc66860229f66796f65f6070fdf75042ae2` (`HEAD~1`)
- **Report Date:** `2026-12-16`

---

## 1. Executive Summary

### VERIFIED FACTS

- **Unexpected External Commit (`38e66899`) Explained:** On `2026-12-16 18:10:21 +0700` (`11:10:21Z`), commit `38e6689916d4e4e5c49f27ada5dfe09f28add813` (`feat(guarda-material,courses): update material storage page, shorten windsurf subtitles, fix 150 EUR price`, author/committer `Getxo Bela Eskola Repo <ibaitelexfree@gmail.com>`) committed **`58` staged files** (`56 M`, `2 A`) on top of `4b07ecc66860229f66796f65f6070fdf75042ae2` and was pushed to `origin/develop` at `18:10:25 +0700`.
- **Cause of Partial / Unhardened Publication:** Commit `38e66899` swept in all **`43` pre-staged entries** sitting in `.git/index` since the `2026-12-16 03:06:03 +0700` `pull --rebase --autostash` apply (including **`38` exact `stash@{0}` blobs** such as unhardened `docker-compose.develop.yml` `0947864d` with 7 private `build.args` and `.github/workflows/deploy-develop.yml` `691ef5b9`), plus **`2` resolved `UU` conflict files** (`next.config.mjs`, `Section1Hero.tsx`) and **`13` `GuardaMaterial`/i18n/`servicios` files**. Meanwhile, **`4` unstaged modified (` M`) files** (including hardened `docker-compose.develop.yml` `3b01d4fd` and hardened `.dockerignore` `1baf411d`) and **`55` untracked (`??`) files** (`Dockerfile.develop`, `9` modules imported by `38e66899`, `23` `[locale]/*/layout.tsx` wrappers, `5` test suites, `2` app-local compose files, and `16` audit/Phase-10 markdown reports — `59` worktree file entries total under `-uall`, or `58` worktree entries / `59` lines under `--short --branch`) remained uncommitted in the working tree.
- **Git Integrity Status:** Read-only `git fsck --full --no-progress` (`EXIT=4`) and `git verify-pack` (`EXIT=1`) confirmed **two** reproducibly corrupt non-delta packed blobs inside `.git/objects/pack/pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack`:
  1. `af64e496066f0fef3646ebc0087d2ad5dcd8811b` (`BoatsTab.tsx`, `30,010` B, offset `121595685`), referenced at both `apps/getxobelaeskola-web/src/components/staff/BoatsTab.tsx` and legacy root `src/components/staff/BoatsTab.tsx`.
  2. `d8bdefdcf65b12d7706cb25cc0979e8a987f9c36` (`apps/getxobelaeskola-web/public/models/optimist-boat.glb`, `22,186,976` B, offset `42262548`).
  Read-only `git hash-object` (without `-w`) proved that **intact, byte-for-byte SHA-1-matching copies of both files exist in the current working tree**.
- **Zero Data Loss Confirmed:** Cross-checking `.git/logs/*`, `stash@{0..2}`, all `46` unreachable commits, `253` unreachable trees, `24` unreachable blobs, and upstream `67cd871e..4b07ecc6` diffs confirmed **zero silent loss** of local work or committed history.
- **Final Gate Decision:** **`CONDITIONAL PASS`**.

#### Forensic Q&A Cross-Reference (Questions A–F)

| Question | Core Forensic Finding (Verified Summary) | Primary Report Sections |
|---|---|---|
| **A. Commit investigation** | `38e66899` (`18:10:21 +0700`) committed `58` files (`43` pre-staged `03:06:03` `autostash` entries + `2` resolved `UU` files + `13` `GuardaMaterial`/i18n entries; `38` exact `stash@{0}` blob matches) and pushed to `origin/develop`, leaving `4 M` + `55 ??` (`-uall`) uncommitted. | Sections 2, 3, 5 |
| **B. Docker security** | **Yes:** unhardened `docker-compose.develop.yml` (`0947864d`, 7 private `build.args`) and 10-line `.dockerignore` (`eea5188b`) are currently in `origin/develop` (`38e66899`). **Yes:** hardened `3b01d4fd`, `1baf411d`, and `Dockerfile.develop` (`180ad30e`) exist intact locally. A **remote CI checkout** uses `38e66899` (`0947864d`, failing before build on missing `env-validation.mjs`/`Dockerfile.develop`); a **local compose run** uses hardened working-tree `3b01d4fd` + `180ad30e` + `1baf411d`. | Sections 4, 6, 8 |
| **C. Git integrity** | Repository pack `pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` has **2 genuine, reproducibly corrupt blobs** (`af64e496...` `BoatsTab.tsx` at 2 paths and `d8bdefdc...` `optimist-boat.glb`), alongside `multi-pack-index` (`151,108` B). Both files are **100% recoverable** from intact working-tree copies (verified SHA-1 matches) and potentially from `origin` via future fresh-clone verification. | Section 7 |
| **D. Change preservation** | **`59` file entries** remain uncommitted (`4 M` + `55 ??` under `-uall`; `58` worktree entries under `--short`). **Docker mission (`4`):** `.dockerignore` (` M`), `docker-compose.develop.yml` (` M`), `Dockerfile.develop` (`??`), `DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md` (`??`). **Unrelated dev/security/test/report work (`55`):** `courses/[slug]/page.tsx` (` M`), `instrumentation.ts` (` M`), `36` app/auth/Supabase/layout/test files (`??`), `2` app-local compose files (`??`), `15` other audit/Phase-10 `.md` reports (`??`), plus ignored `.env*` & `staging_bundle.tar.gz`. | Sections 5, 9, 10 |
| **E. Security exposure** | **No** actual `.env*` secret literals were committed in `38e66899`, and `38e66899` fails CI pre-flight before `docker compose build`. However, **prior** automated VPS builds (`5ddd021f`..`4b07ecc6` on `develop`, and `origin/production`) likely sent the 7 `build.args` to the VPS Docker daemon/BuildKit cache, and **3 unrelated hardcoded fallback strings** exist in tracked API routes (`notion/sync`, `email/send`, `iot/wind`). Rotation is **required** for those 3 hardcoded route literals and **conditional/precautionary** for the 7 `.env*` keys depending on VPS `.env.develop` isolation & BuildKit/registry audit. | Sections 8, 11 |
| **F. Recovery** | A non-executed **7-step future recovery sequence** is defined: (1) external `.git` + worktree + `.env*` backup, (2) index/stash/reflog protection, (3) `.dockerignore` gap closure & compose reconciliation, (4) fresh-clone & safe pack/MIDX remediation for `af64e496`/`d8bdefdc`, (5) `develop`/`origin/develop` sync, (6) lint/typecheck/test/compose validation, and (7) scoped forward commits. | Sections 12, 13 |

### TECHNICAL INFERENCES

- The `38e66899` incident resulted from staging `GuardaMaterial`/i18n/recovery files on top of an already-populated `.git/index` left behind by the `03:06:03` `autostash` apply, rather than from malicious external tampering or silent file deletion.
- Because `origin/develop` (`38e66899`) references `Dockerfile.develop` and `9` untracked source/config modules while still holding `0947864d`, any clean checkout or CI deployment of `origin/develop` is currently non-functional until superseded by controlled forward commits.

### UNVERIFIED ASSUMPTIONS

- Remote GitHub state of `origin/develop` after `2026-12-16 18:10:25 +0700`, GitHub Actions run logs, VPS `../.env.develop` existence/isolation, and VPS/local Docker BuildKit caches could not be inspected under strict read-only prohibitions.
- Runtime build, Vitest, ESLint, and TypeScript compilation of the combined working tree remain unexecuted per safety invariants.

### RECOMMENDED ACTIONS

- Execute zero Git mutations, builds, or deployments until an operator authorizes the out-of-repo backup and sequential recovery procedure in Section 13.

---

## 2. Timeline of Git Events

### VERIFIED FACTS

Reconstructed directly from `.git/logs/HEAD`, `.git/logs/refs/heads/develop`, `.git/logs/refs/remotes/origin/develop`, `.git/COMMIT_EDITMSG`, `.git/FETCH_HEAD`, `.git/ORIG_HEAD`, `stash@{0}`, filesystem `LastWriteTime` metadata, and workspace audit reports (all timestamps `+0700` unless noted):

| Timestamp (`+0700`) | Epoch | Event / Artifact | Verified Details |
|---|---:|---|---|
| `2026-06-09 17:29:07` | — | Commit `659dc4b0` | Introduced blob `af64e496066f0fef3646ebc0087d2ad5dcd8811b` at both `apps/getxobelaeskola-web/src/components/staff/BoatsTab.tsx` and `src/components/staff/BoatsTab.tsx`. |
| `2026-06-17 00:40:24` | — | Commit `b4bbcd60` | Introduced blob `d8bdefdcf65b12d7706cb25cc0979e8a987f9c36` (`apps/getxobelaeskola-web/public/models/optimist-boat.glb`). |
| `2026-07-03 15:20:39` | — | `multi-pack-index` | `.git/objects/pack/multi-pack-index` (`151,108` B) written. |
| `2026-07-08 03:20:28` | `1783455628` | `stash@{2}` (`7f97fb5a`) | `WIP on develop: c1a0af0` (`Section3Adapts.tsx`). |
| `2026-07-30 20:02:58` – `2026-08-03 17:05:06` | — | Pack `pack-9fb8ac58...` | `.idx`/`.rev` (`2026-07-30 20:02:58`) and `.pack` (`2026-08-03 17:05:06`, `132,833,632` B) written containing both corrupt zlib streams (`af64e496...`, `d8bdefdc...`). |
| `2026-09-16 17:15:04` | `1789553704` | `stash@{1}` (`2def803e`) | `WIP on develop: 1ed98b7b` (`9` files). |
| `2026-11-27` – `2026-11-28` | — | Phase 10 & app compose | App `docker-compose*.yml` (`11-27 23:06–07`), `staging_bundle.tar.gz` (`11-27 23:10:15`), `9` `PHASE_10_*.md` reports (`11-28`). |
| `2026-12-06 17:03:40` | — | Commit `5ddd021f` | Created `docker-compose.develop.yml` (`76de5b24`, 7 private `build.args`) and `.github/workflows/deploy-develop.yml` (`7c2e3be4`). |
| `2026-12-06 19:42:36` | `1796560956` | Commit + push `67cd871e` | Local `develop` and `origin/develop` synced at `67cd871e`. |
| `2026-12-08` – `2026-12-15 16:46:53` | — | `17` upstream commits | `dae3bac9..d6f2028d` authored by `farida88121 <farida88121@gmail.com>` on `origin/develop`. |
| `2026-12-15 00:49` – `2026-12-16 01:38` | — | Local dev/security files | Created `36` untracked modules/layouts/tests (`FullIntlLayout.tsx`, `namespaces.ts`, `BlogThumbnail.tsx`, `newsletter/status/*`, `23` `layout.tsx`, `session-hint.ts`, `env-validation.*`, `oauth-redirect.*`, perf tests) and `FINAL_*` reports. |
| `2026-12-16 03:05:33` | `1797365133` | Local commit `eb9caae2` | Committed `GuardaMaterial.module.css` & `HeroSection.tsx` atop `67cd871e`, leaving `45` dirty tracked files uncommitted. |
| `2026-12-16 03:06:01` | `1797365161` | `pull --rebase --autostash` | Saved `45` dirty tracked files into `stash@{0}` (`fdd0cc69`); updated `FETCH_HEAD` and `refs/remotes/origin/develop` to `d6f2028d`. |
| `2026-12-16 03:06:02` | `1797365162` | Rebase onto `d6f2028d` | Created `4b07ecc66860229f66796f65f6070fdf75042ae2`; set `.git/ORIG_HEAD = eb9caae2`. |
| `2026-12-16 03:06:03` | `1797365163` | Autostash apply conflict | Cleanly merged & staged `43` files into `.git/index` (including `deploy-develop.yml` `691ef5b9` & pre-hardening `docker-compose.develop.yml` `0947864d`); conflicted (`UU`) on `next.config.mjs` & `Section1Hero.tsx`; retained `stash@{0}` (`fdd0cc69`) and `.git/AUTO_MERGE` (`50cded8a`). |
| `2026-12-16 03:06:07` | `1797365167` | Push `4b07ecc6` | `refs/remotes/origin/develop` updated `d6f2028d -> 4b07ecc6`. |
| `2026-12-16 03:24:27` – `03:54:36` | — | Post-rebase edits | Modified `courses/[slug]/page.tsx` (`03:24:27`), `instrumentation.ts` (`03:43:27`), `GuardaMaterial/*`, `messages/*`; wrote `FORENSIC_GIT_CONFLICT_INVESTIGATION.md` (`03:54:36`). |
| `2026-12-16 04:17:38` – `04:27:39` | — | `DEVELOP_RECOVERY_REPORT.md` | Resolved `next.config.mjs` (`eacfe0b9`), `Section1Hero.tsx` (`e43669d2`), and `layout.tsx` (`76b54dde`) on disk; `.git` ACL blocked `git add`, leaving index untouched (`40 M `, `3 MM`, `2 UU`). |
| `2026-12-16 04:57:29` – `05:06:35` | — | Docker hardening mission | Hardened `.dockerignore` (`1baf411d`), `Dockerfile.develop` (`180ad30e`, `??`), and `docker-compose.develop.yml` (`3b01d4fd`, removing 7 private `build.args`) on disk, deliberately leaving `.git/index` (`0947864d`) untouched (`MM`). Updated `GuardaMaterial/*` (`04:58:54`–`04:59:00`). Wrote `DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md` (`05:06:35`). |
| `2026-12-16 18:03:40` | — | `courses/page.tsx` edit | Modified `apps/getxobelaeskola-web/src/app/[locale]/courses/page.tsx` (`e6c16a1a`) on disk (`150 €` + `bautismo-windsurf`). |
| `2026-12-16 18:10:21` | `1797419421` | **Commit `38e66899`** | Committed `58` staged files (`43` pre-staged since `03:06:03` + `2` resolved `UU` + `13` newly staged `GuardaMaterial`/i18n/`servicios` files); cleared `.git/AUTO_MERGE`, updated `.git/index` (`941,173` B) & `.git/COMMIT_EDITMSG` (`107` B). |
| `2026-12-16 18:10:25` | `1797419425` | **Push `38e66899`** | `refs/remotes/origin/develop` updated `4b07ecc6 -> 38e66899` (`update by push`). |
| `2026-12-16 18:19:32` | — | Independent Docker Audit | `DEVELOP_DOCKER_SECURITY_INDEPENDENT_AUDIT.md` (`FAIL`) flagged `38e66899`. |

### TECHNICAL INFERENCES

- Every transition in `.git/logs/HEAD`, `.git/logs/refs/heads/develop`, and `.git/logs/refs/remotes/origin/develop` is continuous and linear; no rebases, force-pushes, or reflog expirations occurred after `03:06:07`.
- The 13-hour gap between `05:06:35` and `18:03:40` explains how the pre-existing `03:06:03` staged index (`0947864d` and `42` sibling entries) was overlooked when staging the `GuardaMaterial`/courses/recovery files prior to `18:10:21`.

### UNVERIFIED ASSUMPTIONS

- Whether the `18:10:21` `git add` + `git commit` + `git push` sequence was executed manually by a developer, via an IDE Git UI, or by another agent session cannot be determined solely from `.git` metadata (`Getxo Bela Eskola Repo <ibaitelexfree@gmail.com>`).

### RECOMMENDED ACTIONS

- Preserve `.git/logs/*`, `.git/ORIG_HEAD`, `.git/FETCH_HEAD`, `.git/COMMIT_EDITMSG`, and `refs/stash` intact inside an external `.git` backup before any future repository operation.

---

## 3. Commit 38e66899 Forensic Analysis

### VERIFIED FACTS

- **Commit Object (`git cat-file -p 38e6689916d4e4e5c49f27ada5dfe09f28add813`):**
  - `tree`: `2fccdcf94add1c102d9e9c9557e001a1494ab211`
  - `parent`: `4b07ecc66860229f66796f65f6070fdf75042ae2` (single parent; non-merge commit)
  - `author` / `committer`: `Getxo Bela Eskola Repo <ibaitelexfree@gmail.com> 1797419421 +0700` (`2026-12-16 18:10:21 +0700` / `11:10:21Z`)
  - `gpgsig` / Signature: **None**
  - Message: `feat(guarda-material,courses): update material storage page, shorten windsurf subtitles, fix 150 EUR price`
- **Diff Stat (`4b07ecc6..38e66899`):** `58 files changed, 4520 insertions(+), 1455 deletions(-)` (`56 M`, `2 A`, `0 D`, `0 R`).

#### Exact Provenance Breakdown of All `58` Files (`43` Pre-Staged Autostash + `2` `UU` Resolved + `13` `GuardaMaterial`/i18n)

1. **Group A — `38` Files Byte-for-Byte Identical to `stash@{0}` (`fdd0cc69`, `EXACT_STASH`)** *(all pre-staged since `03:06:03`; `37` match working tree, `1` differs from working tree)*:
   - `.github/workflows/deploy-develop.yml` (`M`, `4b:7c2e3be4` -> `38:691ef5b9`, `EXACT_STASH`, `MATCH_WT`)
   - `docker-compose.develop.yml` (`M`, `4b:76de5b24` -> `38:0947864d`, `EXACT_STASH`, **`DIFF_WT` vs `3b01d4fd`**)
   - `apps/getxobelaeskola-web/public/sw.js` (`M`, `4b:3fdd06ca` -> `38:a52d64b5`)
   - `apps/getxobelaeskola-web/src/app/[locale]/academy/layout.tsx` (`M`, `4b:eb1af733` -> `38:1a428266`)
   - `apps/getxobelaeskola-web/src/app/[locale]/admin/layout.tsx` (`M`, `4b:2c28dc51` -> `38:dca3e146`)
   - `apps/getxobelaeskola-web/src/app/[locale]/auth/forgot-password/ForgotPasswordClient.tsx` (`M`, `4b:5ecbf777` -> `38:a6bca2a6`)
   - `apps/getxobelaeskola-web/src/app/[locale]/auth/register-success/page.tsx` (`M`, `4b:d5fd50a8` -> `38:2ad0b3c6`)
   - `apps/getxobelaeskola-web/src/app/[locale]/page.tsx` (`M`, `4b:e5cd8ce1` -> `38:5e29e866`)
   - `apps/getxobelaeskola-web/src/app/[locale]/servicios/tienda/layout.tsx` (`M`, `4b:cc55bce8` -> `38:ded301ee`)
   - `apps/getxobelaeskola-web/src/app/[locale]/student/layout.tsx` (`M`, `4b:ca5d7b4e` -> `38:32b96953`)
   - `apps/getxobelaeskola-web/src/app/[locale]/tienda/layout.tsx` (`M`, `4b:cc55bce8` -> `38:ded301ee`)
   - `apps/getxobelaeskola-web/src/app/[locale]/unsubscribe/page.tsx` (`M`, `4b:7ac3b0d6` -> `38:672ef3af`)
   - `apps/getxobelaeskola-web/src/app/api/auth/callback/route.test.ts` (`M`, `4b:2186befc` -> `38:3bc747b9`)
   - `apps/getxobelaeskola-web/src/app/api/auth/callback/route.ts` (`M`, `4b:726761c2` -> `38:875404f9`)
   - `apps/getxobelaeskola-web/src/app/api/auth/logout/route.ts` (`M`, `4b:b6164e7b` -> `38:10ea127a`)
   - `apps/getxobelaeskola-web/src/app/api/certificates/verify/[hash]/route.ts` (`M`, `4b:17c15de2` -> `38:d33fdbcb`)
   - `apps/getxobelaeskola-web/src/app/api/notion/sync/route.ts` (`M`, `4b:fbf0d099` -> `38:5268a582`)
   - `apps/getxobelaeskola-web/src/components/auth/GoogleAuthButton.tsx` (`M`, `4b:1f2e5dae` -> `38:06cfeb95`)
   - `apps/getxobelaeskola-web/src/components/auth/LoginForm.tsx` (`M`, `4b:97e14295` -> `38:9515622e`)
   - `apps/getxobelaeskola-web/src/components/auth/RegisterForm.tsx` (`M`, `4b:3f28a137` -> `38:cb26b62f`)
   - `apps/getxobelaeskola-web/src/components/blobs/BlobCard.tsx` (`M`, `4b:fe1bcf37` -> `38:0eb309a7`)
   - `apps/getxobelaeskola-web/src/components/home-prototypes/ParchmentWrapper.tsx` (`M`, `4b:bd27c436` -> `38:029c6884`)
   - `apps/getxobelaeskola-web/src/components/home-prototypes/Section2Curved.tsx` (`M`, `4b:d51c2004` -> `38:9c70a4ca`)
   - `apps/getxobelaeskola-web/src/components/home-prototypes/Section3Curved.tsx` (`M`, `4b:bcf1c7ca` -> `38:4a119111`)
   - `apps/getxobelaeskola-web/src/components/home-prototypes/Section4To5BeigeExtension.tsx` (`M`, `4b:cce08d33` -> `38:413555e3`)
   - `apps/getxobelaeskola-web/src/components/layout/Footer.tsx` (`M`, `4b:a846a8a5` -> `38:ae0ac783`)
   - `apps/getxobelaeskola-web/src/components/layout/Navbar.tsx` (`M`, `4b:0a7a4616` -> `38:76c3672e`)
   - `apps/getxobelaeskola-web/src/components/sections/Blog/BlogCard.tsx` (`M`, `4b:38e7fcaf` -> `38:51573b3b`)
   - `apps/getxobelaeskola-web/src/components/sections/Blog/BlogSection.tsx` (`M`, `4b:3c9c1588` -> `38:941bc7d6`)
   - `apps/getxobelaeskola-web/src/components/sections/Reviews/Reviews.module.css` (`M`, `4b:af275dca` -> `38:fc857b3a`)
   - `apps/getxobelaeskola-web/src/components/sections/Section4Why.tsx` (`M`, `4b:afc03cfd` -> `38:bdfec6bc`)
   - `apps/getxobelaeskola-web/src/components/shared/CollaboratorsGrid.tsx` (`M`, `4b:3876d1ef` -> `38:e2855e59`)
   - `apps/getxobelaeskola-web/src/components/shared/Newsletter.tsx` (`M`, `4b:38dd1fab` -> `38:3d599857`)
   - `apps/getxobelaeskola-web/src/data/collaborators.json` (`M`, `4b:a5cbf2d0` -> `38:e78877a5`)
   - `apps/getxobelaeskola-web/src/lib/security/origin-resolver.ts` (`M`, `4b:81dba5a7` -> `38:1416c622`)
   - `apps/getxobelaeskola-web/src/lib/supabase/admin.ts` (`M`, `4b:98eb015d` -> `38:f1e1ec6c`)
   - `apps/getxobelaeskola-web/src/lib/supabase/client.ts` (`M`, `4b:eee0061f` -> `38:00251723`)
   - `apps/getxobelaeskola-web/src/lib/supabase/server.ts` (`M`, `4b:e3f7d25f` -> `38:78caf143`)

2. **Group B — `2` Pre-Staged Files Auto-Merged by `autostash` Apply at `03:06:03` (`MATCH_WT`):**
   - `apps/getxobelaeskola-web/src/lib/imageManifest.json` (`M`, `4b:2d73dab6`, `stash:bf38ccfe` -> `38:82cee4fa`)
   - `apps/getxobelaeskola-web/src/middleware.ts` (`M`, `4b:c1e6d962`, `stash:4f8ae901` -> `38:5cb47d47`)

3. **Group C — `3` Pre-Staged `autostash` Files Later Re-Staged on Disk (`MATCH_WT`):**
   - `apps/getxobelaeskola-web/src/app/[locale]/layout.tsx` (`M`, `4b:5d9cdde5`, `stash:40c01bdb` -> `38:76b54dde`, updated `04:17:38`)
   - `apps/getxobelaeskola-web/src/app/[locale]/courses/page.tsx` (`M`, `4b:a94aa7b3`, `stash:1c63beca` -> `38:e6c16a1a`, updated `18:03:40`)
   - `apps/getxobelaeskola-web/messages/es.json` (`M`, `4b:ca4c31a9`, `stash:5b28709a` -> `38:228b2d7d`, merged `autostash` `team_*` + `guarda_material`)
   *(Subtotal pre-staged `autostash` entries in Groups A + B + C = `38 + 2 + 3 = 43` files.)*

4. **Group D — `2` Resolved `UU` Conflict Files From `03:06:03`, Resolved at `04:17:38` and Staged Before `18:10:21` (`MATCH_WT`):**
   - `apps/getxobelaeskola-web/next.config.mjs` (`M`, `4b:1e44b78a`, `stash:ef219ceb` -> `38:eacfe0b9`)
   - `apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx` (`M`, `4b:3e2ae96f`, `stash:9b14878c` -> `38:e43669d2`)
   *(Subtotal `stash@{0}` provenance = `43 + 2 = 45` of `45` stashed files; `0` stashed files were omitted.)*

5. **Group E — `13` Newly Added/Modified `GuardaMaterial` & i18n Files Staged Before `18:10:21` (`MATCH_WT`):**
   - `apps/getxobelaeskola-web/messages/en.json` (`M`, `4b:ecb4622d` -> `38:55ee6568`)
   - `apps/getxobelaeskola-web/messages/eu.json` (`M`, `4b:ec23c868` -> `38:20583f61`)
   - `apps/getxobelaeskola-web/messages/fr.json` (`M`, `4b:e03dc2e9` -> `38:0de6f68c`)
   - `apps/getxobelaeskola-web/src/app/[locale]/servicios/material/page.tsx` (`M`, `4b:a5555ab3` -> `38:298ac780`)
   - `apps/getxobelaeskola-web/src/components/sections/GuardaMaterial/GuardaMaterial.module.css` (`M`, `4b:dbe375af` -> `38:3526e8fd`)
   - `apps/getxobelaeskola-web/src/components/sections/GuardaMaterial/GuardaMaterial.regressions.test.tsx` (`A`, `38:7ffec1bd`)
   - `apps/getxobelaeskola-web/src/components/sections/GuardaMaterial/GuardaMaterial.test.tsx` (`A`, `38:46d4cdc3`)
   - `apps/getxobelaeskola-web/src/components/sections/GuardaMaterial/components/ClosingCTA.tsx` (`M`, `4b:d4811ba5` -> `38:3dd462cf`)
   - `apps/getxobelaeskola-web/src/components/sections/GuardaMaterial/components/HeroSection.tsx` (`M`, `4b:4aa812cd` -> `38:ceee95f9`)
   - `apps/getxobelaeskola-web/src/components/sections/GuardaMaterial/components/MaterialCarousel.tsx` (`M`, `4b:9811c445` -> `38:b260c6aa`)
   - `apps/getxobelaeskola-web/src/components/sections/GuardaMaterial/components/PricingCard.tsx` (`M`, `4b:f4339000` -> `38:88012460`)
   - `apps/getxobelaeskola-web/src/components/sections/GuardaMaterial/components/ValueProps.tsx` (`M`, `4b:9214c9b9` -> `38:5a998434`)
   - `apps/getxobelaeskola-web/src/components/sections/GuardaMaterial/index.tsx` (`M`, `4b:cee2d088` -> `38:8f9e5acc`)

- **Broken Dependencies Published in `38e66899`:** `git ls-tree -r 38e66899` confirmed `38e66899` commits callers/configs that import or reference **`9` missing untracked files**: `Dockerfile.develop`, `src/lib/supabase/env-validation.{mjs,d.ts}`, `src/components/providers/FullIntlLayout.tsx`, `src/lib/i18n/namespaces.ts`, `src/lib/auth/oauth-redirect.ts`, `src/lib/auth/session-hint.ts`, `src/components/sections/Blog/BlogThumbnail.tsx`, and `src/app/api/newsletter/status/route.ts`.

### TECHNICAL INFERENCES

- The committer staged only the `2` `UU` files (`next.config.mjs`, `Section1Hero.tsx`), `3` updated recovery/course/i18n files, and the `13` `GuardaMaterial`/i18n files (`18` files total) into an index that already held `40` untouched staged `autostash` entries (`38` exact + `2` auto-merged), producing a `58`-file mixed commit without staging the `04:57:29` Docker hardening files (`docker-compose.develop.yml` remained `MM`, `.dockerignore` ` M`, `Dockerfile.develop` `??`) or the `9` required untracked modules.

### UNVERIFIED ASSUMPTIONS

- Whether the committer intended to exclude `courses/[slug]/page.tsx` (`03:24:27`) and `instrumentation.ts` (`03:43:27`) or simply overlooked all unstaged/untracked changes is not recorded in `.git`.

### RECOMMENDED ACTIONS

- Do **not** rewrite `origin/develop` (`38e66899`) with `git push --force` (shared branch with `farida88121`); supersede the broken/unhardened state with clean, scoped forward commits after completing backup and pack remediation.

---

## 4. Local vs Remote Branch Comparison

### VERIFIED FACTS

- **Symbolic `HEAD`:** `refs/heads/develop` -> `38e6689916d4e4e5c49f27ada5dfe09f28add813`.
- **Branch Divergence Check (`git rev-list --left-right --count develop...origin/develop`):** `0	0` (local `refs/heads/develop` and cached `refs/remotes/origin/develop` point to the exact same commit `38e6689916d4e4e5c49f27ada5dfe09f28add813`).
- **Linear Relationship to Baseline `4b07ecc6`:** `git merge-base 4b07ecc6 38e66899` = `4b07ecc6`; `git log 4b07ecc6..38e66899` = `1` commit (`38e66899`); `git log 38e66899..4b07ecc6` = `0` commits.
- **Complete `git show-ref` Inventory:**
  - `38e6689916d4e4e5c49f27ada5dfe09f28add813` — `refs/heads/develop` & `refs/remotes/origin/develop`
  - `43a0f726f39c528368d467b62af921c79f8bf206` — `refs/heads/fix/cron-security-and-reliability`
  - `48cc8949707d8445cc1dfdcf601123111bb16f8e` — `refs/remotes/origin/fix/cron-security-and-reliability`
  - `304371a60e23f302a8ac2255f53f8df7993f3f54` — `refs/heads/main`, `refs/remotes/origin/main`, `refs/remotes/origin/HEAD`
  - `10a494a0f812114ee8b57628184a0541e96f5cb9` — `refs/remotes/origin/production`
  - `bebbc21376f169ab200879067da5c7bf04208d39` — `refs/remotes/origin/feature/clawde-rental-filter-scroll-fix`
  - `02e3440079a2f7392eafee1cf69ab2dbed70f925` — `refs/remotes/origin/feature/clawde-section4-wave-tip-w-mobile`
  - `fdd0cc6900d77714e43facb309d4fa2bb76ce6fb` — `refs/stash` (`stash@{0}`; plus `stash@{1}` `2def803e`, `stash@{2}` `7f97fb5a`)
  - `24` tags (`mc-v1`, `mc-v5`–`mc-v11`, `mc-v13`–`mc-v15`, `mc-v18`, `mc-v20`–`mc-v23`, `mc-v123`–`mc-v124`, `mc-v153`–`mc-v158`).

### TECHNICAL INFERENCES

- Local `develop` and cached `origin/develop` have **zero commit-graph divergence**; the critical divergence is exclusively **between `HEAD`/`origin/develop` (`38e66899`) and the local working tree (`4 M` + `55 ??`)**.

### UNVERIFIED ASSUMPTIONS

- Because `git fetch` is strictly prohibited, any commits pushed to GitHub `origin/develop` **after** `2026-12-16 18:10:25 +0700` are unobservable locally.

### RECOMMENDED ACTIONS

- Before committing or pushing future recovery changes, run `git -C "c:\Users\User\Desktop\agenc-ia" fetch origin develop` (only after completing the Step 1 external backup) to verify whether `origin/develop` moved past `38e66899`.

---

## 5. Staged vs Unstaged Change Inventory

### VERIFIED FACTS

- **Staged Index State:**
  - `git diff --cached --name-status` / `--stat`: **Empty (`0` staged entries)**.
  - `git ls-files -u`: **Empty (`0` unmerged entries)**; `.git/AUTO_MERGE` and `.git/index.lock` are absent; `.git/index` is `941,173` bytes (`2026-12-16 18:10:21`).
- **Status Counts (`git status`):**
  - `git status --short --branch` (default `-unormal`): **`59` lines** (`## develop...origin/develop` + `4 M` + `54 ??`, collapsing `apps/getxobelaeskola-web/src/app/api/newsletter/status/` into 1 directory line).
  - `git status --porcelain -uall`: **`59` file entries** (`4 M` + **`55` individual `??` files**).

#### Unstaged Modified Tracked Files (`4` ` M` Entries)

| File Path | Diff vs `38e66899` | `HEAD` Blob | Disk Blob (`hash-object`) | Size (B) | Mtime (`+0700`) | Domain |
|---|---|---|---|---:|---|---|
| `.dockerignore` | `+77 / -2` (`78` lines on disk) | `eea5188b` (`10` L) | `1baf411d861ff3d5d57acfcc87c0247061a803c5` | `1,095` | `2026-12-16 04:57:29` | Docker hardening |
| `docker-compose.develop.yml` | `+2 / -8` (`45` lines on disk) | `0947864d` (`52` L) | `3b01d4fd332447fda262133592a0c2fe7bbee576` | `2,101` | `2026-12-16 04:57:29` | Docker hardening |
| `apps/getxobelaeskola-web/src/app/[locale]/courses/[slug]/page.tsx` | `+16 / -1` (`498` lines) | `644265df` | `6a8168ed1c1fe5ddfc9da11d5ebbe922907f3c7a` | `29,135` | `2026-12-16 03:24:27` | Courses (`150 €` + `bautismo-windsurf`) |
| `apps/getxobelaeskola-web/src/instrumentation.ts` | `+6 / -3` (`8` lines) | `bfef39cc` | `84c539a6ea37b3be91cfb7a9b335afbf2b46a928` | `214` | `2026-12-16 03:43:27` | Next.js Edge-safe `dns` import |

#### Untracked Files (`55` `??` Entries via `-uall`: `11` Root + `44` App)

- **Repo Root (`11`):**
  - `Dockerfile.develop` (`3,647` B, `180ad30e43fa7a550ea28a3c4061581ddd987edb`, `2026-12-16 04:57:29`) — Docker hardening.
  - `DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md` (`30,557` B, `2026-12-16 05:06:35`) — Docker audit deliverable.
  - `9` Phase 10 reports (`2026-11-28`): `PHASE_10_10_FINAL_FORENSIC_AUDIT.md`, `PHASE_10_11_FINAL_DEPLOYMENT_BLOCKERS.md`, `PHASE_10_12_PRODUCTION_DEPLOYMENT_REPORT.md`, `PHASE_10_12_1_SUPABASE_SECURITY_REMEDIATION.md`, `PHASE_10_12_2_FINAL_PRIVILEGE_VALIDATION.md`, `PHASE_10_12_3_FINAL_WEEKLY_PRIVILEGE_AUDIT.md`, `PHASE_10_13_PRE_BUILD_AUDIT.md`, `PHASE_10_13_1_BUILD_READINESS_REPORT.md`, `PHASE_10_14_GATE_C_BUILD_REPORT.md`.
- **`apps/getxobelaeskola-web/` (`44`):**
  - `2` pre-existing non-develop compose files (`2026-11-27`): `docker-compose.yml` (`772ae6a0`), `docker-compose.staging.yml` (`bc1646bc`).
  - `6` forensic/audit reports (`2026-12-15/16`): `FINAL_SECURITY_PERFORMANCE_CLOSURE.md`, `FINAL_DEVELOP_READINESS_AUDIT.md`, `FINAL_OPERATIONAL_READINESS_REPORT.md`, `FORENSIC_GIT_CONFLICT_INVESTIGATION.md`, `DEVELOP_RECOVERY_REPORT.md`, `DEVELOP_DOCKER_SECURITY_INDEPENDENT_AUDIT.md`.
  - `3` Supabase isolation files: `src/lib/supabase/env-validation.mjs` (`14,722` B), `env-validation.d.ts` (`1,776` B), `env-validation.test.ts` (`35,216` B).
  - `3` Auth/OAuth/session files: `src/lib/auth/oauth-redirect.ts` (`9,680` B), `oauth-redirect.test.ts` (`34,481` B), `src/lib/auth/session-hint.ts` (`766` B).
  - `7` Next.js i18n/blog/newsletter/perf files: `src/components/providers/FullIntlLayout.tsx`, `src/lib/i18n/namespaces.ts`, `src/components/sections/Blog/BlogThumbnail.tsx`, `src/app/api/newsletter/status/route.ts`, `src/app/api/newsletter/status/route.test.ts`, `src/lib/homepage-perf-regressions.test.ts`, `src/lib/asset-cache-policy.test.ts`.
  - `23` route-scoped `FullIntlLayout` wrappers (`285` B each): `src/app/[locale]/{auth,club,contact,contacto,cookies,courses,experiences,glosario,home-1,home-2,home-3,home-4,home-10,home-11,home-12,home-13,instructor,rental,servicios,staff,tools,verify,wind-lab}/layout.tsx`.

*(Reconciliation note on prior agent drafts: Agent 1's Group A header stated `36` while listing `38` files; Agent 2's Category 4 prose wrote `2 standalone .test.ts` where `3` test files exist inside that 30-file group; Agent 5's Tier 1 header wrote `8` then corrected to `9` including `env-validation.d.ts`. All final counts above are reconciled and exact: `4 M + 55 ?? = 59` files.)*

#### Important Ignored Files (`git ls-files --others --ignored --exclude-standard` — Zero Secrets Printed)

- **Real secret-bearing `.env*` files:** `.env.local` (`5,379` B), `apps/getxobelaeskola-web/.env.local` (`5,441` B), `apps/mana-congelados/.env.local` (`1,317` B), `packages/ai-orchestrator/antigravity-core/orchestration/.env` (`346` B).
- **Accidentally ignored non-secret template:** `apps/getxobelaeskola-web/.env.production.example` (`871` B, ignored by `.gitignore` `.env.*`).
- **Credentials, SQLite DBs & Archives:** `orchestration/.credentials`, `orchestration/v3_orchestration.sqlite*` (`749,568` B / `32,768` B / `0` B), `.n8n_local/.n8n/database.sqlite*`, `backups/antigravity_backup/mission-control.db`, `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`176,271,360` B / `168.11 MiB`, `2026-11-27 23:10:15`).
- **Other ignored tooling/logs:** `infra/`, `.agents/`, `scratch/`, `logs/`, `*.log`, `apps/getxobelaeskola-web/add_hosts.ps1`, `clean_hosts.ps1`.

### TECHNICAL INFERENCES

- `git status --short --branch` (`59` lines) differs from `git status -uall` (`60` lines) solely because `src/app/api/newsletter/status/` is an untracked directory containing `2` files (`route.ts` and `route.test.ts`).
- None of the `4 M` + `55 ??` entries were lost by `38e66899`; they simply remained unstaged/untracked on disk.

### UNVERIFIED ASSUMPTIONS

- Secret contents of ignored `.env.local` / `.env` files and `staging_bundle.tar.gz` were not opened or extracted per read-only and secret-redaction rules.

### RECOMMENDED ACTIONS

- Never run `git add -A`, `git checkout -- .`, `git reset --hard`, or `git clean -fd(x)`; stage only scoped explicit paths in logical batches after completing external backup (Section 13).

---

## 6. docker-compose.develop.yml Three-Version Comparison

### VERIFIED FACTS

Read-only inspection across `git log -p -- docker-compose.develop.yml`, `stash@{0..2}`, all `24` unreachable blobs, `253` unreachable trees, `46` unreachable commits, and the working tree proves that **no earlier hardened version exists anywhere in `.git/objects/`**. The only three distinct versions are:

| Attribute | **(v1) Original Baseline: `5ddd021f` & `4b07ecc6` (`76de5b24`, 47 L)** | **(v2) Previously Staged Index (`03:06:03–18:10:21`), `stash@{0}`, `.git/AUTO_MERGE` (`50cded8a`), & Committed `38e66899` (`0947864d`, 52 L)** | **(v3) Current Working Tree (`c:\Users\User\Desktop\agenc-ia\docker-compose.develop.yml`, `3b01d4fd`, 45 L, mtime `04:57:29`)** |
|---|---|---|---|
| **`build.dockerfile`** | `Dockerfile` | `Dockerfile.develop` | `Dockerfile.develop` |
| **Total `build.args`** | **`11`** args | **`12`** args | **`5`** args |
| **`APP_ENV` (`build.args`)** | Absent | `APP_ENV: develop` | `APP_ENV: develop` |
| **`NEXT_PUBLIC_SUPABASE_URL`** | `${NEXT_PUBLIC_SUPABASE_URL}` | `${NEXT_PUBLIC_SUPABASE_URL:?NEXT_PUBLIC_SUPABASE_URL must be set and non-empty in .env.develop}` | Same `:?` assertion |
| **`NEXT_PUBLIC_SUPABASE_ANON_KEY`** | `${NEXT_PUBLIC_SUPABASE_ANON_KEY}` | `${NEXT_PUBLIC_SUPABASE_ANON_KEY:?NEXT_PUBLIC_SUPABASE_ANON_KEY must be set and non-empty in .env.develop}` | Same `:?` assertion |
| **`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`** | `${NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY}` | `${NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY}` | `${NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:-}` |
| **`NEXT_PUBLIC_APP_URL`** | `https://develop.controlmanager.cloud` (hardcoded) | `${NEXT_PUBLIC_APP_URL:?NEXT_PUBLIC_APP_URL must be set and non-empty in .env.develop}` | Same `:?` assertion |
| **7 Private `build.args`** | **ALL 7 PRESENT** | **ALL 7 PRESENT** | **ALL 7 REMOVED (`0` present)** |
| **Traefik `getxo-dev-compress`** | Absent | Added (`compress=true`, `excludedcontenttypes=video/mp4,video/webm,image/webp,image/avif`) | Identical to `0947864d` |
| **`env_file` / `environment`** | `- .env`; static `NEXT_PUBLIC_APP_URL` | `- .env`; adds `APP_ENV=develop`, `NEXT_PUBLIC_APP_ENV=develop`, `:?` `NEXT_PUBLIC_APP_URL` | Identical to `0947864d` |

#### Variable Names of the Seven Private / Runtime-Only `build.args` (Present in `76de5b24` & `0947864d`; Removed in Working-Tree `3b01d4fd`)

1. `SUPABASE_SERVICE_ROLE_KEY`
2. `STRIPE_SECRET_KEY`
3. `GOOGLE_CALENDAR_ID`
4. `GOOGLE_SERVICE_ACCOUNT_EMAIL`
5. `GOOGLE_PRIVATE_KEY`
6. `STRIPE_WEBHOOK_SECRET`
7. `RESEND_API_KEY`

*(Note: Zero hardcoded secret literals exist in any of the three `docker-compose.develop.yml` versions; all entries use `${VAR}` substitution.)*

### TECHNICAL INFERENCES

- Because the previously staged index (`03:06:03–18:10:21`), `stash@{0}` (`fdd0cc69`), `.git/AUTO_MERGE` (`50cded8a`), and `38e66899` all contain the exact same blob `0947864d`, `38e66899` did **not** discard a staged hardened version—the hardened `3b01d4fd` version (`04:57:29`) was intentionally left unstaged on disk during the hardening session and never staged before `38e66899` ran.

### UNVERIFIED ASSUMPTIONS

- Schema validation (`docker compose -f docker-compose.develop.yml config`) of `3b01d4fd` has not been executed under read-only constraints.

### RECOMMENDED ACTIONS

- Stage and commit `docker-compose.develop.yml` (`3b01d4fd`), `Dockerfile.develop` (`180ad30e`), and updated `.dockerignore` together in a dedicated future commit to supersede `0947864d` on `origin/develop`.

---

## 7. Git Object Integrity Investigation

### VERIFIED FACTS

1. **First Corrupt Packed Object — `af64e496066f0fef3646ebc0087d2ad5dcd8811b` (`BoatsTab.tsx`):**
   - **Location:** Absent as a loose object (`.git/objects/af/64e496...` does not exist). Present only inside `.git/objects/pack/pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` (`.idx` offset `121595685`, CRC32 `4ebe7e34`).
   - **Metadata & Non-Delta Status:** `git cat-file -t` = `blob`, `-s` = `30010` bytes, `deltabase` = `0000...` (non-delta object; zero other objects in the pack depend on it as a delta base).
   - **Reproducible Corruption:** `git cat-file -p af64e496066f0fef3646ebc0087d2ad5dcd8811b` deterministically fails (`EXIT=128`): `error: inflate: data stream error (incorrect data check)`.
   - **Reachability Across Index & Both Paths:** Referenced at **two** paths (`apps/getxobelaeskola-web/src/components/staff/BoatsTab.tsx` and legacy root `src/components/staff/BoatsTab.tsx`) in `.git/index`, `HEAD` (`38e66899`), `4b07ecc6`, `develop`, `origin/develop`, `main`, `origin/main`, `origin/production`, `fix/cron-security-and-reliability` (local & remote), both `origin/feature/clawde-*` branches, and `stash@{0..2}`. Introduced by commit `659dc4b0` (`2026-06-09`).
   - **Working-Tree SHA-1 Match (Both Paths Intact):** Read-only `git hash-object` (no `-w`) on both working-tree files returns **`af64e496066f0fef3646ebc0087d2ad5dcd8811b`**:
     - `c:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web\src\components\staff\BoatsTab.tsx` (`30,010` B, `547` lines, SHA-256 `12061FBCE738...C8B1EE4F`, intact React/TS file)
     - `c:\Users\User\Desktop\agenc-ia\src\components\staff\BoatsTab.tsx` (`30,010` B, `547` lines, byte-identical SHA-256)

2. **Second Corrupt Packed Object Discovered — `d8bdefdcf65b12d7706cb25cc0979e8a987f9c36` (`optimist-boat.glb`):**
   - **Location:** Absent as a loose object. Present only inside the **same** packfile `.git/objects/pack/pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` (offset `42262548`, CRC32 `99de0a4f`).
   - **Metadata & Non-Delta Status:** `blob`, `22,186,976` bytes, non-delta (`deltabase` = `0000...`, zero dependents).
   - **Reproducible Corruption:** `git cat-file -p d8bdefdcf65b12d7706cb25cc0979e8a987f9c36` fails (`EXIT=128`): `error: inflate: data stream error (incorrect data check)`.
   - **Reachability & Working-Tree SHA-1 Match:** Present in `.git/index`, `HEAD` (`38e66899`), `4b07ecc6`, all branches above, and `stash@{0..2}` (introduced in `b4bbcd60`, `2026-06-17`). Read-only `git hash-object` (no `-w`) on `c:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web\public\models\optimist-boat.glb` (`22,186,976` B, valid `glTF` v2 header) returns **`d8bdefdcf65b12d7706cb25cc0979e8a987f9c36`**.

3. **Repository-Wide Pack, Index & `multi-pack-index` Findings:**
   - `git fsck --full --no-progress` (`EXIT=4`) reports **only** these 2 corrupt objects (plus `24` normal dangling objects: `20` commits, `4` trees; `0` missing objects or corrupt loose objects).
   - `24` of `25` packfiles pass `git verify-pack`; only `pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` (`3,628` objects) fails (`EXIT=1`). Its trailing 20-byte pack checksum matches its file body (`PACK_CHECKSUM_MATCH=True`), while `.idx`/`.rev` timestamps (`2026-07-30 20:02:58`) precede `.pack` (`2026-08-03 17:05:06`).
   - `.git/objects/pack/multi-pack-index` (`151,108` B, `2026-07-03`) is present; `git multi-pack-index verify` and `git commit-graph verify` exit `0`.
   - `git status`, `git diff`, `git show --stat 38e66899`, and `git diff 4b07ecc6 38e66899` succeed (`EXIT=0`); `git log -p` touching `659dc4b0` or `b4bbcd60`, `git fsck`, `git verify-pack`, `git repack`, `git gc`, and `git clone --local` fail (`EXIT=128`/`4`/`1`).

### TECHNICAL INFERENCES

- **Exact Local Recovery Guarantee:** Because working-tree `BoatsTab.tsx` and `optimist-boat.glb` match the exact SHA-1 hashes of `af64e496...` and `d8bdefdc...`, zero file content was lost.
- **Critical `multi-pack-index` & Pack Hygiene Implication:** Writing loose objects alone (`git hash-object -w`) makes `cat-file` readable via loose-object lookup, **but does NOT repair `pack-9fb8ac58...` or satisfy `git verify-pack` / pack-level `git fsck`** alongside the existing `25` packs and `multi-pack-index`. Clean recovery requires either replacing the damaged pack/MIDX from a verified intact `origin` clone or unpacking the `3,626` valid objects from `pack-9fb8ac58...` on a backed-up test copy alongside the two restored loose objects and rebuilding packs/MIDX.

### UNVERIFIED ASSUMPTIONS & DOCUMENTED LIMITATIONS

- **`git verify-pack` Truncation Limitation:** `git verify-pack` aborted on the first corrupt entry (`offset 42262548`, `d8bdefdc...`), so it did not individually verify offsets `> 42262548`; however, `git fsck --full` scanned the full pack (finding `af64e496...` at `offset 121595685`) and reported no other corrupt objects.
- **Remote `origin` Object Health:** Prohibited network operations prevent verifying whether GitHub `origin` holds intact copies of `af64e496...` and `d8bdefdc...`.
- **GLB Internal Mesh:** Only the `glTF` v2 header/length and SHA-1 match were checked; no 3D parser was executed.

### RECOMMENDED ACTIONS

- Preserve all three intact disk files (`apps/getxobelaeskola-web/src/components/staff/BoatsTab.tsx`, `src/components/staff/BoatsTab.tsx`, `apps/getxobelaeskola-web/public/models/optimist-boat.glb`) and `.git/` in an external backup first; then execute Step 4 of Section 13 (test fresh remote clone, repair/replace `pack-9fb8ac58...` and `multi-pack-index` on a verified copy, and require `git fsck --full --no-progress` exit `0`).

---

## 8. Docker Security Exposure Assessment

### VERIFIED FACTS

- **Current `origin/develop` (`38e66899`) State:** Publishes unhardened `docker-compose.develop.yml` (`0947864d`, carrying all 7 private `build.args`), unhardened 10-line `.dockerignore` (`eea5188b`, ignoring `.env.local` only at root, not `.env`, `**/.env*`, keys, or archives), and `.github/workflows/deploy-develop.yml` (`691ef5b9`).
- **CI Checkout Failure of `38e66899`:** `.github/workflows/deploy-develop.yml` (`691ef5b9`, `set -e`, lines 131 & 133) runs `./apps/getxobelaeskola-web/src/lib/supabase/env-validation.mjs` **before** line 137 (`docker compose -p getxo-develop -f docker-compose.develop.yml up -d --build web-develop`). Because `38e66899` omits both `env-validation.mjs` and `Dockerfile.develop`, a clean CI checkout of `origin/develop` **aborts prior to `docker compose build`**.
- **Version Executed by Next Run:**
  - **Remote CI checkout (`origin/develop` `38e66899`):** Uses `0947864d` + `eea5188b` + `691ef5b9` and **fails before build** on missing `env-validation.mjs` / `Dockerfile.develop`.
  - **Local `docker compose -f docker-compose.develop.yml ...` from working tree:** Uses hardened `3b01d4fd` (`0` private `build.args`), hardened `Dockerfile.develop` (`180ad30e`), and working-tree `.dockerignore` (`1baf411d`).
- **Remaining Working-Tree `.dockerignore` (`1baf411d`) Gaps & `Dockerfile.develop` Layering:**
  - `apps/getxobelaeskola-web/staging_bundle.tar.gz` (`176,271,360` B, containing `./.env.local` per `DEVELOP_DOCKER_SECURITY_INDEPENDENT_AUDIT.md`) and `orchestration/v3_orchestration.sqlite*` (`-shm`, `-wal`) are **NOT excluded** by `1baf411d`. Tracked legacy `apps/getxobelaeskola-web/public/robots.txt.bak` and `public/PLANES DE IMPLEMENTACION/` (`21` files) also remain in build context.
  - `Dockerfile.develop` line 18 runs `COPY . .` **before** line 38 `rm -f .env*`. Consequently, any unignored `.env*` file or `staging_bundle.tar.gz` sent in the build context is **persisted in the `builder` stage's `COPY . .` layer and BuildKit cache** even though `rm -f` unlinks `.env*` in a subsequent layer (and does not remove `staging_bundle.tar.gz` at all).

#### Mandatory Four-Tier Exposure Distinction

| Tier | Exposure Vector | `38e66899` (`origin/develop`) | Working Tree (Hardened) | Prior `develop` (`5ddd021f`..`4b07ecc6`) & `production` (`10a494a0`) |
|---|---|---|---|---|
| **1. Publishing variable names** | `ARG` / `${VAR}` references in committed YAML/Dockerfile | **YES** (`0947864d` + `Dockerfile` `5c2a6be1`) | **NO** in `3b01d4fd` & `180ad30e`; **YES** in untouched root `Dockerfile` / `docker-compose.yml` | **YES** (`76de5b24`, `ca064e28`, `5c2a6be1`) |
| **2. Publishing actual secret values** | Hardcoded literals in committed YAML/Dockerfile/scripts | **NO** for the 7 Docker `.env*` secrets | **NO** for the 7 Docker `.env*` secrets | **NO** for the 7 Docker `.env*` secrets *(separate hardcoded fallback literals exist in 3 app API routes — Section 11)* |
| **3. Sending actual secrets to a Docker build daemon** | Transmitting values via `build.args` or unignored context | **NO for `38e66899` itself** (aborts before `docker compose build`) | **0 private `build.args`**, **BUT YES locally via `COPY . .`** while `staging_bundle.tar.gz` (`./.env.local`) remains unignored | **HIGH LIKELIHOOD on VPS** (`76de5b24`/`ca064e28` actively passed 7 `build.args`, and `eea5188b` only ignored root `.env.local`) |
| **4. Persisting actual secrets in image layers / metadata** | `ARG`/`ENV`/`COPY` in `builder` layers, BuildKit cache, `docker history`, or `runner` | **NO for `38e66899`** (build fails prior to layer creation) | **NO** in `Dockerfile.develop` `ARG`/`ENV`; local `staging_bundle.tar.gz` stops in `builder` (`runner` copies only standalone/public/static/messages) | **YES in VPS `builder` stage layers, BuildKit cache, & `builder` `docker history`** via `Dockerfile` `ARG`/`ENV` L24–45 (`runner` starts fresh; `0` `NEXT_PUBLIC_*` private refs in client bundles) |

### TECHNICAL INFERENCES

- Pushing `38e66899` broke CI before Docker build execution, so **`38e66899` itself did not cause a new Docker secret build leak**, whereas prior automated builds from `5ddd021f`..`4b07ecc6` (`2026-12-06`–`2026-12-16`) and `production` (`10a494a0`) likely persisted the 7 `build.args` inside VPS `builder` layers/BuildKit cache.

### UNVERIFIED ASSUMPTIONS

- GitHub Actions logs for `deploy-develop.yml`, VPS `../.env.develop` existence vs `../.env.production` fallback under old `7c2e3be4`, and VPS/local `docker history` / BuildKit caches were not observed.

### RECOMMENDED ACTIONS

- Do **not** deploy `origin/develop` (`38e66899`); close `.dockerignore` gaps (`**/*.tar.gz`, `**/*.sqlite*`, `**/*.db*`, `orchestration/`, `**/.agent*`, `**/.git`, `public/robots.txt.bak`, `public/PLANES DE IMPLEMENTACION/`, and `scripts/*` syntax), relocate `staging_bundle.tar.gz` out of the repo after backup, and prune VPS BuildKit cache (`docker builder prune -af`) after reconciliation.

---

## 9. Workspace Preservation Inventory

### VERIFIED FACTS

All **`59` uncommitted file entries** (`4 M` + `55 ??` under `-uall`) plus key ignored files differ from or are absent in `HEAD` (`38e66899`) and `origin/develop`, with **zero conflict markers** (`<<<<<<<`, `=======`, `>>>>>>>`) across modified and core untracked files:

1. **Docker Security Hardening (`5` entries):** `.dockerignore` (` M`, `1baf411d`), `docker-compose.develop.yml` (` M`, `3b01d4fd`), `Dockerfile.develop` (`??`, `180ad30e`), `apps/getxobelaeskola-web/docker-compose.yml` (`??`, `772ae6a0`, standalone app prod compose), `apps/getxobelaeskola-web/docker-compose.staging.yml` (`??`, `bc1646bc`, standalone app staging compose).
2. **Next.js Application Changes (`29` entries):**
   - `2` ` M`: `src/app/[locale]/courses/[slug]/page.tsx` (`150 €` + `bautismo-windsurf` companion to `HEAD:courses/page.tsx`), `src/instrumentation.ts` (Edge-safe dynamic `dns` import).
   - `4` `??` core modules imported/fetched by `38e66899`: `FullIntlLayout.tsx`, `src/lib/i18n/namespaces.ts`, `BlogThumbnail.tsx`, `src/app/api/newsletter/status/route.ts`.
   - `23` `??` route `layout.tsx` wrappers (`285` B each, wrapping routes in `FullIntlLayout` because `HEAD:[locale]/layout.tsx` trims root messages to `SHELL_NAMESPACES`).
3. **Supabase Isolation (`3` entries):** `src/lib/supabase/env-validation.{mjs,d.ts,test.ts}` (`??`; `env-validation.mjs` is directly imported by `38e66899` CI/Next/Supabase callers; `supabase/` dirs are clean).
4. **Authentication & OAuth (`3` entries):** `src/lib/auth/oauth-redirect.{ts,test.ts}` (`??`) and `src/lib/auth/session-hint.ts` (`??`) — both source files directly imported by `38e66899`.
5. **CI/CD & Config (`HEAD` clean + ignored):** `.github/workflows/deploy-develop.yml`, `deploy-getxobelaeskola.yml`, `next.config.mjs`, `vercel.json`, `vitest.config.ts` are clean in `HEAD`; ignored `.env.local`, `apps/getxobelaeskola-web/.env.local`, `apps/getxobelaeskola-web/.env.production.example`, `apps/mana-congelados/.env.local`, and `orchestration/.env` exist on disk.
6. **Tests (`5` `??` suites):** `env-validation.test.ts`, `oauth-redirect.test.ts`, `asset-cache-policy.test.ts`, `homepage-perf-regressions.test.ts`, and `api/newsletter/status/route.test.ts`. *(Note: `3` of these test files belong to the Next.js/API/perf group alongside `2` security/auth test suites = `5` total untracked test files.)*
7. **Audit Reports, Stashes & Ignored Bundles (`16` `??` `.md` reports + `3` stashes + ignored):** `DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md` + `9` `PHASE_10_*.md` at root; `6` audit/forensic/recovery `.md` reports under `apps/getxobelaeskola-web/`; `stash@{0..2}`; and `staging_bundle.tar.gz` (`168.11 MiB`, ignored).

#### Exact Preservation Priority Tiers (Tier 1–4)

- **Tier 1 — CRITICAL (Must Preserve Externally Before ANY Git Operation):**
  - `9` untracked `HEAD`-referenced modules (`Dockerfile.develop`, `env-validation.mjs`, `env-validation.d.ts`, `oauth-redirect.ts`, `session-hint.ts`, `FullIntlLayout.tsx`, `namespaces.ts`, `BlogThumbnail.tsx`, `api/newsletter/status/route.ts`).
  - `2` hardened modified Docker files (`.dockerignore`, `docker-compose.develop.yml`).
  - `3` intact working-tree files matching the 2 corrupt packed blobs (`apps/getxobelaeskola-web/src/components/staff/BoatsTab.tsx`, `src/components/staff/BoatsTab.tsx`, `apps/getxobelaeskola-web/public/models/optimist-boat.glb`).
  - `4` ignored secret `.env*` files (`.env.local`, `apps/getxobelaeskola-web/.env.local`, `apps/mana-congelados/.env.local`, `orchestration/.env`).
- **Tier 2 — HIGH:** `2` unstaged app fixes (`courses/[slug]/page.tsx`, `instrumentation.ts`), `23` `[locale]/*/layout.tsx` wrappers, and `5` regression test suites.
- **Tier 3 — MEDIUM:** `2` app-local compose files (`apps/getxobelaeskola-web/docker-compose*.yml`), `.env.production.example`, `16` audit/Phase-10 `.md` reports (keep separate from code commits), and `stash@{0..2}` (retain until Step 6 passes).
- **Tier 4 — LOW / EPHEMERAL:** `staging_bundle.tar.gz` (relocate out of Docker build context after backup) and ignored logs/caches (`*.log`, `.next/`, `scratch/`, `.agents/`).

### TECHNICAL INFERENCES

- `38e66899` left `origin/develop` broken specifically because Tier 1's `9` untracked dependencies and Tier 2's `2` unstaged app fixes remained on disk. Meanwhile, `15` other `[locale]` subdirectories have no `layout.tsx` (`about`, `blog`, `privacy`, etc.) and should not be altered without verifying whether they use client-side `useTranslations()`.

### UNVERIFIED ASSUMPTIONS

- Whether any of the `15` `[locale]` subdirectories without a `layout.tsx` require `FullIntlLayout` at runtime, and whether the team intends to archive or delete the `2026-11-27/28` app-local compose and Phase-10 report files, remain unverified.

### RECOMMENDED ACTIONS

- Snapshot all Tier 1–3 files and `.git/` to an external backup directory first, then stage and commit code/test/Docker changes in scoped explicit batches (`git add -- <paths>`), never `git add -A`.

---

## 10. Potential Data Loss Assessment

### VERIFIED FACTS

- **Reflogs (`HEAD`, `develop`, `origin/develop`):** Complete unbroken transition history (`67cd871e` -> `eb9caae2` -> `4b07ecc6` -> `38e66899`).
- **`stash@{0}` (`fdd0cc69`, `45` files) vs `38e66899` vs Working Tree:**
  - `37` of `45` files are byte-for-byte identical across `stash@{0}`, `38e66899`, and the working tree.
  - `1` file (`docker-compose.develop.yml`) matches `stash@{0}` (`0947864d`) in `38e66899`, while hardened `3b01d4fd` (`04:57:29`) is intact on disk.
  - `7` files differ between `stash@{0}` and `38e66899` (`next.config.mjs`, `Section1Hero.tsx`, `layout.tsx`, `courses/page.tsx`, `es.json`, `middleware.ts`, `imageManifest.json`), and **all `7` match the current working tree byte-for-byte**.
- **Upstream Diff Proof on `imageManifest.json` & `courses/page.tsx`:**
  - Direct `git diff 67cd871e 4b07ecc6 -- apps/getxobelaeskola-web/src/lib/imageManifest.json` proves the `17` line removals vs `stash@{0}` (such as `/images/alquiler-j80-sin-patron.jpg` and `/images/tarpoon-patron.jpg`) were **upstream `67cd871e..d6f2028d` changes**, not data dropped by `autostash` or `38e66899`.
  - Direct `git diff 67cd871e 4b07ecc6 -- apps/getxobelaeskola-web/src/app/[locale]/courses/page.tsx` proves the `9` line removals vs `stash@{0}` were upstream image URL updates (`67cd871e..d6f2028d`), while `38e66899` retained `stash@{0}`'s `<Suspense>` wrapper and added `150 €` + `bautismo-windsurf` (`45 €`).
- **`stash@{1}` & `stash@{2}`:** Historical stashes from `2026-09-16` (`2def803e`, `9` files) and `2026-07-08` (`7f97fb5a`, `1` file), predating `2026-12` by 3–5 months.
- **All `46` Unreachable Commits (`git fsck --unreachable --no-progress`):** Inspected via `git show -s --format="%ci %H %s"`; the newest unreachable commits date from `2026-11-09` (`85908e13`, `94481d57`) and `2026-11-04` (`7ed3b3f5`, `cec89dd8`). **Zero** unreachable commits or orphaned December blobs exist from `2026-12` (all `24` unreachable blobs are July/November states; `50cded8a` is the `03:06:03` `AUTO_MERGE` tree).
- **Corrupt Pack Blobs (`af64e496...`, `d8bdefdc...`):** Both blobs have exact SHA-1-verified intact source copies on disk.

### TECHNICAL INFERENCES

- **Zero work was silently lost** during the `03:06:01` rebase, `03:06:03` autostash conflict, `04:57:29` Docker hardening, or `18:10:21` `38e66899` commit. The **only** active data-loss hazard is executing a naive destructive Git command (`git checkout -- .`, `git reset --hard`, `git clean -fdx`, or `git gc` before backing up/recovering `BoatsTab.tsx` and `optimist-boat.glb`).

### UNVERIFIED ASSUMPTIONS

- Any unrecorded file edits overwritten on disk without Git staging prior to `2026-12-16` (outside `HEAD`, reflogs, stashes, and unreachable objects) cannot be observed from `.git`.

### RECOMMENDED ACTIONS

- Keep `stash@{0..2}` and `.git/logs/*` intact until external backup and post-recovery verification pass; never run `git reset --hard`, `git checkout --`, or `git clean -fd(x)` on the live workspace.

---

## 11. Credential Exposure Assessment

### VERIFIED FACTS

- **Zero Raw Secret Values Printed:** All inspection complied with secret-redaction invariants.
- **7 `.env*` Credentials in `docker-compose.develop.yml` (`0947864d`):** All 7 (`SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `GOOGLE_CALENDAR_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`) use `${VAR}` substitution—zero literal values are committed in `docker-compose.develop.yml`, `Dockerfile`, `Dockerfile.develop`, or `.github/workflows/*.yml`.
- **Client Bundle Boundary (`NEXT_PUBLIC_*`):** Scanning `apps/getxobelaeskola-web/src/**` confirms **0** of the 7 private variables have `NEXT_PUBLIC_` prefixes; only `NEXT_PUBLIC_APP_ENV`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` appear.
- **Pre-Existing Hardcoded Fallback Literals in Tracked App API Routes (Separate From Docker `build.args`):**
  1. `apps/getxobelaeskola-web/src/app/api/notion/sync/route.ts` (line 17): hardcoded string comparison `if (secret !== '<REDACTED>')`.
  2. `apps/getxobelaeskola-web/src/app/api/email/send/route.ts` (line 16): hardcoded fallback `process.env.INTERNAL_API_SECRET || '<REDACTED>'`.
  3. `apps/getxobelaeskola-web/src/app/api/iot/wind/route.ts` (line 11): hardcoded fallback `process.env.IOT_API_KEY || '<REDACTED>'`.
- **Report Scan:** Automated pattern scan across all 6 forensic agent reports confirmed zero leaked JWTs, Stripe keys, Resend keys, or PEM private keys.

### TECHNICAL INFERENCES

- **External Public Leak via `38e66899`:** **NO** for the 7 `.env*` secrets (no literals committed, and `38e66899` fails CI pre-flight prior to `docker compose build`). **YES** for the 3 pre-existing hardcoded route fallback strings already tracked in Git history.
- **Exact Rotation Criteria:**
  - **REQUIRED (Immediate):** Remove and rotate the 3 hardcoded fallback secrets in `notion/sync/route.ts`, `email/send/route.ts`, and `iot/wind/route.ts` (plus clean any exposed local archive like `staging_bundle.tar.gz` containing `./.env.local` if ever distributed).
  - **REQUIRED IF VPS AUDIT TRIGGERS:** Rotate the 7 `.env*` keys (`../.env.develop`, and `../.env.production` if cross-contaminated) if VPS inspection reveals: (a) `../.env.develop` was missing during `2026-12-06`–`2026-12-16` causing `7c2e3be4` to symlink `../.env.production` into `develop`, (b) any `getxo-web-develop` / `builder` image or `staging_bundle.tar.gz` was pushed/exported externally, or (c) untrusted users had access to the VPS Docker daemon/BuildKit cache or CI logs.
  - **PRECAUTIONARY ONLY:** If VPS `../.env.develop` existed continuously with isolated non-prod keys and images stayed strictly inside the trusted VPS host, rotating the 7 dev keys is precautionary after running `docker builder prune -af`.

### UNVERIFIED ASSUMPTIONS

- VPS `../.env.develop` / `../.env.production` contents, VPS `docker history` / BuildKit cache, and GitHub Actions run logs remain uninspected under read-only rules.

### RECOMMENDED ACTIONS

- Audit VPS `../.env.develop` isolation and Docker BuildKit cache (`docker builder prune -af`), apply the rotation criteria above, and remove/rotate the 3 hardcoded route fallback literals in a dedicated future security commit.

---

## 12. Recovery Strategy

### VERIFIED FACTS

- Local `develop` and `origin/develop` are aligned at `38e66899`, which is broken on `9` missing untracked files and holds unhardened `0947864d` + `eea5188b`.
- All `59` working-tree entries (`4 M + 55 ??`), `stash@{0..2}`, and intact copies of the `2` corrupt packed blobs (`af64e496...`, `d8bdefdc...`) reside safely on disk.
- Blindly running `git add -A`, `git checkout`, `git reset --hard`, `git clean`, or `git gc` will either destroy critical work or fail/lose pack data.

### TECHNICAL INFERENCES

- **Four Core Strategic Pillars:**
  1. **Out-of-Repo Snapshot First:** Mirror `.git/`, export `git diff`, and copy all `4 M` + `55 ??` + `3` corrupt-pack source files + `5` ignored `.env*` files outside `c:\Users\User\Desktop\agenc-ia` before any mutation.
  2. **Non-Destructive Pack/MIDX Repair Verified on Separate Clones:** Test `git clone` from `origin` into an external directory to check whether `origin` serves intact `af64e496...` and `d8bdefdc...` (or test `hash-object -w` + `unpack-objects -r` on a copy of `.git_backup`), fixing both `pack-9fb8ac58...` and `multi-pack-index` so `git fsck --full --no-progress` exits `0`.
  3. **Close `.dockerignore` Gaps Before Staging:** Exclude `staging_bundle.tar.gz` / `**/*.tar.gz`, `**/*.sqlite*`, `**/*.db*`, `orchestration/`, `.agent*`, `**/.git`, `public/robots.txt.bak`, `public/PLANES DE IMPLEMENTACION/`, and fix `scripts/*` pruning; relocate `staging_bundle.tar.gz` out of the repo after backup.
  4. **Forward Scoped Commits (No Force-Push):** After validation (`fsck`, `docker compose config`, `lint`, `tsc`, `vitest`), stage explicitly by logical concern (`1`: app/i18n/courses fixes, `2`: regression tests, `3`: Docker hardening) and push forward commits to `origin/develop`, keeping the `16` audit/Phase-10 `.md` reports and `2` app-local compose files excluded.

### UNVERIFIED ASSUMPTIONS

- Whether `origin/develop` remains at `38e66899` and whether `origin` holds intact `af64e496...` and `d8bdefdc...` blobs will only be confirmed during Steps 4–5 of the future recovery.

### RECOMMENDED ACTIONS

- Follow the exact 7-step non-executed procedure in Section 13 only under explicit operator authorization.

---

## 13. Exact Recommended Command Sequence for a FUTURE manually authorized recovery

> **CRITICAL NOTICE — NON-EXECUTED / FUTURE ONLY:** None of the commands below were executed during this read-only forensic mission. Run them sequentially in a writable PowerShell session **only after operator authorization**, verifying each step's exit code before proceeding.

### VERIFIED FACTS

- Every file path, SHA-1, and dependency referenced in Steps 1–7 below has been verified read-only against the current repository state (`38e66899` + `59` worktree entries).

### TECHNICAL INFERENCES

- Executing Steps 1–7 in order satisfies all 7 sub-items of Forensic Question F while preventing data loss, index corruption, `.dockerignore` context leaks, or sweeping unrelated audit reports into `develop`.

### UNVERIFIED ASSUMPTIONS

- Assumes `$Bak` (`c:\Users\User\Desktop\agenc-ia-forensic-backup-20261216`) has sufficient free disk space (~350+ MiB) and restricted ACLs for `.env*` copies, and assumes network/GitHub access is available during Steps 4–5.

### RECOMMENDED ACTIONS

#### Step 1 — Preserve Every Current Modification (External Backup First)
```powershell
$Repo = "c:\Users\User\Desktop\agenc-ia"
$Bak  = "c:\Users\User\Desktop\agenc-ia-forensic-backup-20261216"
New-Item -ItemType Directory -Force -Path "$Bak\worktree_delta", "$Bak\secrets_ignored" | Out-Null

# 1a. Full mirror backup of .git metadata (preserving index, reflogs, stashes, packs, MIDX)
robocopy "$Repo\.git" "$Bak\git_backup" /E /COPY:DAT /R:1 /W:1

# 1b. Save unstaged diff patch
git -C $Repo diff > "$Bak\unstaged_worktree.patch"

# 1c. Copy all 4 modified + 55 untracked + 3 corrupt-pack source files preserving relative paths
$paths = @(
  ".dockerignore",
  "docker-compose.develop.yml",
  "Dockerfile.develop",
  "apps/getxobelaeskola-web/src/app/[locale]/courses/[slug]/page.tsx",
  "apps/getxobelaeskola-web/src/instrumentation.ts",
  "apps/getxobelaeskola-web/src/components/staff/BoatsTab.tsx",
  "src/components/staff/BoatsTab.tsx",
  "apps/getxobelaeskola-web/public/models/optimist-boat.glb"
) + (git -C $Repo ls-files --others --exclude-standard)

foreach ($rel in ($paths | Select-Object -Unique)) {
  $src = Join-Path $Repo $rel
  $dst = Join-Path "$Bak\worktree_delta" $rel
  New-Item -ItemType Directory -Force -Path (Split-Path $dst -Parent) | Out-Null
  Copy-Item -LiteralPath $src -Destination $dst -Force
}

# 1d. Preserve ignored .env* files outside repo (restrict ACLs appropriately)
foreach ($envRel in @(
  ".env.local",
  "apps/getxobelaeskola-web/.env.local",
  "apps/getxobelaeskola-web/.env.production.example",
  "apps/mana-congelados/.env.local",
  "packages/ai-orchestrator/antigravity-core/orchestration/.env"
)) {
  $src = Join-Path $Repo $envRel
  if (Test-Path $src) {
    $dst = Join-Path "$Bak\secrets_ignored" $envRel
    New-Item -ItemType Directory -Force -Path (Split-Path $dst -Parent) | Out-Null
    Copy-Item -LiteralPath $src -Destination $dst -Force
  }
}
```

#### Step 2 — Protect the Existing Git Index, Reflogs & Stashes
```powershell
# Verify backup exists and index has 0 unintended staged diffs and no lockfiles
Test-Path "$Bak\git_backup\index"
Test-Path "$Repo\.git\index.lock"   # Expect False
Test-Path "$Repo\.git\AUTO_MERGE"   # Expect False
git -C $Repo diff --cached --name-status   # Expect empty
git -C $Repo stash list                    # Retain stash@{0..2} until Step 6 passes
```
*(Do NOT run `git stash drop`, `git stash clear`, `git reflog expire`, `git gc`, or `git reset --hard`.)*

#### Step 3 — Resolve the Docker Configuration Discrepancy & Close `.dockerignore` Gaps
1. Confirm `docker-compose.develop.yml` on disk matches `3b01d4fd` (`0` private `build.args`) and `Dockerfile.develop` matches `180ad30e`.
2. After verifying `$Bak\worktree_delta` is complete, move `apps/getxobelaeskola-web/staging_bundle.tar.gz` out of the repo (`Move-Item "$Repo\apps\getxobelaeskola-web\staging_bundle.tar.gz" "$Bak\staging_bundle.tar.gz"`).
3. Update `.dockerignore` to exclude `**/*.tar.gz`, `**/*.sqlite*`, `**/*.db*`, `orchestration/`, `.agent/`, `.agents/`, `**/.agent/`, `**/.agents/`, `**/.git`, `apps/getxobelaeskola-web/public/robots.txt.bak`, `apps/getxobelaeskola-web/public/PLANES DE IMPLEMENTACION/`, and fix `scripts` -> `scripts/*` before `!scripts/ci-build.js`.

#### Step 4 — Investigate and Recover the Corrupt Objects (`af64e496...`, `d8bdefdc...`)
```powershell
# 4a. Test remote origin object health in a SEPARATE fresh clone first
$TestClone = "c:\Users\User\Desktop\agenc-ia-verify-clone"
git clone --branch develop https://github.com/ibaitelexfree-creator/agenc-ia.git $TestClone
git -C $TestClone fsck --full --no-progress
git -C $TestClone cat-file -t af64e496066f0fef3646ebc0087d2ad5dcd8811b
git -C $TestClone cat-file -t d8bdefdcf65b12d7706cb25cc0979e8a987f9c36

# 4b. Verify working-tree SHA-1 matches before any repair
git -C $Repo hash-object apps/getxobelaeskola-web/src/components/staff/BoatsTab.tsx
git -C $Repo hash-object apps/getxobelaeskola-web/public/models/optimist-boat.glb
```
- **Path A (If `$TestClone` passes `fsck` and reads both blobs):** Copy `$Bak\git_backup` to a sandbox test repo `$RepoTest` first; write both loose objects (`git -C $RepoTest hash-object -w ...`), move `pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.{pack,idx,rev}` and `multi-pack-index` out of `$RepoTest\.git\objects\pack\` into `$Bak\corrupt_pack\`, copy the intact pack/idx from `$TestClone\.git\objects\pack\` (or run `git -C $RepoTest fetch origin --all` + `git -C $RepoTest repack -a -d`), verify `git -C $RepoTest fsck --full --no-progress` exits `0`, and then apply the verified procedure to `$Repo`.
- **Path B (Offline fallback if `$TestClone` cannot supply them):** On `$RepoTest`, write both loose objects via `git hash-object -w`, move `pack-9fb8ac58*` and `multi-pack-index` out, run `cmd /c "git -C $RepoTest unpack-objects -r < $Bak\corrupt_pack\pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack"` to rescue all `3,626` valid packed objects, verify `git -C $RepoTest fsck --full --no-progress` exits `0`, then apply to `$Repo`.

#### Step 5 — Restore a Consistent `develop` Branch
```powershell
git -C $Repo fetch origin develop
git -C $Repo status --short --branch
git -C $Repo rev-list --left-right --count develop...origin/develop
```
- If `0 0` (`origin/develop` still at `38e66899`), proceed directly to Steps 6–7.
- If `origin/develop` advanced after `18:10:25`, inspect `git -C $Repo log HEAD..origin/develop --stat` before reconciling so zero working-tree edits are overwritten.

#### Step 6 — Validate the Result
```powershell
git -C $Repo fsck --full --no-progress

# Synthetic non-prod placeholders ONLY for compose schema/interpolation validation
$env:NEXT_PUBLIC_SUPABASE_URL = "https://dev-placeholder.supabase.co"
$env:NEXT_PUBLIC_SUPABASE_ANON_KEY = "dev-anon-placeholder"
$env:NEXT_PUBLIC_APP_URL = "https://develop.controlmanager.cloud"
$env:NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = ""
docker compose -f "$Repo\docker-compose.develop.yml" config

npm --prefix "$Repo\apps\getxobelaeskola-web" run lint
npx --prefix "$Repo\apps\getxobelaeskola-web" tsc --noEmit
npx --prefix "$Repo\apps\getxobelaeskola-web" vitest run
```
*(Also verify externally: GitHub Actions `deploy-develop.yml` run history around `11:10 UTC`, VPS `../.env.develop` isolation, `docker builder prune -af` on VPS, and removal/rotation of the 3 hardcoded route fallback secrets in `notion/sync`, `email/send`, and `iot/wind`.)*

#### Step 7 — Prepare Future Controlled Scoped Commits (NEVER `git add -A`)
```powershell
# Commit 1: Missing 38e66899 app/i18n/Supabase/auth dependencies + course/instrumentation fixes
git -C $Repo add -- `
  apps/getxobelaeskola-web/src/lib/supabase/env-validation.mjs `
  apps/getxobelaeskola-web/src/lib/supabase/env-validation.d.ts `
  apps/getxobelaeskola-web/src/lib/auth/oauth-redirect.ts `
  apps/getxobelaeskola-web/src/lib/auth/session-hint.ts `
  apps/getxobelaeskola-web/src/components/providers/FullIntlLayout.tsx `
  apps/getxobelaeskola-web/src/lib/i18n/namespaces.ts `
  apps/getxobelaeskola-web/src/components/sections/Blog/BlogThumbnail.tsx `
  apps/getxobelaeskola-web/src/app/api/newsletter/status/route.ts `
  apps/getxobelaeskola-web/src/app/[locale]/courses/[slug]/page.tsx `
  apps/getxobelaeskola-web/src/instrumentation.ts `
  ":(glob)apps/getxobelaeskola-web/src/app/[[]locale[]]/*/layout.tsx"
git -C $Repo diff --cached --stat
git -C $Repo commit -m "fix(app,i18n): restore missing develop dependencies, route layouts, and windsurf slug pricing"

# Commit 2: Regression tests
git -C $Repo add -- `
  apps/getxobelaeskola-web/src/lib/supabase/env-validation.test.ts `
  apps/getxobelaeskola-web/src/lib/auth/oauth-redirect.test.ts `
  apps/getxobelaeskola-web/src/lib/asset-cache-policy.test.ts `
  apps/getxobelaeskola-web/src/lib/homepage-perf-regressions.test.ts `
  apps/getxobelaeskola-web/src/app/api/newsletter/status/route.test.ts
git -C $Repo commit -m "test(security,perf): add env-validation, oauth-redirect, newsletter, and cache policy tests"

# Commit 3: Hardened Docker develop configuration (superseding 0947864d & eea5188b)
git -C $Repo add -- .dockerignore Dockerfile.develop docker-compose.develop.yml
git -C $Repo diff --cached --stat
git -C $Repo commit -m "chore(docker): harden develop build context, Dockerfile.develop, and remove private build.args"

# Review before pushing (16 audit/Phase-10 .md reports & 2 app-local compose files stay excluded)
git -C $Repo status --short --branch
git -C $Repo log -n 4 --stat
git -C $Repo push origin develop
```

---

## 14. Severity Classification

### VERIFIED FACTS

| Finding | Severity | Verified Basis |
|---|---|---|
| `origin/develop` (`38e66899`) broken on `9` missing untracked dependencies + `0947864d` unhardened `build.args` + `eea5188b` `.dockerignore` | **CRITICAL** | `38e66899` fails CI pre-flight (`env-validation.mjs`) and lacks `Dockerfile.develop` while holding all 7 private `build.args` in YAML. |
| `2` corrupt packed objects in `pack-9fb8ac58...` (`af64e496...` `BoatsTab.tsx` & `d8bdefdc...` `optimist-boat.glb`) + `multi-pack-index` | **HIGH** | `git fsck --full` (`EXIT=4`) and `verify-pack` (`EXIT=1`) fail; mitigated from `CRITICAL` because intact SHA-1-matching copies exist on disk. |
| Pre-existing hardcoded fallback literals in `notion/sync`, `email/send`, `iot/wind` + prior VPS `Dockerfile` `build.args` caching | **HIGH** | Hardcoded auth/API strings are committed in Git history; prior VPS builds (`5ddd021f`..`4b07ecc6`, `production`) sent 7 `build.args` to VPS Docker daemon. |
| Remaining `.dockerignore` (`1baf411d`) gaps (`staging_bundle.tar.gz`, `v3_orchestration.sqlite*`) & `Dockerfile.develop` `COPY . .` before `rm -f` | **MEDIUM–HIGH** | Local `docker build` context currently includes `168.11 MiB` `staging_bundle.tar.gz` (containing `./.env.local`) in `builder` `COPY . .` layer. |
| Split `courses/page.tsx` vs `courses/[slug]/page.tsx` (` M`) & `instrumentation.ts` (` M`) left uncommitted | **MEDIUM** | Leaves `origin/develop` course detail fallback at `45 €` vs `150 €` and omits Edge-safe dynamic `dns` import. |
| `16` untracked audit/Phase-10 `.md` files + `2` app-local compose files in workspace | **LOW** | Noise/sweeping hazard under `git add -A`, zero runtime impact if kept scoped out. |

### TECHNICAL INFERENCES

- No finding reaches an unrecoverable `CRITICAL` data-loss state because every affected source file, Docker hardening artifact, and corrupt blob source copy is intact locally.

### UNVERIFIED ASSUMPTIONS

- Severity of prior VPS `build.args` exposure remains bounded as **HIGH** pending VPS verification of `../.env.develop` isolation and registry push non-existence.

### RECOMMENDED ACTIONS

- Prioritize Section 13 Steps 1–4 before any Git mutation, and treat `notion/sync`, `email/send`, and `iot/wind` literal rotation plus `.dockerignore` gap closure as mandatory pre-release items.

---

## 15. Percentage-Based Completion Table

### VERIFIED FACTS

| Workstream / Forensic Dimension | Completion | Verified Basis |
|---|---:|---|
| **Timeline & `38e66899` Provenance Reconstruction** | **100%** | Full `.git/logs/*` timeline and `58/58` file provenance (`43` pre-staged `autostash` + `2` `UU` + `13` `GuardaMaterial`/i18n) verified. |
| **Working-Tree, Index & Stash Inventory** | **100%** | `0` staged, `4 M`, `55 ??` (`-uall`), ignored `.env*`/DBs/bundles, and `stash@{0..2}` cataloged. |
| **`docker-compose.develop.yml` 3-Version Audit** | **100%** | All 3 blobs (`76de5b24`, `0947864d`, `3b01d4fd`) and all 7 private `build.args` variable names verified. |
| **Git Object Integrity Triage (Read-Only)** | **100%** | Both corrupt pack blobs (`af64e496...`, `d8bdefdc...`), `multi-pack-index`, and intact disk SHA-1 matches verified. |
| **Potential Data Loss Audit** | **100%** | `46/46` unreachable commits, `stash@{0..2}`, and upstream `67cd871e..4b07ecc6` diffs prove zero silent loss. |
| **Local Security Exposure & `.dockerignore` Audit** | **100%** | 4-tier matrix, `38e66899` CI abort path, `COPY . .` layering, `staging_bundle.tar.gz`, and 3 route literals verified. |
| **Remote `origin` / GitHub Actions / VPS Inspection** | **0%** | Intentionally `0%` under read-only prohibition (`git fetch`, Docker, and remote checks forbidden). |
| **Future Recovery & Pack Remediation Execution** | **0%** | Intentionally `0%`; full non-executed 7-step command sequence authored for future authorization. |

### TECHNICAL INFERENCES

- The forensic investigation phase is **100% complete** within read-only boundaries; execution of recovery (`0%`) and remote/VPS verification (`0%`) remain cleanly gated behind operator authorization.

### UNVERIFIED ASSUMPTIONS

- Post-`18:10:25` `origin/develop` activity and VPS runtime state remain unobserved until authorized execution of Steps 4–6.

### RECOMMENDED ACTIONS

- Use the percentage table above as the entry checklist for the future authorized recovery window.

---

## 16. Final Decision

### VERIFIED FACTS

- **Selected Gate Decision:** **`CONDITIONAL PASS`** (per Section 6 of `ORIGINAL_REQUEST.md`).
- **Why `PASS` Does Not Apply:**
  - Two packed blobs (`af64e496066f0fef3646ebc0087d2ad5dcd8811b` and `d8bdefdcf65b12d7706cb25cc0979e8a987f9c36`) remain corrupted in `pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` (`git fsck --full` exits `4`) alongside `multi-pack-index`.
  - `origin/develop` (`38e66899`) currently publishes unhardened `0947864d` + `eea5188b` and fails CI/Next build on `9` missing untracked files.
  - Working-tree `.dockerignore` (`1baf411d`) still omits `staging_bundle.tar.gz` and `orchestration/v3_orchestration.sqlite*`, and `3` pre-existing hardcoded route fallback secrets remain in tracked code.
  - Remote GitHub Actions, `origin` pack health, and VPS `../.env.develop` / BuildKit state cannot be observed read-only.
- **Why `FAIL` Does Not Apply:**
  - Zero local work or committed history was silently lost (`imageManifest.json` & `courses/page.tsx` diffs proven upstream; `0` December unreachable commits).
  - The external commit (`38e66899`) is 100% explained (`03:06:03` `autostash` index + `18:10:21` commit/push).
  - Both corrupt packed blobs have SHA-1-verified byte-for-byte intact source copies on disk, and a non-destructive 7-step recovery sequence is established.

### TECHNICAL INFERENCES

- Attempting to deploy `origin/develop` (`38e66899`) as-is, or running `git gc` / `git reset --hard` / `git clean` before completing the release conditions below, would turn a recoverable **`CONDITIONAL PASS`** into an operational **`FAIL`**.

### UNVERIFIED ASSUMPTIONS

- Assumes no destructive local operations or additional external pushes overwrite the verified workspace/`origin/develop` state prior to executing the recovery sequence.

### RECOMMENDED ACTIONS

**Mandatory Conditions Before Any Git Mutation, Build, or Deployment:**
1. Create the full external backup of `.git/`, unstaged diffs, all `4 M + 55 ??` worktree files, the `3` intact corrupt-pack source files, and ignored `.env*` files (Section 13, Step 1).
2. Close `.dockerignore` gaps (`**/*.tar.gz`, `**/*.sqlite*`, `**/*.db*`, `orchestration/`, `.agent*`, `**/.git`, `public/robots.txt.bak`, `public/PLANES DE IMPLEMENTACION/`, `scripts/*`) and relocate `staging_bundle.tar.gz` out of the repo after backup (Step 3).
3. Remediate `pack-9fb8ac58...` and `multi-pack-index` on a tested copy first until `git fsck --full --no-progress` exits `0` (Step 4).
4. Validate `docker compose -f docker-compose.develop.yml config`, `eslint`, `tsc --noEmit`, and `vitest run` before pushing scoped forward commits (Steps 6–7).
5. Inspect GitHub Actions `deploy-develop.yml`, verify VPS `../.env.develop` isolation + prune VPS BuildKit cache (`docker builder prune -af`), and remove/rotate the `3` hardcoded fallback literals in `notion/sync/route.ts`, `email/send/route.ts`, and `iot/wind/route.ts` (applying Section 11's conditional rotation rule for the 7 `.env*` keys).
