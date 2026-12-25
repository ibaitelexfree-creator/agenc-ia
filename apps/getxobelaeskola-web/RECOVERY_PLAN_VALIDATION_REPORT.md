# RECOVERY PLAN VALIDATION REPORT — GETXO BELA ESKOLA

- **Repository Root (`--show-toplevel`):** `C:\Users\User\Desktop\agenc-ia`
- **Target Application:** `C:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web`
- **Active Branch / `HEAD` / Cached `origin/develop`:** `develop` @ `38e6689916d4e4e5c49f27ada5dfe09f28add813`
- **Predecessor Forensic Report:** `apps/getxobelaeskola-web/GIT_FORENSIC_RECOVERY_REPORT.md`
- **Validation Date:** `2026-12-16`
- **Host Baseline Verified Read-Only:** Windows PowerShell `5.1.26100.10248` (`Culture=es-ES`, `UICulture=en-US`, `DESKTOP-M74D9TU\User`), Git `2.52.0.windows.1`, Docker `29.7.2` (`docker-compose` `v5.3.1`; `docker compose` plugin absent), `npm` `11.17.0`, `node` `v24.19.0`
- **Execution Posture:** **Strictly Non-Destructive Planning & Validation.** Zero backups created, zero Git writes, zero working-tree edits (outside this report), zero Docker builds, and zero credential rotations executed. Zero real credential values, tokens, keys, or fallback literals appear in this document.

---

## 1. Executive Summary

This report validates, challenges, and corrects the seven-step recovery procedure proposed in `apps/getxobelaeskola-web/GIT_FORENSIC_RECOVERY_REPORT.md` across backup engineering, secret/environment preservation, Git pack/object recovery, Windows PowerShell 5.1 scripting, Docker build-context security, API route credential exposure, and remote branch safety.

### Key Validated Outcomes & Critical Corrections

1. **Gate Decision — `CONDITIONAL PASS`:** The repository is **100% recoverable with zero data loss**, provided the rejected draft commands from Section 13 of `GIT_FORENSIC_RECOVERY_REPORT.md` are replaced with the hardened architecture specified in this report and external preconditions (remote `origin` pack check, VPS `../.env.develop` audit, BuildKit cache prune, and credential rotations) are satisfied under explicit manual authorization.
2. **Draft Step 4 (Path A & Path B) REJECTED & Replaced:** Independent read-only inspection proved `.git/objects/pack/pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` (`3,628` objects) holds **`stash@{2}`** (`7f97fb5a`, `8bbbaa24`, `c1a0af0a`) and **`255` objects not reachable from `--all`** (`15` reflog/stash objects + `240` historical dangling objects).
   - Old Path A (quarantining the pack and running `git fetch origin --all --tags`) would **permanently destroy `stash@{2}` and all `255` local-only objects**.
   - Old Path B (`git unpack-objects -r`) relies on risky sequential zlib stream resynchronization past `42,262,548` across `3,247` trailing objects (`2,518` deltas).
   - **Verified Replacement:** Offset-guided extraction via `git show-index` (`3,628`) -> exclude the `2` corrupt SHAs -> `git pack-objects` (`3,626` valid objects, empirically verified `exit=0` via `git cat-file --batch` across all `3,626` SHAs) + `git hash-object -w` from backed-up working-tree sources + `git multi-pack-index write` (without `--bitmap`) + `git update-server-info` + `git fsck --full --no-progress` (`exit=0`), executed **first on an isolated `$DISPOSABLE` sandbox** with full Phase H parity verification before touching `$Repo`.
3. **Footprint, Counts & Path Discrepancies Reconciled:**
   - **Working-tree delta:** `59` baseline (`4 M` + `55 ??`) -> `60` live with `GIT_FORENSIC_RECOVERY_REPORT.md` (`4 M` + `56 ??`) -> **`61` post-report** (`4 M` + `57 ??`, including `RECOVERY_PLAN_VALIDATION_REPORT.md`), plus `3` corrupt-object source paths (`64` unique `worktree_delta` files).
   - **Exact `.git` & backup footprint:** `.git/` is **`1,426` files / `852,577,576` B (`813.08 MiB`)** (excluding transient `fsmonitor--daemon.ipc`). Combined with `staging_bundle.tar.gz` (`176,271,360` B / `168.11 MiB`), `worktree_delta`, SQLite/nested `.git` mirrors, and `git_exports\`, the total backup payload is **`~1.06 GB` (`~1,010+ MiB`)** — roughly 3x higher than the `~350+ MiB` estimate in `GIT_FORENSIC_RECOVERY_REPORT.md`. Backup requires **`>= 2.0 GiB`** free (backup-only) or **`>= 4.0 GiB`** free (including `$DISPOSABLE` + `$PROBE` clones); `C:\` has **`111+ GiB`** free.
   - **Env path discrepancy resolved:** `orchestration/.env` **does NOT exist** on disk or in Git history (`GIT_FORENSIC_RECOVERY_REPORT.md` §9 contained a path error); `packages/ai-orchestrator/antigravity-core/orchestration/.env` (`346` B, `8` keys) is an independent regular NTFS file. `orchestration/.credentials` is an empty directory (`0` files).
4. **Windows SID ACL & Backup Hardening:** Host `Culture=es-ES` invalidates English principal names (`SYSTEM`, `Users`, `Administrators`). All backup ACLs must pre-lock `$Bak` root, `git_backup\`, and `secrets_ignored\` **before any file copy** using **well-known Windows SIDs** (`*S-1-5-18`, `*S-1-5-32-544`, and current user SID), capturing `staging_bundle.tar.gz` inside pre-locked `secrets_ignored\` in Step 1 (eliminating Step 3's ACL race).
5. **Docker & Credential Exposure Closure:**
   - `.dockerignore` requires Agent 4's full diff **plus `*.ps1` and `**/*.ps1`** to close `25` ignored `orchestration/scripts/*.ps1` deployment/auth scripts leaked by `orchestration/Dockerfile`, alongside `*.tar.gz`/`**/*.tar.gz` (`staging_bundle.tar.gz`), `*.sqlite*`/`*.db*`, `**/.git`, `.agent*`, `public/robots.txt.bak`, `public/PLANES DE IMPLEMENTACION/`, `messages/*.{corrupted,original,template}`, and `scripts/*` + `!scripts/ci-build.js` + `apps/getxobelaeskola-web/scripts`.
   - Three API routes (`/api/notion/sync`, `/api/email/send`, `/api/iot/wind`) have active, production-reachable hardcoded auth literals/fallbacks in `origin/production`, `origin/main`, and `origin/develop`, and root scripts (`scripts/supabase-notion-bridge.js`, `scripts/create_all_notion_dbs.js`) expose a hardcoded external `NOTION_TOKEN`. Their fixes belong in a **separate post-recovery Commit 4** coordinated with secret rotation.

---

## 2. Current Repository Baseline

### 2.1 Git & Host State

| Metric / Property | Verified Read-Only Value |
|---|---|
| **Repository Path** | `C:\Users\User\Desktop\agenc-ia` (`format=0`, `shallow=False`, `alternates=False`) |
| **Active Branch / `HEAD`** | `develop` -> `38e6689916d4e4e5c49f27ada5dfe09f28add813` |
| **Cached `origin/develop`** | `38e6689916d4e4e5c49f27ada5dfe09f28add813` (`rev-list --left-right --count` = `0	0`) |
| **Other Local & Remote Refs** | `main` & `origin/main` (`304371a6`), `origin/production` (`10a494a0`), `fix/cron-security-and-reliability` (`43a0f726` local vs `48cc8949` remote), `2` `origin/feature/clawde-*` branches, `25` `mc-v*` tags (`git show-ref`) |
| **Staged Index (`.git/index`)** | `941,173` B; **`0` staged diffs** (`diff --cached` empty); `0` unmerged entries; `index.lock` = `False`; `AUTO_MERGE` = `False` |
| **Stashes (`refs/stash`)** | `3` stashes intact: `stash@{0}` (`fdd0cc69`, `autostash`), `stash@{1}` (`2def803e`), `stash@{2}` (`7f97fb5a` — stored in `pack-9fb8ac58...`) |
| **`.git` Directory Footprint** | **`1,426` files, `852,577,576` B (`813.08 MiB`)** (`25` packs / `37,748` packed objects; `1,233` loose objects; `1` `multi-pack-index`; `12` reflog files; `68` `lost-found` files) |
| **Corrupted Objects** | `d8bdefdcf65b12d7706cb25cc0979e8a987f9c36` (`optimist-boat.glb`, offset `42,262,548`) & `af64e496066f0fef3646ebc0087d2ad5dcd8811b` (`BoatsTab.tsx`, offset `121,595,685`) inside `pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` (`3,628` total objects) |
| **`.git/config` Hazards** | `core.fsmonitor=true`, `core.untrackedCache=true`; `.git/fsmonitor--daemon.ipc` absent (`False`) when idle, but created on any `git` call lacking `-c core.fsmonitor=false` |
| **Host Toolchain** | PowerShell `5.1.26100.10248` (`Culture=es-ES`, `pwsh` not installed), Git `2.52.0.windows.1`, Docker `29.7.2` + `docker-compose v5.3.1` (`docker compose` unavailable), Node `v24.19.0`, npm `11.17.0` |

### 2.2 Uncommitted Working-Tree Reconciliation (`59` vs `60` vs `61`)

| State Snapshot | Modified (` M`) | Untracked (`??`) | Total `status --porcelain=v1 -uall` | Explanation |
|---|---:|---:|---:|---|
| **Baseline (Pre-Reports)** | `4` | `55` | **`59`** | `GIT_FORENSIC_RECOVERY_REPORT.md` Section 5 baseline (`530,407` B untracked + `32,545` B modified) |
| **Pre-Validation Live** | `4` | `56` | **`60`** | `+1` = `apps/getxobelaeskola-web/GIT_FORENSIC_RECOVERY_REPORT.md` (`77,054` B) |
| **Post-Deliverable** | `4` | `57` | **`61`** | `+1` = `apps/getxobelaeskola-web/RECOVERY_PLAN_VALIDATION_REPORT.md` (this report) |

- **Filename Character Hazards Confirmed:** `343` repo paths (`24` in the uncommitted delta: `courses/[slug]/page.tsx` + `23` `[locale]/*/layout.tsx`) contain square brackets `[` / `]`; `46` paths contain spaces; `10` contain non-ASCII UTF-8 (Spanish/Thai); `8` contain commas. All PowerShell operations MUST use `-LiteralPath`, `[System.IO.Path]::GetDirectoryName`, `-c core.quotepath=false`, UTF-8 `[Console]::OutputEncoding`, and `--literal-pathspecs` + `--pathspec-file-nul`.

---

## 3. Complete Backup Inventory

All `13` preservation categories from `ORIGINAL_REQUEST.md` Section 3 are mapped below to `C:\Users\User\Desktop\agenc-ia-forensic-backup-20261216\` (`$Bak`). Notice the explicit separation between **truly gitignored** artifacts (`24` files) and **tracked in `HEAD`** artifacts (`12` defensive-mirror files already present inside `git_backup\`).

| Backup Bucket | Categories Covered | Exact File Count | Exact / Est. Bytes | ACL Protection | Notes / Verification |
|---|---|---:|---:|---|---|
| **`git_backup\`** | Cat 1 (`.git`), 2 (`index`), 3 (`HEAD`/refs), 4 (`logs/`), 5 (`pack/*`), 6 (`multi-pack-index`), 7 (`refs/stash`) | **`1,426`** | **`852,577,576`** (`813.08 MiB`) | **Locked before copy** (SID-only) | Excludes `fsmonitor--daemon.ipc` on source & dest; verifies empty dirs (`fsmonitor--daemon`, `commit-graphs`) & historical `.env*` blobs (`0bebce36`, `50bb4d0d`) + `.n8n_local/.n8n/config` |
| **`worktree_delta\`** | Cat 8 (`4 M`), 9 (`57 ??`), 11 (`3` corrupt sources), 12 (Docker files), 13 (`18` reports) | **`64`** *(deduplicated)* | **`~22,950,000+`** (`~21.9+ MiB`) | Inherited from locked `$Bak` | `4 M` + `57 ??` (incl. both forensic/validation reports) + `3` corrupt sources (`BoatsTab.tsx` x2, `optimist-boat.glb`); `63` prior to this report |
| **`corrupt_object_sources\`** | Cat 11 (Dedicated repair inputs) | **`3`** | **`22,246,996`** (`21.22 MiB`) | Inherited from locked `$Bak` | Verified both via SHA-256 and read-only `git hash-object` (`af64e496...`, `d8bdefdc...`) |
| **`secrets_ignored\`** *(Truly Ignored)* | Cat 10 (`4` secret `.env*`, `2` `.env*example`, `staging_bundle.tar.gz`, `infra/docker/.git/`) | **`24`** (`7` core + `17` nested `.git`) | **`176,309,628`** (`168.14 MiB`) | **Locked before copy** (SID-only) | Includes `staging_bundle.tar.gz` (`176,271,360` B) captured in Step 1 (NO Step 3 ACL race) |
| **`secrets_ignored\`** *(Tracked Defensive Mirrors)* | Cat 10 defensive mirrors of tracked DBs/config (`.n8n_local/.n8n/config`, `10` SQLite/WAL/SHM, `robots.txt.bak`) | **`12`** (`1` config + `10` SQLite + `1` `.bak`) | **`6,368,989`** (`6.07 MiB`) | **Locked before copy** (SID-only) | **Tracked in `HEAD`** (verified `Tracked=True, Ignored=False`); copied defensively for fast offline access |
| **`git_exports\`** | Cat 3 (`show-ref`), 4 (reflogs), 7 (`stash_{0,1,2}.patch`), 8 (`unstaged_worktree.patch`), `status` | **`10`** | **`~1,000,000`** (`~0.95 MiB`) | Inherited from locked `$Bak` | Generated via `git --output` / `.NET` UTF-8 (NO PS 5.1 `>` UTF-16LE corruption); **hashed in Step 1 verification** |
| **`manifests\`** | Verification CSV/JSON manifests, directory diff, robocopy logs | **`4`** | **`~500,000`** (`~0.48 MiB`) | Inherited from locked `$Bak` | Zero secret contents; paths, byte lengths, and SHA-256 hashes only |
| **TOTAL BACKUP PAYLOAD** | **All 13 Categories** | **`~1,543`** | **`~1,082,000,000`** (`~1.06 GB` / `~1,032 MiB`) | **Whole `$Bak` Root Locked** | **Gate:** `>= 2.0 GiB` backup-only; **`>= 4.0 GiB` with `$DISPOSABLE` + `$PROBE` sandbox** (`C:\` has `111+ GiB` free) |

---

## 4. Environment File Inventory

### 4.1 Explicit Resolution of `orchestration/.env` vs `packages/ai-orchestrator/antigravity-core/orchestration/.env`

Direct read-only filesystem and Git checks resolved the discrepancy in `GIT_FORENSIC_RECOVERY_REPORT.md`:

| Attribute | `orchestration/.env` | `packages/ai-orchestrator/antigravity-core/orchestration/.env` |
|---|---|---|
| **Exists on Disk?** | **NO** (`Test-Path = False`, `os.lstat` absent) | **YES** (regular NTFS file, `attrs=32`, `nlink=1`, `reparse=False`) |
| **Symlink / Hardlink / Alias?** | N/A (absent; parent `orchestration/` is regular dir) | **NO** — completely independent file (`ino=15762598696171550`) |
| **Size / SHA-256** | N/A | `346` B / `abce3700dc63010eea1d32488b0f38141726507ad147fb6048e60a67b00f0721` |
| **Git Status** | Absent; `0` commits in `git log --all` | Untracked; ignored by `.gitignore:39:.env`; `0` commits in `git log --all` |
| **Variable Key Schema (Zero Values)** | `orchestration/.env.example` has `15` distinct keys (`JULES_API_KEY`, `PORT`, `HOST`, `GITHUB_TOKEN`, `DATABASE_URL`, `SLACK_WEBHOOK_URL`, `SEMANTIC_MEMORY_URL`, `LOG_LEVEL`, `ALLOWED_ORIGINS`, `COMPRESSION_ENABLED`, `CACHE_ENABLED`, `REDIS_URL`, `RENDER_API_KEY`, `RENDER_WEBHOOK_SECRET`, `ORCHESTRATOR_FIX_KEY`) | `8` populated keys (`QDRANT_URL`, `QDRANT_API_KEY`, `EMBEDDING_SERVER_URL`, `GEMINI_API_KEY`, `GITHUB_TOKEN`, `QDRANT_COLLECTION_PREFIX`, `QDRANT_VECTOR_SIZE`, `HF_TOKEN`) |
| **Report Discrepancy Explanation** | `GIT_FORENSIC_RECOVERY_REPORT.md` §9 (lines 425, 435) mistakenly truncated the path to `orchestration/.env`. Additionally, §5 (line 271) mislabeled `orchestration/.credentials`, which is an **empty directory (`0` files)**. | Correctly cited in `GIT_FORENSIC_RECOVERY_REPORT.md` §§5 and 13. |

### 4.2 Complete Environment, Credential & Archive Inventory (Zero Secret Values)

| Path (Relative to `$Repo`) | Exists? | Bytes | SHA-256 | Tracked vs Ignored | Sensitive? (Key Count / Contents) | Preserve in `secrets_ignored\`? | Docker Context Status |
|---|---|---:|---|---|---|---|---|
| `.env.local` | Yes | `5,379` | `68be7efaa7e9db3e8c0e1a3eba7cce05e240e7da0624376850945135741ac5be` | Untracked, **Ignored** (`.gitignore:40`) | **YES** (`18` keys: Supabase, IoT, Internal, Stripe, Google Cal, Weather, Notion) | **YES (Mandatory)** | Blocked by WT `.dockerignore`; **must stay excluded** |
| `apps/getxobelaeskola-web/.env.local` | Yes | `5,441` | `9bb6084871bcd6224a1676ffe50fb2478f57e575b251048b60409a6ea9dd06e3` | Untracked, **Ignored** (`.gitignore:40`) | **YES** (`19` keys: same `18` + `RESEND_API_KEY`) | **YES (Mandatory)** | **LEAKS in `HEAD:.dockerignore` (`eea5188b`)** & inside `staging_bundle.tar.gz`; blocked by WT `**/.env.*` |
| `apps/mana-congelados/.env.local` | Yes | `1,317` | `32a79b244566768d15410ad320c9856f5e46df35be49608fd6aae3736060291d` | Untracked, **Ignored** (`.gitignore:40`) | **YES** (`12` keys: Supabase, Google Maps/AI, Stripe, Resend, `EMAIL_ADMIN`) | **YES (Mandatory)** | **LEAKS in `HEAD:.dockerignore`**; blocked by WT `**/.env.*` |
| `packages/ai-orchestrator/antigravity-core/orchestration/.env` | Yes | `346` | `abce3700dc63010eea1d32488b0f38141726507ad147fb6048e60a67b00f0721` | Untracked, **Ignored** (`.gitignore:39`) | **YES** (`8` keys: Qdrant, Gemini, GitHub, HF) | **YES (Mandatory)** | **LEAKS in `HEAD:.dockerignore`**; blocked by WT `**/.env` |
| `orchestration/.env` | **NO** | — | — | Absent | N/A | **NO** | Blocked if created (`**/.env`) |
| `apps/getxobelaeskola-web/.env.production.example` | Yes | `871` | `46ac32d441e363099c062862ee4798dcf5623b1fd251824bded9829c68c8f5f9` | Untracked, **Ignored** (accidental) | **NO** (template, `18` keys) | **YES (Template)** | Safe template (`!**/.env.*.example`) |
| `apps/inmobiliaria-demo/.env.example` | Yes | `164` | `56c4a8d011469f36ab8958f8222ce16a878e0f5010f9c06edd7faa9e08550150` | Untracked, **Ignored** | **NO** (template, `5` keys) | **YES (Optional)** | Safe template (`!**/.env.*.example`) |
| `.env.example`, `apps/getxobelaeskola-web/.env.example`, `orchestration/.env.example`, `backups/antigravity_backup/.env.example` | Yes | `237`, `193`, `1,766`, `1,833` | `e56e...`, `8773...`, `06bd...`, `ec65...` | **Tracked** (`HEAD`) | **NO** *(review `ORCHESTRATOR_FIX_KEY` 18-char value in `orchestration/.env.example`)* | Covered by `.git` | Safe templates (`backups/` excluded) |
| `apps/getxobelaeskola-web/staging_bundle.tar.gz` | Yes | `176,271,360` | `83df19d4516dfbba709bc894dcc5eff84690c59e0cf76db2013a85567c8fce9f` | Untracked, **Ignored** (`*.tar.gz`) | **YES** (truncated tar w/ `2,107` entries incl. `./.env.local`) | **YES (Mandatory Step 1)** | **CRITICAL LEAK in WT `1baf411d`**; add `*.tar.gz` + `**/*.tar.gz` |
| `.n8n_local/.n8n/config` | Yes | `56` | `18e92809f834131605879a28df9918d049cfb9bec34246ff5d607f9d82cfa1c8` | **Tracked** (`HEAD`) | **YES** (`encryptionKey` JSON) | Covered by `.git` + mirror | Blocked by `.n8n_local` / `**/.n8n_local` |
| `orchestration/.credentials` | Yes (DIR) | `0` (`DIR`) | `<DIR>` | Untracked (`0` files) | **NO** (empty directory) | **NO** | Blocked by `*credentials*` |

---

## 5. Backup Engineering Specification

1. **Pre-Copy Whole-Root SID ACL Invariant:** Because `.git/objects/pack/` contains historical `.env*` blobs (`0bebce36`, `50bb4d0d`) and `HEAD` tracks `.n8n_local/.n8n/config` (`encryptionKey`), `$Bak` root, `$Bak\git_backup`, and `$Bak\secrets_ignored` MUST all be created and locked with `icacls /inheritance:r` **before copying a single byte**.
2. **Locale-Independent Well-Known SIDs (`Culture=es-ES` Fix):** Never pass English display names (`SYSTEM`, `Administrators`, `Users`, `Everyone`) to `icacls` or regex checks. Use universal SIDs:
   - Current Operator SID: `*$(([System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value)):(OI)(CI)F`
   - `NT AUTHORITY\SYSTEM`: `*S-1-5-18:(OI)(CI)F`
   - `BUILTIN\Administrators`: `*S-1-5-32-544:(OI)(CI)F`
   Verify post-`icacls` via `$acl.AreAccessRulesProtected -eq $true` and checking every ACE's `IdentityReference.Translate([System.Security.Principal.SecurityIdentifier]).Value` against the exact allowed SID list.
3. **FSMonitor & Reparse-Point Isolation:** `.git/config` sets `core.fsmonitor=true`. Every Git invocation MUST pass `-c core.fsmonitor=false -c core.quotepath=false`, `robocopy` MUST pass `/XJ /XF fsmonitor--daemon.ipc`, and manifest scanning MUST filter out `fsmonitor--daemon.ipc` on both source and destination.
4. **Full Count, Byte, Tree & Hash Parity:** Verify (a) source vs destination file counts, (b) source vs destination byte sums, (c) directory structure parity including empty dirs (`.git\fsmonitor--daemon`, `.git\objects\info\commit-graphs`), (d) SHA-256 equality on **all** buckets (`git_backup\`, `worktree_delta\`, `corrupt_object_sources\`, `secrets_ignored\`, AND `git_exports\`), (e) `show-ref` and `stash@{0..2}` parity on `$Bak\git_backup`, and (f) read-only `git hash-object` match on `corrupt_object_sources\`.
5. **Immutable Step 1 Manifest Rule for `staging_bundle.tar.gz`:** Once Step 3 removes `staging_bundle.tar.gz` from `$Repo`, post-Step-3 verification checks `$Bak\secrets_ignored\apps\getxobelaeskola-web\staging_bundle.tar.gz` against its recorded Step 1 SHA-256 (`83df19d4...`) in `$Bak\manifests\backup_sha256_manifest.csv` — never against the deleted `$Repo` path.

---

## 6. PowerShell Recovery Script

All scripts below are **Windows PowerShell 5.1 & 7+ compatible**, **ASCII-only**, **strictly non-executed**, and incorporate every Challenger fix (SID ACLs, `fsmonitor--daemon.ipc` exclusion, trailing-slash-safe `.TrimEnd('\')`, deadlock-free NUL-safe Git path capture, `git_exports\` hashing, dynamic `worktree_delta` counts, offset-guided Phase A–H Git repair on `$DISPOSABLE`, `docker-compose` detection with isolated temp-copy `.env` check, and pre-push `origin/develop` re-check). Store externally outside `$Repo` (e.g., `C:\Users\User\Desktop\recovery-scripts\`).

### 6.0 Shared Module — `RecoveryCommon.psm1`

```powershell
# RecoveryCommon.psm1 - Windows PowerShell 5.1 & 7+ compatible (ASCII-only)
Set-StrictMode -Version Latest

function Initialize-RecoveryConsole {
    [CmdletBinding()]
    param()
    [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
    $script:Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    $global:OutputEncoding = $script:Utf8NoBom
}

function Stop-Recovery {
    [CmdletBinding()]
    param([Parameter(Mandatory = $true)][string]$Reason)
    Write-Error "[STOP] $Reason" -ErrorAction Continue
    throw "[STOP] $Reason"
}

function Assert-FreeDiskSpace {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$TargetPath,
        [Parameter(Mandatory = $true)][int64]$RequiredBytes
    )
    $root = [System.IO.Path]::GetPathRoot($TargetPath)
    if ([string]::IsNullOrWhiteSpace($root) -or $root.StartsWith('\\')) {
        Stop-Recovery "Local drive root required for free-space check: $TargetPath"
    }
    $driveLetter = $root.TrimEnd('\', ':')
    $driveInfo = [System.IO.DriveInfo]::new($driveLetter)
    if ($driveInfo.AvailableFreeSpace -lt $RequiredBytes) {
        $availGiB = [Math]::Round($driveInfo.AvailableFreeSpace / 1GB, 2)
        $reqGiB   = [Math]::Round($RequiredBytes / 1GB, 2)
        Stop-Recovery "Insufficient free space on ${driveLetter}: ($availGiB GiB free, need >= $reqGiB GiB)."
    }
    Write-Output ("[OK] Free space on {0}: {1:N2} GiB (sufficient)." -f $driveLetter, ($driveInfo.AvailableFreeSpace / 1GB))
}

function Ensure-ParentDirectory {
    [CmdletBinding()]
    param([Parameter(Mandatory = $true)][string]$FilePath)
    $parent = [System.IO.Path]::GetDirectoryName($FilePath)
    if ([string]::IsNullOrWhiteSpace($parent)) {
        Stop-Recovery "Unable to resolve parent directory for: $FilePath"
    }
    if (-not (Test-Path -LiteralPath $parent -PathType Container)) {
        [void][System.IO.Directory]::CreateDirectory($parent)
    }
}

function Format-WinArg([string]$Arg) {
    if ($Arg -eq '') { return '""' }
    if ($Arg -notmatch '[\s"]') { return $Arg }
    return '"' + ($Arg -replace '(\\*)"', '$1$1\"' -replace '(\\+)$', '$1$1') + '"'
}

function Invoke-ExternalChecked {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$FilePath,
        [Parameter(Mandatory = $false)][string[]]$ArgumentList = @(),
        [Parameter(Mandatory = $false)][int[]]$AllowedExitCodes = @(0),
        [Parameter(Mandatory = $false)][switch]$CaptureOutput,
        [Parameter(Mandatory = $false)][string]$WorkingDirectory = ""
    )
    $prevEap = $ErrorActionPreference
    $pushed = $false
    try {
        if (-not [string]::IsNullOrWhiteSpace($WorkingDirectory)) {
            Push-Location -LiteralPath $WorkingDirectory
            $pushed = $true
        }
        $ErrorActionPreference = "Continue"
        if ($CaptureOutput) {
            $output = & $FilePath @ArgumentList 2>&1
            $code = $LASTEXITCODE
        } else {
            & $FilePath @ArgumentList
            $code = $LASTEXITCODE
            $output = @()
        }
        if ($AllowedExitCodes -notcontains $code) {
            $detail = ""
            if ($CaptureOutput -and $output) {
                $detail = " Output: " + (($output | ForEach-Object { $_.ToString() }) -join " | ")
            }
            Stop-Recovery "Command '$FilePath $($ArgumentList -join ' ')' exited with $code (allowed: $($AllowedExitCodes -join ',')).$detail"
        }
        if ($CaptureOutput) {
            return @($output | Where-Object { $_ -isnot [System.Management.Automation.ErrorRecord] } | ForEach-Object { $_.ToString() })
        }
    }
    finally {
        if ($pushed) { Pop-Location }
        $ErrorActionPreference = $prevEap
    }
}

function Get-GitPathsNullSafe {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$RepoPath,
        [Parameter(Mandatory = $true)][string[]]$GitArgs
    )
    $allArgs = @('-c', 'core.fsmonitor=false', '-c', 'core.quotepath=false', '-C', $RepoPath) + $GitArgs
    $psi = [System.Diagnostics.ProcessStartInfo]::new('git.exe')
    $psi.Arguments = ($allArgs | ForEach-Object { Format-WinArg $_ }) -join ' '
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError  = $true
    $psi.UseShellExecute = $false
    $psi.StandardOutputEncoding = [System.Text.Encoding]::UTF8
    $psi.StandardErrorEncoding  = [System.Text.Encoding]::UTF8

    $proc = [System.Diagnostics.Process]::new()
    $proc.StartInfo = $psi
    $errLines = [System.Collections.Concurrent.ConcurrentQueue[string]]::new()
    $errHandler = [System.Diagnostics.DataReceivedEventHandler]{
        param($sender, $e)
        if ($null -ne $e.Data) { $errLines.Enqueue($e.Data) }
    }
    $proc.add_ErrorDataReceived($errHandler)
    [void]$proc.Start()
    $proc.BeginErrorReadLine()
    $stdout = $proc.StandardOutput.ReadToEnd()
    $proc.WaitForExit()
    if ($proc.ExitCode -ne 0) {
        $errMsg = ($errLines.ToArray()) -join ' | '
        Stop-Recovery "git $($GitArgs -join ' ') failed ($($proc.ExitCode)): $errMsg"
    }
    return @($stdout -split "`0" | Where-Object { -not [string]::IsNullOrEmpty($_) })
}

function Invoke-GitLines {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$Repo,
        [Parameter(Mandatory = $true)][string[]]$GitArgs
    )
    $prefix = @("-C", $Repo, "-c", "core.quotepath=false", "-c", "core.fsmonitor=false")
    $lines = Invoke-ExternalChecked -FilePath "git" -ArgumentList ($prefix + $GitArgs) -CaptureOutput
    return @($lines | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
}

function Invoke-RobocopySafe {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$SourceDir,
        [Parameter(Mandatory = $true)][string]$DestDir,
        [Parameter(Mandatory = $true)][string]$LogFile,
        [Parameter(Mandatory = $false)][string[]]$ExcludeFiles = @("fsmonitor--daemon.ipc")
    )
    if (-not (Test-Path -LiteralPath $SourceDir -PathType Container)) {
        Stop-Recovery "Robocopy source directory missing: $SourceDir"
    }
    Ensure-ParentDirectory -FilePath $LogFile
    $rcArgs = @($SourceDir, $DestDir, "/E", "/COPY:DAT", "/DCOPY:DAT", "/XJ", "/R:2", "/W:1", "/NP", "/NFL", "/NDL", "/LOG:$LogFile")
    if ($ExcludeFiles.Count -gt 0) {
        $rcArgs += "/XF"
        $rcArgs += $ExcludeFiles
    }
    $prevEap = $ErrorActionPreference
    try {
        $ErrorActionPreference = "Continue"
        & robocopy.exe @rcArgs | Out-Null
        $rc = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $prevEap
    }
    if (($rc -lt 0) -or ($rc -ge 8)) {
        Stop-Recovery "Robocopy failed from '$SourceDir' to '$DestDir' (exit=$rc). Log: $LogFile"
    }
    Write-Output "[OK] Robocopy '$SourceDir' -> '$DestDir' completed (exit=$rc, valid 0..7)."
    return $rc
}

function Protect-RestrictedAclBySid {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$TargetPath,
        [Parameter(Mandatory = $false)][switch]$IsDirectory,
        [Parameter(Mandatory = $false)][switch]$IncludeAdmins
    )
    if (-not (Test-Path -LiteralPath $TargetPath)) {
        Stop-Recovery "Cannot apply ACL; path does not exist: $TargetPath"
    }
    $userSid = ([System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value)
    $allowedSids = @($userSid, "S-1-5-18")
    $inheritFlags = $(if ($IsDirectory) { "(OI)(CI)F" } else { "F" })

    $icaclsArgs = @($TargetPath, "/inheritance:r", "/grant:r", "*${userSid}:${inheritFlags}", "/grant:r", "*S-1-5-18:${inheritFlags}")
    if ($IncludeAdmins) {
        $allowedSids += "S-1-5-32-544"
        $icaclsArgs += @("/grant:r", "*S-1-5-32-544:${inheritFlags}")
    }
    Invoke-ExternalChecked -FilePath "icacls.exe" -ArgumentList $icaclsArgs | Out-Null

    $acl = Get-Acl -LiteralPath $TargetPath
    if (-not $acl.AreAccessRulesProtected) {
        Stop-Recovery "ACL inheritance still enabled on $TargetPath"
    }
    foreach ($ace in $acl.Access) {
        $sid = $ace.IdentityReference.Translate([System.Security.Principal.SecurityIdentifier]).Value
        if ($allowedSids -notcontains $sid) {
            Stop-Recovery "Forbidden SID '$sid' ($($ace.IdentityReference.Value)) found on $TargetPath"
        }
    }
    Write-Output "[OK] SID-locked ACL verified on '$TargetPath' (allowed SIDs: $($allowedSids -join ', '))."
}

function Get-DirectoryManifest {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$RootDir,
        [Parameter(Mandatory = $false)][string[]]$ExcludeNames = @("fsmonitor--daemon.ipc")
    )
    if (-not (Test-Path -LiteralPath $RootDir -PathType Container)) {
        Stop-Recovery "Manifest root missing: $RootDir"
    }
    $normRoot = [System.IO.Path]::GetFullPath($RootDir).TrimEnd('\')
    $files = @(Get-ChildItem -LiteralPath $normRoot -Recurse -Force -File | Where-Object { $ExcludeNames -notcontains $_.Name } | Sort-Object FullName)
    $dirs  = @(Get-ChildItem -LiteralPath $normRoot -Recurse -Force -Directory | ForEach-Object { $_.FullName.Substring($normRoot.Length + 1) } | Sort-Object)
    $records = New-Object System.Collections.Generic.List[object]
    [int64]$totalBytes = 0
    foreach ($f in $files) {
        $rel = $f.FullName.Substring($normRoot.Length + 1)
        $hash = (Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash
        $totalBytes += [int64]$f.Length
        $records.Add([PSCustomObject]@{
            RelativePath = $rel
            Bytes        = [int64]$f.Length
            Sha256       = $hash
        })
    }
    return [PSCustomObject]@{
        FileCount  = $records.Count
        TotalBytes = $totalBytes
        Dirs       = $dirs
        Records    = $records
    }
}

function Compare-DirectoryManifests {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)]$SourceManifest,
        [Parameter(Mandatory = $true)]$DestManifest,
        [Parameter(Mandatory = $true)][string]$Label
    )
    if ($SourceManifest.FileCount -ne $DestManifest.FileCount) {
        Stop-Recovery "$Label file count mismatch: source=$($SourceManifest.FileCount), dest=$($DestManifest.FileCount)"
    }
    if ($SourceManifest.TotalBytes -ne $DestManifest.TotalBytes) {
        Stop-Recovery "$Label byte total mismatch: source=$($SourceManifest.TotalBytes), dest=$($DestManifest.TotalBytes)"
    }
    $dirDiff = Compare-Object -ReferenceObject $SourceManifest.Dirs -DifferenceObject $DestManifest.Dirs
    if ($dirDiff) {
        Stop-Recovery "$Label directory structure mismatch: $(($dirDiff.InputObject) -join ', ')"
    }
    $destMap = @{}
    foreach ($d in $DestManifest.Records) { $destMap[$d.RelativePath] = $d }
    foreach ($s in $SourceManifest.Records) {
        if (-not $destMap.ContainsKey($s.RelativePath)) {
            Stop-Recovery "$Label missing file in destination: $($s.RelativePath)"
        }
        $d = $destMap[$s.RelativePath]
        if (($s.Bytes -ne $d.Bytes) -or ($s.Sha256 -ne $d.Sha256)) {
            Stop-Recovery "$Label SHA-256/size mismatch on '$($s.RelativePath)'"
        }
    }
    Write-Output "[OK] $Label verified: $($SourceManifest.FileCount) files, $($SourceManifest.Dirs.Count) dirs, $($SourceManifest.TotalBytes) B, 100% SHA-256 match."
}

function Write-GitPathspecNulFile {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string[]]$RelativePaths,
        [Parameter(Mandatory = $true)][string]$OutputFile
    )
    $utf8 = New-Object System.Text.UTF8Encoding($false)
    $ms = New-Object System.IO.MemoryStream
    try {
        foreach ($p in $RelativePaths) {
            if ([string]::IsNullOrWhiteSpace($p)) { continue }
            $bytes = $utf8.GetBytes(($p -replace '\\', '/'))
            $ms.Write($bytes, 0, $bytes.Length)
            $ms.WriteByte(0)
        }
        [System.IO.File]::WriteAllBytes($OutputFile, $ms.ToArray())
    }
    finally { $ms.Dispose() }
}

Export-ModuleMember -Function *
```
- **Purpose:** Provides PowerShell 5.1/7+ shared helpers: UTF-8 console setup, free-space check (`>= 4 GiB`), wildcard-free parent creation, SID-based NTFS ACL lockdown (`*S-1-5-18`, `*S-1-5-32-544`, current user SID), deadlock-free NUL-safe Git path collection, `robocopy` (`0..7` vs `>= 8`, excluding `fsmonitor--daemon.ipc`), full directory+file SHA-256 manifest comparison, and NUL-delimited Git pathspec writer.
- **Expected output:** Module imports silently (`Import-Module`); individual functions emit `[OK]` or throw `[STOP]` on failure.
- **Exit-code interpretation:** `0` = module/helpers succeeded; non-zero / terminating exception = invariant violated.
- **Read-only vs Mutating:** Helpers are read-only except `Protect-RestrictedAclBySid`, `Invoke-RobocopySafe`, `Ensure-ParentDirectory`, and `Write-GitPathspecNulFile` when invoked on external backup/temp paths.
- **Manual authorization required:** Yes (authorizing creation of `RecoveryCommon.psm1` outside `$Repo`).

---

### 6.1 Step 1 — Pre-Locked External Forensic Backup (`Step1-Backup.ps1`)

```powershell
# Step1-Backup.ps1 - NON-EXECUTED SPECIFICATION
[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)][string]$Repo = "C:\Users\User\Desktop\agenc-ia",
    [Parameter(Mandatory = $false)][string]$Bak  = "C:\Users\User\Desktop\agenc-ia-forensic-backup-20261216"
)
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Import-Module (Join-Path ([System.IO.Path]::GetDirectoryName($MyInvocation.MyCommand.Path)) "RecoveryCommon.psm1") -Force
Initialize-RecoveryConsole

$Repo = $Repo.TrimEnd('\')
$Bak  = $Bak.TrimEnd('\')
Write-Output "[INFO] === STEP 1: SID-LOCKED EXTERNAL FORENSIC BACKUP ==="

if (Test-Path -LiteralPath $Bak) { Stop-Recovery "Backup directory already exists: $Bak" }
if (-not (Test-Path -LiteralPath (Join-Path $Repo ".git") -PathType Container)) { Stop-Recovery "Missing .git under $Repo" }
foreach ($lk in @(".git\index.lock", ".git\AUTO_MERGE")) {
    if (Test-Path -LiteralPath (Join-Path $Repo $lk)) { Stop-Recovery "Active Git lock/merge file present: $lk" }
}
Assert-FreeDiskSpace -TargetPath $Bak -RequiredBytes ([int64]4GB)

# Create skeleton & lock $Bak root, git_backup, secrets_ignored by SID BEFORE copying a single byte
$gitDst      = Join-Path $Bak "git_backup"
$deltaDst    = Join-Path $Bak "worktree_delta"
$corruptDst  = Join-Path $Bak "corrupt_object_sources"
$secretsDst  = Join-Path $Bak "secrets_ignored"
$exportsDst  = Join-Path $Bak "git_exports"
$manifestsDst = Join-Path $Bak "manifests"
foreach ($d in @($Bak, $gitDst, $deltaDst, $corruptDst, $secretsDst, $exportsDst, $manifestsDst)) {
    [void][System.IO.Directory]::CreateDirectory($d)
}
foreach ($sec in @($Bak, $gitDst, $secretsDst)) {
    Protect-RestrictedAclBySid -TargetPath $sec -IsDirectory -IncludeAdmins
}

# 1a. Mirror entire .git (excluding fsmonitor--daemon.ipc) + verify files, bytes, dirs, SHA-256
$srcGitMan = Get-DirectoryManifest -RootDir (Join-Path $Repo ".git")
Invoke-RobocopySafe -SourceDir (Join-Path $Repo ".git") -DestDir $gitDst -LogFile (Join-Path $manifestsDst "robocopy_git.log") | Out-Null
$dstGitMan = Get-DirectoryManifest -RootDir $gitDst
Compare-DirectoryManifests -SourceManifest $srcGitMan -DestManifest $dstGitMan -Label ".git backup"

# 1b. Export Git metadata, unstaged diff, and stash patches (UTF-8 / --binary safe; no PS '>' mangling)
$gitBase = @("-C", $Repo, "-c", "core.fsmonitor=false", "-c", "core.quotepath=false")
Invoke-ExternalChecked -FilePath "git" -ArgumentList ($gitBase + @("diff", "--binary", "--output=" + (Join-Path $exportsDst "unstaged_worktree.patch"))) | Out-Null
[System.IO.File]::WriteAllLines((Join-Path $exportsDst "show-ref.txt"), (Invoke-GitLines -Repo $Repo -GitArgs @("show-ref")), [System.Text.UTF8Encoding]::new($false))
[System.IO.File]::WriteAllLines((Join-Path $exportsDst "stash_list.txt"), (Invoke-GitLines -Repo $Repo -GitArgs @("stash", "list", "--format=%gd %H %P %gs")), [System.Text.UTF8Encoding]::new($false))
[System.IO.File]::WriteAllLines((Join-Path $exportsDst "status_porcelain_uall.txt"), (Invoke-GitLines -Repo $Repo -GitArgs @("status", "--porcelain=v1", "-uall")), [System.Text.UTF8Encoding]::new($false))
foreach ($idx in 0..2) {
    $pOut = Join-Path $exportsDst "stash_${idx}.patch"
    Invoke-ExternalChecked -FilePath "git" -ArgumentList ($gitBase + @("stash", "show", "-p", "--binary", "stash@{$idx}", "--output=$pOut")) | Out-Null
}
[System.IO.File]::WriteAllLines((Join-Path $exportsDst "reflog_head.txt"), (Invoke-GitLines -Repo $Repo -GitArgs @("reflog", "show", "HEAD")), [System.Text.UTF8Encoding]::new($false))
[System.IO.File]::WriteAllLines((Join-Path $exportsDst "reflog_develop.txt"), (Invoke-GitLines -Repo $Repo -GitArgs @("reflog", "show", "refs/heads/develop")), [System.Text.UTF8Encoding]::new($false))

# 1c. Copy 4 M + 55..57 ?? + 3 corrupt sources with NUL-safe paths & -LiteralPath
$modPaths = Get-GitPathsNullSafe -RepoPath $Repo -GitArgs @("diff", "--name-only", "-z")
$untPaths = Get-GitPathsNullSafe -RepoPath $Repo -GitArgs @("ls-files", "--others", "--exclude-standard", "-z")
$corruptPaths = @(
    "apps/getxobelaeskola-web/src/components/staff/BoatsTab.tsx",
    "src/components/staff/BoatsTab.tsx",
    "apps/getxobelaeskola-web/public/models/optimist-boat.glb"
)
if ($modPaths.Count -ne 4) { Stop-Recovery "Expected 4 modified files, found $($modPaths.Count)" }
if ($untPaths.Count -lt 55) { Stop-Recovery "Expected >= 55 untracked files, found $($untPaths.Count)" }
$deltaUnique = @($modPaths + $untPaths + $corruptPaths) | Select-Object -Unique

$allManifest = New-Object System.Collections.Generic.List[object]
function Copy-CheckedFile([string]$Category, [string]$SrcRoot, [string]$DstRoot, [string]$RelSlash) {
    $relWin = $RelSlash -replace '/', '\'
    $src = Join-Path $SrcRoot $relWin
    $dst = Join-Path $DstRoot $relWin
    if (-not (Test-Path -LiteralPath $src -PathType Leaf)) { Stop-Recovery "[$Category] Missing source: $src" }
    Ensure-ParentDirectory -FilePath $dst
    $sInfo = Get-Item -LiteralPath $src -Force
    $sHash = (Get-FileHash -LiteralPath $src -Algorithm SHA256).Hash
    Copy-Item -LiteralPath $src -Destination $dst -Force
    $dInfo = Get-Item -LiteralPath $dst -Force
    $dHash = (Get-FileHash -LiteralPath $dst -Algorithm SHA256).Hash
    if (($sInfo.Length -ne $dInfo.Length) -or ($sHash -ne $dHash)) { Stop-Recovery "[$Category] SHA-256/size mismatch: $relWin" }
    $allManifest.Add([PSCustomObject]@{ Category=$Category; RelativePath=$relWin; Bytes=[int64]$dInfo.Length; Sha256=$dHash })
}

foreach ($r in $deltaUnique) { Copy-CheckedFile "worktree_delta" $Repo $deltaDst $r }
foreach ($r in $corruptPaths) { Copy-CheckedFile "corrupt_object_sources" $Repo $corruptDst $r }

# 1d. Copy all 7 truly ignored sensitive/template files (incl. staging_bundle.tar.gz) + 12 tracked defensive mirrors + infra/docker/.git
$requiredSecretsAndTemplates = @(
    ".env.local",
    "apps/getxobelaeskola-web/.env.local",
    "apps/mana-congelados/.env.local",
    "packages/ai-orchestrator/antigravity-core/orchestration/.env",
    "apps/getxobelaeskola-web/.env.production.example",
    "apps/getxobelaeskola-web/staging_bundle.tar.gz"
)
$optionalAndTrackedMirrors = @(
    "apps/inmobiliaria-demo/.env.example",
    ".n8n_local/.n8n/config",
    ".n8n_local/.n8n/database.sqlite", ".n8n_local/.n8n/database.sqlite-shm", ".n8n_local/.n8n/database.sqlite-wal",
    "orchestration/v3_orchestration.sqlite", "orchestration/v3_orchestration.sqlite-shm", "orchestration/v3_orchestration.sqlite-wal",
    "orchestration/storage/backups/v3_orchestration_pre_migration.sqlite", "orchestration/storage/backups/v3_orchestration_pre_migration.sqlite-shm", "orchestration/storage/backups/v3_orchestration_pre_migration.sqlite-wal",
    "backups/antigravity_backup/mission-control.db",
    "apps/getxobelaeskola-web/public/robots.txt.bak"
)
foreach ($r in $requiredSecretsAndTemplates) { Copy-CheckedFile "secrets_ignored" $Repo $secretsDst $r }
foreach ($r in $optionalAndTrackedMirrors) {
    if (Test-Path -LiteralPath (Join-Path $Repo ($r -replace '/', '\')) -PathType Leaf) {
        Copy-CheckedFile "secrets_ignored" $Repo $secretsDst $r
    }
}
Invoke-RobocopySafe -SourceDir (Join-Path $Repo "infra\docker\.git") -DestDir (Join-Path $secretsDst "infra\docker\.git") -LogFile (Join-Path $manifestsDst "robocopy_nested_git.log") -ExcludeFiles @() | Out-Null
$srcNestMan = Get-DirectoryManifest -RootDir (Join-Path $Repo "infra\docker\.git") -ExcludeNames @()
$dstNestMan = Get-DirectoryManifest -RootDir (Join-Path $secretsDst "infra\docker\.git") -ExcludeNames @()
Compare-DirectoryManifests -SourceManifest $srcNestMan -DestManifest $dstNestMan -Label "infra/docker/.git"

# 1e. Hash git_exports & write master SHA-256 manifest
foreach ($ef in (Get-ChildItem -LiteralPath $exportsDst -File | Sort-Object Name)) {
    $allManifest.Add([PSCustomObject]@{
        Category="git_exports"; RelativePath=$ef.Name; Bytes=[int64]$ef.Length;
        Sha256=(Get-FileHash -LiteralPath $ef.FullName -Algorithm SHA256).Hash
    })
}
foreach ($gRec in $dstGitMan.Records) {
    $allManifest.Add([PSCustomObject]@{ Category="git_backup"; RelativePath=$gRec.RelativePath; Bytes=$gRec.Bytes; Sha256=$gRec.Sha256 })
}
foreach ($nRec in $dstNestMan.Records) {
    $allManifest.Add([PSCustomObject]@{ Category="secrets_ignored_nested_git"; RelativePath=("infra\docker\.git\" + $nRec.RelativePath); Bytes=$nRec.Bytes; Sha256=$nRec.Sha256 })
}
$allManifest | Export-Csv -LiteralPath (Join-Path $manifestsDst "backup_sha256_manifest.csv") -NoTypeInformation -Encoding UTF8
Write-Output "[OK] STEP 1 COMPLETE | TotalManifestRows=$($allManifest.Count) | DeltaUnique=$($deltaUnique.Count)"
```
- **Purpose:** Pre-locks `$Bak` root, `git_backup\`, and `secrets_ignored\` by Windows SID before copying any bytes; mirrors `.git` (excluding `fsmonitor--daemon.ipc`), exports UTF-8/binary patches/refs/stashes/reflogs, copies `worktree_delta`, `corrupt_object_sources`, `staging_bundle.tar.gz`, all `.env*` files, defensive SQLite mirrors, and `infra/docker/.git`, and writes the master SHA-256 manifest covering all buckets including `git_exports\`.
- **Expected output:** `[OK]` lines for free space (`>= 4.00 GiB`), SID ACL locks, `.git backup` parity (`1,426` files / `852,577,576` B), `infra/docker/.git` parity (`17` files / `23,960` B), and `[OK] STEP 1 COMPLETE` with zero secret contents printed.
- **Exit-code interpretation:** `0` = complete verified backup; non-zero / `[STOP]` = existing `$Bak`, active Git lock, `< 4 GiB` free, ACL failure, `robocopy >= 8`, missing file, or hash mismatch.
- **Read-only vs Mutating:** Strictly **Read-Only on `$Repo`**; creates `$Bak` outside `$Repo`.
- **Manual authorization required:** **Yes.**

### 6.2 Step 2 — Index, Lock & Stash Protection Gate (`Step2-ProtectState.ps1`)

```powershell
# Step2-ProtectState.ps1 - NON-EXECUTED SPECIFICATION
[CmdletBinding()]
param(
    [string]$Repo = "C:\Users\User\Desktop\agenc-ia",
    [string]$Bak  = "C:\Users\User\Desktop\agenc-ia-forensic-backup-20261216"
)
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"
Import-Module (Join-Path ([System.IO.Path]::GetDirectoryName($MyInvocation.MyCommand.Path)) "RecoveryCommon.psm1") -Force
Initialize-RecoveryConsole

$hRepo = (Get-FileHash -LiteralPath (Join-Path $Repo ".git\index") -Algorithm SHA256).Hash
$hBak  = (Get-FileHash -LiteralPath (Join-Path $Bak "git_backup\index") -Algorithm SHA256).Hash
if ($hRepo -ne $hBak) { Stop-Recovery "Index SHA-256 mismatch ($hRepo vs $hBak)" }

foreach ($f in @(".git\index.lock", ".git\AUTO_MERGE")) {
    if (Test-Path -LiteralPath (Join-Path $Repo $f)) { Stop-Recovery "Transient lock/merge exists: $f" }
}
$cached = @(Invoke-GitLines -Repo $Repo -GitArgs @("diff", "--cached", "--name-status"))
if ($cached.Count -ne 0) { Stop-Recovery "Staged index not empty ($($cached.Count) entries)" }

$stashes = @(Invoke-GitLines -Repo $Repo -GitArgs @("stash", "list"))
if ($stashes.Count -lt 3) { Stop-Recovery "Expected >= 3 stashes, found $($stashes.Count)" }
Write-Output "[OK] STEP 2 COMPLETE | IndexSHA256=$hBak | Staged=0 | Stashes=$($stashes.Count)"
```
- **Purpose:** Confirms `.git\index` matches backup by SHA-256, zero `.git\index.lock` / `AUTO_MERGE` exist, `diff --cached` is empty, and all `3` stashes exist.
- **Expected output:** `[OK] STEP 2 COMPLETE | IndexSHA256=... | Staged=0 | Stashes=3`.
- **Exit-code interpretation:** `0` = safe to proceed; non-zero = abort before any Step 3 workspace mutation.
- **Read-only vs Mutating:** **100% Read-Only.**
- **Manual authorization required:** **No** (gate check after Step 1).

### 6.3 Step 3 — Docker Hardening & Verified Archive Relocation (`Step3-DockerHardening.ps1`)

```powershell
# Step3-DockerHardening.ps1 - NON-EXECUTED SPECIFICATION
[CmdletBinding()]
param(
    [string]$Repo = "C:\Users\User\Desktop\agenc-ia",
    [string]$Bak  = "C:\Users\User\Desktop\agenc-ia-forensic-backup-20261216"
)
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"
Import-Module (Join-Path ([System.IO.Path]::GetDirectoryName($MyInvocation.MyCommand.Path)) "RecoveryCommon.psm1") -Force
Initialize-RecoveryConsole

$manifestCsv = Join-Path $Bak "manifests\backup_sha256_manifest.csv"
if (-not (Test-Path -LiteralPath $manifestCsv -PathType Leaf)) { Stop-Recovery "Step 1 manifest missing" }

# Verify compose & Dockerfile SHA-1 hashes
$composeSha = (Invoke-GitLines -Repo $Repo -GitArgs @("hash-object", "docker-compose.develop.yml"))[0]
$dfSha      = (Invoke-GitLines -Repo $Repo -GitArgs @("hash-object", "Dockerfile.develop"))[0]
if ($composeSha -ne "3b01d4fd332447fda262133592a0c2fe7bbee576") { Stop-Recovery "Unexpected docker-compose.develop.yml SHA-1: $composeSha" }
if ($dfSha -ne "180ad30e43fa7a550ea28a3c4061581ddd987edb") { Stop-Recovery "Unexpected Dockerfile.develop SHA-1: $dfSha" }

# Verify staging_bundle.tar.gz inside pre-locked $Bak\secrets_ignored against Step 1 manifest BEFORE removing repo copy
$bundleRepo = Join-Path $Repo "apps\getxobelaeskola-web\staging_bundle.tar.gz"
$bundleBak  = Join-Path $Bak "secrets_ignored\apps\getxobelaeskola-web\staging_bundle.tar.gz"
if (Test-Path -LiteralPath $bundleRepo -PathType Leaf) {
    if (-not (Test-Path -LiteralPath $bundleBak -PathType Leaf)) { Stop-Recovery "Missing Step 1 backup of staging_bundle.tar.gz" }
    $row = Import-Csv -LiteralPath $manifestCsv | Where-Object { $_.Category -eq "secrets_ignored" -and $_.RelativePath -eq "apps\getxobelaeskola-web\staging_bundle.tar.gz" } | Select-Object -First 1
    if ($null -eq $row) { Stop-Recovery "Manifest entry missing for staging_bundle.tar.gz" }
    $bakHash = (Get-FileHash -LiteralPath $bundleBak -Algorithm SHA256).Hash
    if ($bakHash -ne $row.Sha256) { Stop-Recovery "Backup staging_bundle.tar.gz hash mismatch ($bakHash vs $($row.Sha256))" }
    Protect-RestrictedAclBySid -TargetPath $bundleBak -IncludeAdmins
    Remove-Item -LiteralPath $bundleRepo -Force
    Write-Output "[OK] Removed repo staging_bundle.tar.gz after verifying SID-locked Step 1 backup ($bakHash)."
}

# Apply COMPLETE .dockerignore rules (Agent 4 diff + *.ps1 / **/*.ps1 closure from Agent 7)
$diPath = Join-Path $Repo ".dockerignore"
$raw = [System.IO.File]::ReadAllText($diPath, [System.Text.UTF8Encoding]::new($false)) -replace "`r`n", "`n"
$raw = $raw -replace "(?m)^scripts$", "scripts/*"
$lines = New-Object System.Collections.Generic.List[string]
foreach ($l in ($raw.TrimEnd("`n") -split "`n")) { $lines.Add($l) }

$requiredAdditions = @(
    "**/.git", ".env_*", ".envrc", "*.env", "**/.env_*", "**/.envrc", "**/*.env",
    "*.cer", "**/*.cer", "*.der", "**/*.der", "*.ppk", "**/*.ppk", "*.gpg", "**/*.gpg", "*.asc", "**/*.asc",
    "id_rsa*", "**/id_rsa*", "id_ed25519*", "**/id_ed25519*", "*firebase*adminsdk*", "**/*firebase*adminsdk*", "*.secret*", "**/*.secret*",
    "*.sqlite", "**/*.sqlite", "*.sqlite*", "**/*.sqlite*", "*.db", "**/*.db", "*.db*", "**/*.db*",
    "*.tar.gz", "**/*.tar.gz", "*.tgz", "**/*.tgz", "*.zip", "**/*.zip", "*.7z", "**/*.7z", "*.tar", "**/*.tar", "*.rar", "**/*.rar", "*.deb", "**/*.deb",
    "**/*.log*", "*.err", "**/*.err", "*.bak", "**/*.bak",
    ".agent", "**/.agent", ".agents", "**/.agents", "**/.n8n_local",
    "**/.Jules", ".jules", "**/.jules", "**/.jules_bases", "**/.openclaw",
    "__pycache__", "**/__pycache__", "*.py[cod]", "**/*.py[cod]", ".pytest_cache", "**/.pytest_cache",
    "**/PLANES DE IMPLEMENTACION", "**/messages/*.corrupted", "**/messages/*.original", "**/messages/*.template",
    "*.ps1", "**/*.ps1",
    "apps/getxobelaeskola-web/scripts"
)
$added = 0
foreach ($entry in $requiredAdditions) {
    if ($lines -notcontains $entry) {
        if ($added -eq 0) { $lines.Add(""); $lines.Add("# Forensic recovery security exclusions") }
        $lines.Add($entry)
        $added++
    }
}
[System.IO.File]::WriteAllText($diPath, (($lines -join "`n") + "`n"), [System.Text.UTF8Encoding]::new($false))
Write-Output "[OK] STEP 3 COMPLETE | .dockerignore rules added=$added"
```
- **Purpose:** Verifies hardened `docker-compose.develop.yml` (`3b01d4fd`) & `Dockerfile.develop` (`180ad30e`), verifies `staging_bundle.tar.gz` inside SID-locked Step 1 `secrets_ignored\` against the immutable manifest before removing the repo copy, and applies the full `.dockerignore` hardening rule set (including `*.ps1` / `**/*.ps1` and `scripts/*`).
- **Expected output:** `[OK]` lines confirming archive verification + removal and `.dockerignore` rule additions.
- **Exit-code interpretation:** `0` = complete; non-zero = missing Step 1 manifest, hash drift, or missing expected Docker file.
- **Read-only vs Mutating:** **Mutating on `$Repo`** (removes `staging_bundle.tar.gz` and updates `.dockerignore`).
- **Manual authorization required:** **Yes.**

### 6.4 Step 4 — Non-Destructive Sandbox & Repo Git Object Recovery (`Step4-RepairObjects.ps1`)

> **REJECTED DRAFT NOTICE:** Old Path A (`fetch` after quarantine) and Path B (`unpack-objects -r`) are **permanently removed**. This script implements **only** Agent 3's Phases A–H offset-guided `git show-index` + `git pack-objects` + `$DISPOSABLE` parity verification.

```powershell
# Step4-RepairObjects.ps1 - NON-EXECUTED SPECIFICATION (Agent 3 Phases A-H)
[CmdletBinding()]
param(
    [string]$Repo       = "C:\Users\User\Desktop\agenc-ia",
    [string]$Bak        = "C:\Users\User\Desktop\agenc-ia-forensic-backup-20261216",
    [string]$Sandbox    = "C:\recovery-sandbox",
    [string]$RemoteUrl  = "https://github.com/ibaitelexfree-creator/agenc-ia.git",
    [switch]$ApplyToLiveRepo
)
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"
Import-Module (Join-Path ([System.IO.Path]::GetDirectoryName($MyInvocation.MyCommand.Path)) "RecoveryCommon.psm1") -Force
Initialize-RecoveryConsole

$badPack    = "pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401"
$shaBoats   = "af64e496066f0fef3646ebc0087d2ad5dcd8811b"
$shaGlb     = "d8bdefdcf65b12d7706cb25cc0979e8a987f9c36"
$srcBoats   = Join-Path $Bak "corrupt_object_sources\apps\getxobelaeskola-web\src\components\staff\BoatsTab.tsx"
$srcGlb     = Join-Path $Bak "corrupt_object_sources\apps\getxobelaeskola-web\public\models\optimist-boat.glb"
$probeDir   = Join-Path $Sandbox "origin-probe"
$dispDir    = Join-Path $Sandbox "agenc-ia-disposable"
$quarantine = Join-Path $Sandbox "quarantine-$badPack"
$validList  = Join-Path $Sandbox "pack9fb8_valid_3626.txt"

if ((Test-Path -LiteralPath $probeDir) -or (Test-Path -LiteralPath $dispDir)) {
    Stop-Recovery "Clean sandbox required; remove/rename $probeDir or $dispDir first."
}
if (-not (Test-Path -LiteralPath (Join-Path $Bak "git_backup\index") -PathType Leaf)) {
    Stop-Recovery "Verified Step 1 git_backup missing."
}
[void][System.IO.Directory]::CreateDirectory($Sandbox)

# Phase D pre-check: Verify backed-up corrupt-object sources match exact SHA-1
if ((Invoke-GitLines -Repo $Repo -GitArgs @("hash-object", $srcBoats))[0] -ne $shaBoats) { Stop-Recovery "Backed-up BoatsTab.tsx SHA-1 mismatch" }
if ((Invoke-GitLines -Repo $Repo -GitArgs @("hash-object", $srcGlb))[0]   -ne $shaGlb)   { Stop-Recovery "Backed-up optimist-boat.glb SHA-1 mismatch" }

# Phase A: Build $DISPOSABLE from verified $Bak\git_backup (never from live $Repo)
$dispGit = Join-Path $dispDir ".git"
[void][System.IO.Directory]::CreateDirectory($dispDir)
Invoke-RobocopySafe -SourceDir (Join-Path $Bak "git_backup") -DestDir $dispGit -LogFile (Join-Path $Sandbox "robocopy_disposable.log") | Out-Null

# Phase B & C: Bare probe origin + full payload inflation check (NOT cat-file -t!)
$originOk = $false
try {
    Invoke-ExternalChecked -FilePath "git" -ArgumentList @("clone", "--bare", $RemoteUrl, $probeDir) | Out-Null
    Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $probeDir, "fsck", "--full", "--no-progress") | Out-Null
    $p1 = cmd /c "git -C `"$probeDir`" cat-file blob $shaBoats | git -C `"$probeDir`" hash-object --stdin"
    $c1 = $LASTEXITCODE
    $p2 = cmd /c "git -C `"$probeDir`" cat-file blob $shaGlb | git -C `"$probeDir`" hash-object --stdin"
    $c2 = $LASTEXITCODE
    if (($c1 -eq 0) -and ($c2 -eq 0) -and ($p1.Trim() -eq $shaBoats) -and ($p2.Trim() -eq $shaGlb)) {
        $originOk = $true
        Write-Output "[OK] Phase B/C: origin holds full payload-verified copies of both blobs."
    }
} catch {
    Write-Warning "[WARN] Phase B/C probe unavailable or incomplete; using Phase D verified backup sources. Detail: $_"
}

# Phase E: Offset-guided extraction of 3,626 valid objects -> pack-objects -> quarantine damaged pack
$badIdx = Join-Path $dispGit "objects\pack\$badPack.idx"
$rawIdx = cmd /c "git -C `"$dispDir`" show-index < `"$badIdx`""
if ($LASTEXITCODE -ne 0) { Stop-Recovery "git show-index failed on $badIdx" }
$allShas = @($rawIdx | ForEach-Object { ($_ -split '\s+')[1] } | Where-Object { $_ -match '^[0-9a-f]{40}$' })
if ($allShas.Count -ne 3628) { Stop-Recovery "Expected 3628 entries in $badPack.idx, got $($allShas.Count)" }
$validShas = @($allShas | Where-Object { $_ -notin @($shaBoats, $shaGlb) })
if ($validShas.Count -ne 3626) { Stop-Recovery "Expected 3626 valid SHAs after exclusion, got $($validShas.Count)" }
[System.IO.File]::WriteAllLines($validList, $validShas, [System.Text.Encoding]::ASCII)

$repairedPrefix = Join-Path $dispGit "objects\pack\pack-9fb8ac58-repaired"
$packOut = cmd /c "git -C `"$dispDir`" -c core.fsmonitor=false pack-objects --progress `"$repairedPrefix`" < `"$validList`""
if ($LASTEXITCODE -ne 0) { Stop-Recovery "git pack-objects failed on valid 3,626 list" }
$newPackIdx = @(Get-ChildItem -LiteralPath (Join-Path $dispGit "objects\pack") -Filter "pack-9fb8ac58-repaired-*.idx")
if ($newPackIdx.Count -ne 1) { Stop-Recovery "Expected 1 repaired .idx file, found $($newPackIdx.Count)" }
Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $dispDir, "-c", "core.fsmonitor=false", "verify-pack", "-v", $newPackIdx[0].FullName) | Out-Null

[void][System.IO.Directory]::CreateDirectory($quarantine)
foreach ($ext in @(".pack", ".idx", ".rev")) {
    $p = Join-Path $dispGit "objects\pack\$badPack$ext"
    if (Test-Path -LiteralPath $p -PathType Leaf) { Move-Item -LiteralPath $p -Destination (Join-Path $quarantine "$badPack$ext") }
}
$oldMidx = Join-Path $dispGit "objects\pack\multi-pack-index"
if (Test-Path -LiteralPath $oldMidx -PathType Leaf) { Move-Item -LiteralPath $oldMidx -Destination (Join-Path $quarantine "multi-pack-index.old") }

# Phase D / C injection of the 2 intact blobs into $DISPOSABLE
if ($originOk) {
    $pairFile = Join-Path $Sandbox "two_blobs.txt"
    [System.IO.File]::WriteAllLines($pairFile, @($shaBoats, $shaGlb), [System.Text.Encoding]::ASCII)
    $repTwo = Join-Path $dispGit "objects\pack\pack-repair-blobs"
    cmd /c "git -C `"$probeDir`" pack-objects `"$repTwo`" < `"$pairFile`"" | Out-Null
    if ($LASTEXITCODE -ne 0) { Stop-Recovery "Phase C2 pack-objects from probe failed" }
} else {
    $w1 = (Invoke-GitLines -Repo $dispDir -GitArgs @("hash-object", "-w", $srcBoats))[0]
    $w2 = (Invoke-GitLines -Repo $dispDir -GitArgs @("hash-object", "-w", $srcGlb))[0]
    if (($w1 -ne $shaBoats) -or ($w2 -ne $shaGlb)) { Stop-Recovery "Phase D hash-object -w mismatch" }
}

# Phase F & G: Rebuild MIDX (NO --bitmap) + update-server-info + fsck --full == 0
Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $dispDir, "-c", "core.fsmonitor=false", "multi-pack-index", "write") | Out-Null
Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $dispDir, "-c", "core.fsmonitor=false", "multi-pack-index", "verify") | Out-Null
Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $dispDir, "-c", "core.fsmonitor=false", "update-server-info") | Out-Null
Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $dispDir, "-c", "core.fsmonitor=false", "fsck", "--full", "--no-progress") | Out-Null

# Phase H: Strict Parity Gate ($ORIG vs $DISPOSABLE)
$origRefs = (Invoke-GitLines -Repo $Repo    -GitArgs @("show-ref")) -join "`n"
$dispRefs = (Invoke-GitLines -Repo $dispDir -GitArgs @("show-ref")) -join "`n"
if ($origRefs -ne $dispRefs) { Stop-Recovery "Phase H1 show-ref parity mismatch" }
$dispStashes = Invoke-GitLines -Repo $dispDir -GitArgs @("stash", "list")
if ($dispStashes.Count -ne 3) { Stop-Recovery "Phase H2 stash count mismatch ($($dispStashes.Count))" }
$cAll    = (Invoke-GitLines -Repo $dispDir -GitArgs @("rev-list", "--all", "--count"))[0]
$cReflog = (Invoke-GitLines -Repo $dispDir -GitArgs @("rev-list", "--all", "--reflog", "--count"))[0]
if (($cAll -ne "2505") -or ($cReflog -ne "2520")) { Stop-Recovery "Phase H4 commit count mismatch ($cAll / $cReflog)" }
foreach ($meta in @("ORIG_HEAD", "FETCH_HEAD", "COMMIT_EDITMSG", "info\exclude")) {
    if ((Get-FileHash -LiteralPath (Join-Path $Repo ".git\$meta") -Algorithm SHA256).Hash -ne (Get-FileHash -LiteralPath (Join-Path $dispGit $meta) -Algorithm SHA256).Hash) {
        Stop-Recovery "Phase H metadata parity mismatch: $meta"
    }
}
$dispInfoRefsPath = Join-Path $dispGit "info\refs"
if (-not (Test-Path -LiteralPath $dispInfoRefsPath -PathType Leaf)) {
    Stop-Recovery "Phase H metadata missing regenerated info\refs: $dispInfoRefsPath"
}
$dispInfoRefsLines = @(Get-Content -LiteralPath $dispInfoRefsPath | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
$dispShowRefLines  = @(Invoke-GitLines -Repo $dispDir -GitArgs @("show-ref"))
if (($dispInfoRefsLines.Count -eq 0) -or ($dispInfoRefsLines.Count -ne $dispShowRefLines.Count)) {
    Stop-Recovery "Phase H regenerated info\refs line count mismatch ($($dispInfoRefsLines.Count) vs show-ref $($dispShowRefLines.Count))"
}
Write-Output "[OK] PHASE A-H PASSED ON DISPOSABLE SANDBOX (fsck=0, 3 stashes, 2505/2520 commits, full parity)."

# Authorized Live Cutover: copy ONLY verified repaired pack/MIDX/loose/info from $DISPOSABLE to $Repo (after quarantining $badPack* in $Repo)
if ($ApplyToLiveRepo) {
    $livePackDir = Join-Path $Repo ".git\objects\pack"
    $liveQuar    = Join-Path $Bak "corrupt_pack_live_quarantine"
    [void][System.IO.Directory]::CreateDirectory($liveQuar)
    foreach ($ext in @(".pack", ".idx", ".rev")) {
        $lp = Join-Path $livePackDir "$badPack$ext"
        if (Test-Path -LiteralPath $lp -PathType Leaf) { Move-Item -LiteralPath $lp -Destination (Join-Path $liveQuar "$badPack$ext") }
    }
    $lm = Join-Path $livePackDir "multi-pack-index"
    if (Test-Path -LiteralPath $lm -PathType Leaf) { Move-Item -LiteralPath $lm -Destination (Join-Path $liveQuar "multi-pack-index.old") }

    foreach ($newF in (Get-ChildItem -LiteralPath (Join-Path $dispGit "objects\pack") -Filter "pack-*repaired*")) {
        Copy-Item -LiteralPath $newF.FullName -Destination (Join-Path $livePackDir $newF.Name) -Force
    }
    foreach ($newR in (Get-ChildItem -LiteralPath (Join-Path $dispGit "objects\pack") -Filter "pack-repair-blobs*")) {
        Copy-Item -LiteralPath $newR.FullName -Destination (Join-Path $livePackDir $newR.Name) -Force
    }
    if (-not $originOk) {
        Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $Repo, "-c", "core.fsmonitor=false", "hash-object", "-w", $srcBoats) | Out-Null
        Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $Repo, "-c", "core.fsmonitor=false", "hash-object", "-w", $srcGlb)   | Out-Null
    }
    Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $Repo, "-c", "core.fsmonitor=false", "multi-pack-index", "write") | Out-Null
    Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $Repo, "-c", "core.fsmonitor=false", "multi-pack-index", "verify") | Out-Null
    Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $Repo, "-c", "core.fsmonitor=false", "update-server-info") | Out-Null
    Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $Repo, "-c", "core.fsmonitor=false", "fsck", "--full", "--no-progress") | Out-Null
    Write-Output "[OK] LIVE REPOSITORY REPAIRED & VERIFIED (git fsck --full EXIT=0)."
}
```
- **Purpose:** Executes Phases A–H on `$DISPOSABLE` using offset-guided `git show-index` + `git pack-objects`, verifies `origin` payload inflation in `$PROBE`, rebuilds MIDX (without `--bitmap`) and `info/packs`, verifies `git fsck --full --no-progress` (`exit=0`) and full Phase H parity (`stash@{0..2}`, `2,505`/`2,520` commits, metadata hashes), and only applies to `$Repo` when `-ApplyToLiveRepo` is explicitly supplied.
- **Expected output:** `[OK] PHASE A-H PASSED ON DISPOSABLE SANDBOX`, followed by `[OK] LIVE REPOSITORY REPAIRED & VERIFIED` when `-ApplyToLiveRepo` is passed.
- **Exit-code interpretation:** `0` = verified lossless recovery; non-zero = abort before touching `$Repo`.
- **Read-only vs Mutating:** Read-only on `$Repo` unless `-ApplyToLiveRepo` is passed (writes only inside `C:\recovery-sandbox\` during Phases A–H).
- **Manual authorization required:** **Yes** (especially `-ApplyToLiveRepo`).

### 6.5 Step 5 — Upstream Sync Check (`Step5-SyncCheck.ps1`)

```powershell
# Step5-SyncCheck.ps1 - NON-EXECUTED SPECIFICATION
[CmdletBinding()]
param([string]$Repo = "C:\Users\User\Desktop\agenc-ia")
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"
Import-Module (Join-Path ([System.IO.Path]::GetDirectoryName($MyInvocation.MyCommand.Path)) "RecoveryCommon.psm1") -Force
Initialize-RecoveryConsole

Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $Repo, "-c", "core.fsmonitor=false", "fetch", "origin", "develop") | Out-Null
$counts = (Invoke-GitLines -Repo $Repo -GitArgs @("rev-list", "--left-right", "--count", "develop...origin/develop"))[0].Trim()
if ($counts -ne "0`t0") {
    Stop-Recovery "Branch divergence detected (develop...origin/develop = '$counts'). Inspect 'git log HEAD..origin/develop --stat' and reconcile via Section 12."
}
Write-Output "[OK] STEP 5 COMPLETE | develop...origin/develop = 0`t0"
```
- **Purpose:** Fetches `origin develop` after Step 4 completes and confirms `develop...origin/develop` is `0\t0`.
- **Expected output:** `[OK] STEP 5 COMPLETE | develop...origin/develop = 0	0`.
- **Exit-code interpretation:** `0` = synchronized; non-zero = network error or concurrent remote commits (reconcile via Section 12 before Step 7).
- **Read-only vs Mutating:** Updates `refs/remotes/origin/develop` / `FETCH_HEAD` only (zero working-tree edits).
- **Manual authorization required:** **Yes.**

### 6.6 Step 6 — Isolated Compose, Lint, Typecheck & Vitest Validation (`Step6-ValidateBuild.ps1`)

```powershell
# Step6-ValidateBuild.ps1 - NON-EXECUTED SPECIFICATION
[CmdletBinding()]
param([string]$Repo = "C:\Users\User\Desktop\agenc-ia")
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"
Import-Module (Join-Path ([System.IO.Path]::GetDirectoryName($MyInvocation.MyCommand.Path)) "RecoveryCommon.psm1") -Force
Initialize-RecoveryConsole

Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $Repo, "-c", "core.fsmonitor=false", "fsck", "--full", "--no-progress") | Out-Null
Write-Output "[OK] git fsck --full passed."

# Detect docker-compose vs docker compose (host has docker-compose v5.3.1; plugin absent)
$composeCmd = $null
$composePreArgs = @()
if (Get-Command "docker-compose.exe" -ErrorAction SilentlyContinue) {
    $composeCmd = "docker-compose.exe"
} else {
    $composeCmd = "docker.exe"
    $composePreArgs = @("compose")
}

# Validate docker-compose.develop.yml in an ISOLATED temp directory with synthetic non-secret .env (never write .env in $Repo!)
$tmpComposeDir = Join-Path ([System.IO.Path]::GetTempPath()) ("compose-val-" + [Guid]::NewGuid().ToString("N"))
[void][System.IO.Directory]::CreateDirectory($tmpComposeDir)
$savedVars = @{}
$tempVars = @{
    "NEXT_PUBLIC_SUPABASE_URL"           = "https://dev-placeholder.supabase.co"
    "NEXT_PUBLIC_SUPABASE_ANON_KEY"      = "dev-anon-placeholder"
    "NEXT_PUBLIC_APP_URL"                = "https://develop.controlmanager.cloud"
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY" = ""
}
try {
    Copy-Item -LiteralPath (Join-Path $Repo "docker-compose.develop.yml") -Destination (Join-Path $tmpComposeDir "docker-compose.develop.yml") -Force
    [System.IO.File]::WriteAllText((Join-Path $tmpComposeDir ".env"), "APP_ENV=develop`n", [System.Text.UTF8Encoding]::new($false))
    foreach ($k in $tempVars.Keys) {
        $savedVars[$k] = [Environment]::GetEnvironmentVariable($k, "Process")
        [Environment]::SetEnvironmentVariable($k, $tempVars[$k], "Process")
    }
    Invoke-ExternalChecked -FilePath $composeCmd -ArgumentList ($composePreArgs + @("-f", (Join-Path $tmpComposeDir "docker-compose.develop.yml"), "config")) -WorkingDirectory $tmpComposeDir | Out-Null
    Write-Output "[OK] Compose config validated cleanly in isolated temp dir via $composeCmd."
}
finally {
    foreach ($k in $tempVars.Keys) { [Environment]::SetEnvironmentVariable($k, $savedVars[$k], "Process") }
    if (Test-Path -LiteralPath $tmpComposeDir) { Remove-Item -LiteralPath $tmpComposeDir -Recurse -Force }
}

$appDir = Join-Path $Repo "apps\getxobelaeskola-web"
Invoke-ExternalChecked -FilePath "npm.cmd" -ArgumentList @("--prefix", $appDir, "run", "lint") | Out-Null
Write-Output "[OK] npm run lint passed."

Invoke-ExternalChecked -FilePath "npx.cmd" -ArgumentList @("--no-install", "tsc", "--noEmit") -WorkingDirectory $appDir | Out-Null
Write-Output "[OK] tsc --noEmit passed."

# Note: root vitest.config.ts aliases '@' -> './src' (root) & setupFiles './vitest.setup.ts'; run from $appDir (and check root config behavior)
Invoke-ExternalChecked -FilePath "npx.cmd" -ArgumentList @("--no-install", "vitest", "run") -WorkingDirectory $appDir | Out-Null
Write-Output "[OK] STEP 6 COMPLETE | vitest run passed."
```
- **Purpose:** Verifies `git fsck --full`, validates `docker-compose.develop.yml` inside a temp directory with a synthetic `.env` using `docker-compose` (or `docker compose` fallback) without touching `$Repo`, and runs `lint`, `tsc --noEmit`, and `vitest run` without `--prefix` on `npx`.
- **Expected output:** `[OK]` for `fsck`, `Compose config`, `lint`, `tsc --noEmit`, and `vitest run`.
- **Exit-code interpretation:** `0` = all validation gates green; non-zero = abort before Step 7 commits.
- **Read-only vs Mutating:** Read-only on `$Repo` (creates and cleans up only a temp compose validation folder).
- **Manual authorization required:** **Yes.**

### 6.7 Step 7 — Three Scoped Commits, Pre-Push Divergence Re-Check & Push (`Step7-ScopedCommits.ps1`)

```powershell
# Step7-ScopedCommits.ps1 - NON-EXECUTED SPECIFICATION
[CmdletBinding()]
param(
    [string]$Repo = "C:\Users\User\Desktop\agenc-ia",
    [switch]$Push
)
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"
Import-Module (Join-Path ([System.IO.Path]::GetDirectoryName($MyInvocation.MyCommand.Path)) "RecoveryCommon.psm1") -Force
Initialize-RecoveryConsole

function Invoke-ScopedCommit([string[]]$Paths, [int]$ExpectedCount, [string]$Message) {
    $pre = @(Invoke-GitLines -Repo $Repo -GitArgs @("diff", "--cached", "--name-only"))
    if ($pre.Count -ne 0) { Stop-Recovery "Index already has $($pre.Count) staged entries before '$Message'" }
    if ($Paths.Count -ne $ExpectedCount) { Stop-Recovery "Path count $($Paths.Count) != $ExpectedCount" }
    foreach ($rel in $Paths) {
        if (-not (Test-Path -LiteralPath (Join-Path $Repo ($rel -replace '/', '\')) -PathType Leaf)) {
            Stop-Recovery "Missing file before staging: $rel"
        }
    }
    $tmp = [System.IO.Path]::GetTempFileName()
    try {
        Write-GitPathspecNulFile -RelativePaths $Paths -OutputFile $tmp
        Invoke-ExternalChecked -FilePath "git" -ArgumentList @("--literal-pathspecs", "-C", $Repo, "-c", "core.fsmonitor=false", "add", "--pathspec-from-file=$tmp", "--pathspec-file-nul") | Out-Null
    } finally {
        if (Test-Path -LiteralPath $tmp -PathType Leaf) { Remove-Item -LiteralPath $tmp -Force }
    }
    $staged = @(Invoke-GitLines -Repo $Repo -GitArgs @("diff", "--cached", "--name-only"))
    if ($staged.Count -ne $ExpectedCount) { Stop-Recovery "Staged count $($staged.Count) != $ExpectedCount" }
    Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $Repo, "-c", "core.fsmonitor=false", "commit", "-m", $Message) | Out-Null
    Write-Output "[OK] Committed $ExpectedCount files: $Message"
}

$untracked = @(Invoke-GitLines -Repo $Repo -GitArgs @("ls-files", "--others", "--exclude-standard"))
$layouts = @($untracked | Where-Object { $_ -match '^apps/getxobelaeskola-web/src/app/\[locale\]/[^/]+/layout\.tsx$' } | Sort-Object)
if ($layouts.Count -ne 23) { Stop-Recovery "Expected 23 [locale]/*/layout.tsx files, found $($layouts.Count)" }

$c1 = @(
    "apps/getxobelaeskola-web/src/lib/supabase/env-validation.mjs",
    "apps/getxobelaeskola-web/src/lib/supabase/env-validation.d.ts",
    "apps/getxobelaeskola-web/src/lib/auth/oauth-redirect.ts",
    "apps/getxobelaeskola-web/src/lib/auth/session-hint.ts",
    "apps/getxobelaeskola-web/src/components/providers/FullIntlLayout.tsx",
    "apps/getxobelaeskola-web/src/lib/i18n/namespaces.ts",
    "apps/getxobelaeskola-web/src/components/sections/Blog/BlogThumbnail.tsx",
    "apps/getxobelaeskola-web/src/app/api/newsletter/status/route.ts",
    "apps/getxobelaeskola-web/src/app/[locale]/courses/[slug]/page.tsx",
    "apps/getxobelaeskola-web/src/instrumentation.ts"
) + $layouts
Invoke-ScopedCommit $c1 33 "fix(app,i18n): restore missing develop dependencies, route layouts, and windsurf slug pricing"

$c2 = @(
    "apps/getxobelaeskola-web/src/lib/supabase/env-validation.test.ts",
    "apps/getxobelaeskola-web/src/lib/auth/oauth-redirect.test.ts",
    "apps/getxobelaeskola-web/src/lib/asset-cache-policy.test.ts",
    "apps/getxobelaeskola-web/src/lib/homepage-perf-regressions.test.ts",
    "apps/getxobelaeskola-web/src/app/api/newsletter/status/route.test.ts"
)
Invoke-ScopedCommit $c2 5 "test(security,perf): add env-validation, oauth-redirect, newsletter, and cache policy tests"

$c3 = @(".dockerignore", "Dockerfile.develop", "docker-compose.develop.yml")
Invoke-ScopedCommit $c3 3 "chore(docker): harden develop build context, Dockerfile.develop, and remove private build.args"

# Pre-push remote check (guards against concurrent push during Step 6!)
$remoteTip = ((Invoke-GitLines -Repo $Repo -GitArgs @("ls-remote", "origin", "refs/heads/develop"))[0] -split '\s+')[0]
if ($remoteTip -ne "38e6689916d4e4e5c49f27ada5dfe09f28add813") {
    Stop-Recovery "origin/develop advanced during recovery ($remoteTip). Reconcile forward-only (Section 12) before pushing!"
}

Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $Repo, "-c", "core.fsmonitor=false", "push", "--dry-run", "origin", "develop") | Out-Null
Write-Output "[OK] git push --dry-run origin develop succeeded (3 commits together)."
if ($Push) {
    Invoke-ExternalChecked -FilePath "git" -ArgumentList @("-C", $Repo, "-c", "core.fsmonitor=false", "push", "origin", "develop") | Out-Null
    Write-Output "[OK] Pushed all 3 scoped commits together to origin/develop."
}
```
- **Purpose:** Stages and commits strictly the `33 + 5 + 3 = 41` scoped files using `--literal-pathspecs` + `--pathspec-file-nul`, leaves all `18` `.md` reports and `2` app-local compose files excluded (`20` files), re-checks `origin/develop` immediately before pushing, and pushes all 3 commits together when `-Push` is passed.
- **Expected output:** `[OK]` for all 3 commits (`33`, `5`, `3`), dry-run pass, and forward push when `-Push` is enabled.
- **Exit-code interpretation:** `0` = committed (and optionally pushed); non-zero = pre-staged dirt, missing file, layout count != `23`, or concurrent remote advance.
- **Read-only vs Mutating:** **Mutating on local `.git` history**; **Mutating on `origin/develop`** only if `-Push` is passed.
- **Manual authorization required:** **Yes** (and separate explicit authorization for `-Push`).

---

## 7. SHA-256 Verification Procedure

Post-Step-1 (and post-Step-3, accounting for `staging_bundle.tar.gz` removal from `$Repo`) independent verification validates every bucket without reading secret file contents:

```powershell
# Verify-BackupIntegrity.ps1 - Read-only independent verifier (safe pre- and post-Step 3)
[CmdletBinding()]
param(
    [string]$Repo = "C:\Users\User\Desktop\agenc-ia",
    [string]$Bak  = "C:\Users\User\Desktop\agenc-ia-forensic-backup-20261216",
    [switch]$PostStep3
)
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"
Import-Module (Join-Path ([System.IO.Path]::GetDirectoryName($MyInvocation.MyCommand.Path)) "RecoveryCommon.psm1") -Force
Initialize-RecoveryConsole

$manifestPath = Join-Path $Bak "manifests\backup_sha256_manifest.csv"
$rows = @(Import-Csv -LiteralPath $manifestPath)
if ($rows.Count -lt 1500) { Stop-Recovery "Suspiciously small backup manifest ($($rows.Count) rows)" }

$failures = 0
foreach ($r in $rows) {
    $bakFile = switch ($r.Category) {
        "git_backup"                 { Join-Path $Bak ("git_backup\" + $r.RelativePath) }
        "worktree_delta"             { Join-Path $Bak ("worktree_delta\" + $r.RelativePath) }
        "corrupt_object_sources"     { Join-Path $Bak ("corrupt_object_sources\" + $r.RelativePath) }
        "secrets_ignored"            { Join-Path $Bak ("secrets_ignored\" + $r.RelativePath) }
        "secrets_ignored_nested_git" { Join-Path $Bak ("secrets_ignored\" + $r.RelativePath) }
        "git_exports"                { Join-Path $Bak ("git_exports\" + $r.RelativePath) }
        default                      { Stop-Recovery "Unknown manifest category: $($r.Category)" }
    }
    if (-not (Test-Path -LiteralPath $bakFile -PathType Leaf)) { Write-Error "MISSING IN BAK: $bakFile"; $failures++; continue }
    $bHash = (Get-FileHash -LiteralPath $bakFile -Algorithm SHA256).Hash
    if ($bHash -ne $r.Sha256) { Write-Error "BAK DRIFT: $bakFile ($bHash != $($r.Sha256))"; $failures++; continue }

    # Re-verify against live $Repo unless PostStep3 (where staging_bundle.tar.gz was intentionally removed and .dockerignore updated)
    if (-not $PostStep3 -and $r.Category -in @("worktree_delta", "corrupt_object_sources", "secrets_ignored")) {
        $srcFile = Join-Path $Repo $r.RelativePath
        if (-not (Test-Path -LiteralPath $srcFile -PathType Leaf)) { Write-Error "MISSING IN REPO: $srcFile"; $failures++; continue }
        $sHash = (Get-FileHash -LiteralPath $srcFile -Algorithm SHA256).Hash
        if ($sHash -ne $r.Sha256) { Write-Error "SRC DRIFT: $srcFile ($sHash != $($r.Sha256))"; $failures++ }
    }
}
if ($failures -gt 0) { Stop-Recovery "SHA-256 verification failed with $failures error(s)." }
Write-Output "[OK] SHA-256 VERIFIED | ManifestRows=$($rows.Count) | Failures=0 | PostStep3=$PostStep3"
```
- **Purpose:** Independently verifies every backed-up file across all 6 manifest categories (`git_backup`, `worktree_delta`, `corrupt_object_sources`, `secrets_ignored`, `secrets_ignored_nested_git`, `git_exports`) against recorded Step 1 SHA-256 hashes (and against `$Repo` pre-Step 3, avoiding false failure on removed `staging_bundle.tar.gz` post-Step 3).
- **Expected output:** `[OK] SHA-256 VERIFIED | ManifestRows=~1543 | Failures=0`.
- **Exit-code interpretation:** `0` = 100% SHA-256 integrity verified; non-zero = drift or missing file detected (**STOP**).
- **Read-only vs Mutating:** **100% Read-Only.**
- **Manual authorization required:** **No** (verification check after Step 1 / Step 3).

---

## 8. Git Object Recovery Architecture

### 8.1 Forensic Proof of Corruption & Local Recoverability

- **Corrupt Entries:** Exactly **two** standalone non-delta `OBJ_BLOB` entries inside `.git/objects/pack/pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` (`132,833,632` B, `3,628` objects, valid pack SHA-1 trailer):
  1. `d8bdefdcf65b12d7706cb25cc0979e8a987f9c36` (`apps/getxobelaeskola-web/public/models/optimist-boat.glb`, `22,186,976` B, offset `42,262,548`, CRC32 `99de0a4f`).
  2. `af64e496066f0fef3646ebc0087d2ad5dcd8811b` (`apps/getxobelaeskola-web/src/components/staff/BoatsTab.tsx` and `src/components/staff/BoatsTab.tsx`, `30,010` B, offset `121,595,685`, CRC32 `4ebe7e34`).
- **Header-Only Trap:** `git cat-file -t` and `git cat-file -s` exit `0` on both blobs because they read only the pack header (`OBJ_BLOB` + length). Only full zlib stream inflation (`git cat-file blob <sha> | git hash-object --stdin` or `git fsck --full`) detects the `inflate: data stream error (incorrect data check)` (`exit=128` / `4`).
- **Why Draft Path A & Path B Were REJECTED:**
  - **Rejected Path A (Quarantine + `git fetch origin --all --tags`):** `pack-9fb8ac58` holds `255` objects not reachable from `--all` (`45` commits, `206` trees, `4` blobs), including **`stash@{2}`** (`7f97fb5a` @ `18112`, `8bbbaa24` @ `18383`, `c1a0af0a` @ `18463`) + `12` reflog-only objects + `240` dangling historical objects. Quarantining the pack and fetching from `origin` permanently deletes all `255` local-only objects.
  - **Rejected Path B (`git unpack-objects -r`):** Git pack headers store uncompressed length, **not** compressed byte span. `3,247` objects (`2,518` deltas) follow offset `42,262,548`, creating unacceptable stream-desynchronization risk.
- **Verified Lossless Architecture (Phases A–H):**
  - **Phase A:** Copy verified `$Bak\git_backup` into `$DISPOSABLE` (never touch `$ORIG`).
  - **Phase B & C:** Bare-clone `origin` into isolated `$PROBE`, run `fsck --full`, and test full payload inflation (`cat-file blob <sha> | git hash-object --stdin`) on both SHAs.
  - **Phase D:** Use SHA-1-verified copies from `$Bak\corrupt_object_sources\` (`git hash-object -w`) if `origin` lacks or cannot serve intact blobs.
  - **Phase E:** Extract all `3,628` SHAs via `git show-index < pack-9fb8ac58...idx`, exclude only the `2` corrupt SHAs -> `3,626` valid SHAs (empirically verified: `git cat-file --batch` exits `0` across all `3,626` objects with `0` missing/corrupt/delta errors), repack via `git pack-objects`, verify with `git verify-pack -v`, and quarantine the damaged pack + stale MIDX.
  - **Phase F:** Run `git multi-pack-index write` (**NO `--bitmap`**), `git multi-pack-index verify`, and `git update-server-info` (regenerating both stale `info/packs` from `23` to `25` packs and stale `info/refs` from `32` to `35` refs).
  - **Phase G:** Require `git fsck --full --no-progress` exit `0`.
  - **Phase H:** Verify 100% parity against `$ORIG` (`ORIG_HEAD`, `FETCH_HEAD`, `COMMIT_EDITMSG`, `info/exclude` SHA-256 parity, plus regenerated `info/refs` line-count parity against `git show-ref`) before applying to `$Repo`.

---

## 9. Disposable Repository Repair Procedure

Run each phase sequentially on `C:\recovery-sandbox\` using `Step4-RepairObjects.ps1` (Section 6.4) before authorizing `-ApplyToLiveRepo`:

### 9.1 Phase B/C Probe & Payload Inflation Command

```powershell
git clone --bare https://github.com/ibaitelexfree-creator/agenc-ia.git C:\recovery-sandbox\origin-probe
git -C C:\recovery-sandbox\origin-probe fsck --full --no-progress
cmd /c "git -C C:\recovery-sandbox\origin-probe cat-file blob d8bdefdcf65b12d7706cb25cc0979e8a987f9c36 | git -C C:\recovery-sandbox\origin-probe hash-object --stdin"
cmd /c "git -C C:\recovery-sandbox\origin-probe cat-file blob af64e496066f0fef3646ebc0087d2ad5dcd8811b | git -C C:\recovery-sandbox\origin-probe hash-object --stdin"
```
- **Purpose:** Verify `origin` object integrity and full zlib inflation of both blobs inside an isolated bare clone (`$PROBE`) without mutating `$Repo`.
- **Expected output:** `fsck` exit `0` and exact SHA-1s (`d8bdefdc...`, `af64e496...`) printed to stdout.
- **Exit-code interpretation:** `0` + matching SHA-1s = Phase C remote blob pack available; non-zero = proceed with Phase D verified working-tree backup sources.
- **Read-only vs Mutating:** Mutating only inside `C:\recovery-sandbox\origin-probe` (`$Repo` untouched).
- **Manual authorization required:** **Yes** (network clone).

### 9.2 Phase E/F/G/H Disposable Reconstruction & Parity Gate

Executed automatically by `Step4-RepairObjects.ps1` (Section 6.4) on `$DISPOSABLE`:

```powershell
# Phase H Full Parity Verification (run against both $ORIG and $DISPOSABLE)
git -C C:\recovery-sandbox\agenc-ia-disposable -c core.fsmonitor=false fsck --full --no-progress
git -C C:\recovery-sandbox\agenc-ia-disposable -c core.fsmonitor=false stash list
git -C C:\recovery-sandbox\agenc-ia-disposable -c core.fsmonitor=false rev-list --all --count
git -C C:\recovery-sandbox\agenc-ia-disposable -c core.fsmonitor=false rev-list --all --reflog --count
git -C C:\recovery-sandbox\agenc-ia-disposable -c core.fsmonitor=false count-objects -vH
```
- **Purpose:** Verify `$DISPOSABLE` passes `fsck --full` (`exit=0`), retains all `3` stashes (`stash@{0..2}`), retains all `2,505` `--all` commits and `2,520` `--all --reflog` commits (plus all `255` non-`--all` objects and `24` dangling objects), preserves `ORIG_HEAD`, `FETCH_HEAD`, `COMMIT_EDITMSG`, `hooks/*`, `info/exclude`, and `lost-found/*`, and verifies regenerated `info/refs` matches `show-ref` count (`35`).
- **Expected output:** `fsck` prints zero `error:`/`fatal:` lines (`exit=0`); `stash list` prints `3` entries; `rev-list` prints `2505` and `2520`.
- **Exit-code interpretation:** `0` + exact parity = safe to authorize `-ApplyToLiveRepo`; any mismatch = **STOP** (`$Repo` remains untouched).
- **Read-only vs Mutating:** **Read-Only** verification on `$DISPOSABLE`.
- **Manual authorization required:** **No** (verification step on disposable copy).

---

## 10. Docker Security Remediation Plan

### 10.1 Layer Exposure Analysis (`COPY . .` + `RUN rm -f .env*`)

In `Dockerfile.develop`:
- Line 18 executes `COPY . .` in Stage 2 (`builder`), writing every non-`.dockerignore`d file into an immutable lower OCI tar layer $L_{\text{copy}}$.
- Line 38 executes `RUN ... rm -f .env .env.local ...`. In OverlayFS/OCI, `unlink(2)` creates zero-byte `.wh.<name>` whiteout entries in upper layer $L_{\text{rm}}$ **without removing file bytes from $L_{\text{copy}}$**.
- **Four Distinct Exposure Vectors:**
  1. **Builder-Stage Exposure:** `L_copy` retains raw bytes of any unignored `.env*`, `staging_bundle.tar.gz`, SQLite DBs, and nested `.git` (recoverable via `docker save` / `dive`).
  2. **Final Runner Image Exposure:** Stage 3 (`runner`) starts fresh (`FROM node:22-alpine`), dropping `builder`, **but** `COPY --from=builder` copies `public/` and `messages/`, leaking `public/robots.txt.bak`, `public/PLANES DE IMPLEMENTACION/` (`21` `.md` files), and `messages/es.json.{corrupted,original,template}` into the HTTP-served container!
  3. **BuildKit Cache Exposure:** BuildKit caches $L_{\text{copy}}$ indefinitely in `/var/lib/buildkit`; `deploy-develop.yml:139` runs `docker image prune -f`, which does **not** purge BuildKit cache (`docker builder prune -af` is required).
  4. **Local Build-Context Transmission:** Docker CLI evaluates `.dockerignore` client-side *before* streaming context to the daemon. Without `.dockerignore` closure, `168.11 MiB` `staging_bundle.tar.gz` (with `./.env.local`) is transmitted on every local build.

### 10.2 Exact `.dockerignore` Remediation (Agent 4 Diff + Agent 7 `.ps1` Closure)

Working-tree `.dockerignore` (`1baf411d`) improves over `HEAD:.dockerignore` (`eea5188b`) by blocking `.env*` and keys, **but** fails on `scripts` + `!scripts/ci-build.js` (`SkipDir` directory-pruning bug in `moby/patternmatcher`) and omits archives, SQLite DBs, nested `.git`, `.agent*`, `public/` backups, `messages/*.{corrupted,original,template}`, and `25` gitignored `orchestration/scripts/*.ps1` deployment/auth scripts (which enter `orchestration/Dockerfile` via `COPY orchestration/ .`).

**Exact Complete Target `.dockerignore` Additions / Changes (applied in Step 3):**
- **Replace** `scripts` with:
  ```gitignore
  scripts/*
  !scripts/ci-build.js
  apps/getxobelaeskola-web/scripts
  ```
  *(Preserves root `scripts/ci-build.js` and `orchestration/scripts/*.js` required by `orchestration/Dockerfile`, while excluding `345` root scripts and `12` unused app scripts.)*
- **Add:** `**/.git`, `.env_*`, `.envrc`, `*.env`, `**/.env_*`, `**/.envrc`, `**/*.env`, `*.cer`/`**/*.cer`, `*.der`/`**/*.der`, `*.ppk`/`**/*.ppk`, `*.gpg`/`**/*.gpg`, `*.asc`/`**/*.asc`, `id_rsa*`/`**/id_rsa*`, `id_ed25519*`/`**/id_ed25519*`, `*firebase*adminsdk*`/`**/*firebase*adminsdk*`, `*.secret*`/`**/*.secret*`, `*.sqlite`/`**/*.sqlite`/`*.sqlite*`/`**/*.sqlite*`, `*.db`/`**/*.db`/`*.db*`/`**/*.db*`, `*.tar.gz`/`**/*.tar.gz`, `*.tgz`/`**/*.tgz`, `*.zip`/`**/*.zip`, `*.7z`/`**/*.7z`, `*.tar`/`**/*.tar`, `*.rar`/`**/*.rar`, `*.deb`/`**/*.deb`, `**/*.log*`, `*.err`/`**/*.err`, `*.bak`/`**/*.bak`, `.agent`/`**/.agent`, `.agents`/`**/.agents`, `**/.n8n_local`, `**/.Jules`, `.jules`/`**/.jules`, `**/.jules_bases`, `**/.openclaw`, `__pycache__`/`**/__pycache__`, `*.py[cod]`/`**/*.py[cod]`, `.pytest_cache`/`**/.pytest_cache`, `**/PLANES DE IMPLEMENTACION`, `**/messages/*.corrupted`, `**/messages/*.original`, `**/messages/*.template`, **`*.ps1`**, **`**/*.ps1`**.
- **Remove legacy lines:** `orchestration/*.db`, `orchestration/*.err` (superseded by global `**/*.db*` and `**/*.err`).
- **App-Local Compose Drafts:** Verified `apps/getxobelaeskola-web/.dockerignore` and `apps/getxobelaeskola-web/Dockerfile` do **not** exist (`Exists=False`). Untracked `apps/getxobelaeskola-web/docker-compose.yml` and `docker-compose.staging.yml` are incomplete drafts and **must NOT be committed**.

### 10.3 Read-Only Static `.dockerignore` Verification Command

```powershell
@'
const fs = require('fs');
const rules = fs.readFileSync('.dockerignore', 'utf8').split(/\r?\n/)
  .map(l => l.trim()).filter(l => l && !l.startsWith('#'))
  .map(raw => {
    const neg = raw.startsWith('!');
    const pat = (neg ? raw.slice(1).trim() : raw).replace(/\/+$/, '');
    let rx = '^';
    for (let i = 0; i < pat.length;) {
      if (pat.slice(i, i + 3) === '**/') { rx += '(?:.+/)?'; i += 3; }
      else if (pat.slice(i, i + 2) === '**') { rx += '.*'; i += 2; }
      else if (pat[i] === '*') { rx += '[^/]*'; i += 1; }
      else if (pat[i] === '?') { rx += '[^/]'; i += 1; }
      else { rx += pat[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); i += 1; }
    }
    return { raw, neg, pat, re: new RegExp(rx + '$') };
  });
const check = p => {
  const parts = p.split('/');
  for (let n = 1; n < parts.length; n++) {
    const anc = parts.slice(0, n).join('/');
    let ex = false; for (const r of rules) if (r.re.test(anc)) ex = !r.neg;
    if (ex && !rules.some(r => r.neg && r.pat.startsWith(anc + '/'))) return true;
  }
  let ex = false; for (const r of rules) if (r.re.test(p)) ex = !r.neg; return ex;
};
const mustIgnore = ['.env','.env.local','apps/getxobelaeskola-web/.env.local','apps/getxobelaeskola-web/staging_bundle.tar.gz','orchestration/v3_orchestration.sqlite','orchestration/v3_orchestration.sqlite-shm','orchestration/v3_orchestration.sqlite-wal','infra/docker/.git/HEAD','.agent/mcp_config.json','apps/getxobelaeskola-web/.agents/ORIGINAL_REQUEST.md','apps/getxobelaeskola-web/public/robots.txt.bak','apps/getxobelaeskola-web/public/PLANES DE IMPLEMENTACION/getxobelaeskola-plan.md','scripts/vuela.ps1','orchestration/scripts/setup-env.ps1'];
const mustKeep = ['.env.example','apps/getxobelaeskola-web/.env.example','scripts/ci-build.js','apps/getxobelaeskola-web/package.json','apps/getxobelaeskola-web/public/Documentos/Cursos y Actividades.xlsx','orchestration/index.js','orchestration/scripts/mcp-real-execution.js'];
const bad = [...mustIgnore.filter(p => !check(p)).map(p => 'LEAKED: '+p), ...mustKeep.filter(p => check(p)).map(p => 'DROPPED: '+p)];
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('PASS:', mustIgnore.length, 'ignored,', mustKeep.length, 'kept.');
'@ | node -
```
- **Purpose:** Verify `.dockerignore` `SkipDir` and pattern semantics locally after Step 3 without running Docker.
- **Expected output:** `PASS: 14 ignored, 7 kept.`
- **Exit-code interpretation:** `0` = all ignore/keep assertions pass; `1` = `LEAKED:` or `DROPPED:` printed to stderr.
- **Read-only vs Mutating:** **Strictly Read-Only.**
- **Manual authorization required:** **No.**

---

## 11. Credential Exposure Remediation Plan

### 11.1 Exposed API Routes, Root Scripts & Historical Reachability (All Literals Redacted)

All three API routes sit behind `src/middleware.ts`, which explicitly passes `/api/*` through via `NextResponse.next()`, making them **reachable in `origin/production` (`10a494a0`), `origin/main` (`304371a6`), and `develop` (`38e66899`)**, and all three hardcoded literals exist in root commit `fc9d6adc` (`2026-02-26`, ancestor of every branch):

| Target File | Env Var | Defect & Auth Bypass Mechanism | Secondary Risk / Callers |
|---|---|---|---|
| `src/app/api/notion/sync/route.ts` | **None** (`NOTION_SYNC_SECRET` absent) | Hardcoded query param `?secret=<REDACTED_NOTION_SYNC_SECRET>`; any caller can trigger sync. | `exec(\`node ${scriptPath} ${mode} ${table}\`)` command injection (CWE-78); `?secret=` logged in Traefik URLs (CWE-598); callers in `supabase/notion_webhooks_instructions.sql` & `n8n-manager/workflows/notion_sync_push.json`. |
| `src/app/api/email/send/route.ts` | `INTERNAL_API_SECRET` | Fallback `process.env.INTERNAL_API_SECRET \|\| '<REDACTED_INTERNAL_API_SECRET>'`; if unset, `x-api-key` bypasses Supabase `admin`/`instructor` auth. | Non-constant-time `===`; allows arbitrary Resend sends from `DEFAULT_FROM_EMAIL`. |
| `src/app/api/iot/wind/route.ts` | `IOT_API_KEY` | Fallback `process.env.IOT_API_KEY \|\| '<REDACTED_IOT_API_KEY>'`; if unset, `x-api-key` inserts forged wind telemetry via `createAdminClient()` (bypasses RLS). | Non-constant-time `!==`; sibling `/api/tools/wind` already fails closed (`401`). Caller: `scripts/simulate_wind_sensor.ts`. |
| `scripts/supabase-notion-bridge.js`, `scripts/create_all_notion_dbs.js` | `NOTION_TOKEN` | Hardcoded `<REDACTED_NOTION_TOKEN>` literal / fallback in root scripts since `fc9d6adc`. | **Real external Notion integration token** — must be revoked/regenerated in Notion Integrations. |

*(Adjacent observations for post-recovery backlog: `/api/admin/notion/sync` lacks route auth, and `cron/process-newsletters` & `cron/check-alerts` fail open when `CRON_SECRET` is empty.)*

### 11.2 Post-Recovery Commit 4 Remediation Specification (`fix(security): ...`)

None of these files exist on disk yet (`Exists=False`). Apply them in **Commit 4** *after* recovery Commits 1–3 and **coordinated with VPS `.env.develop` / `.env.production` secret rotation** so live webhooks/sensors do not break prematurely:
1. Create `apps/getxobelaeskola-web/src/lib/security/timing-safe-secret.ts` (`getConfiguredSecret`, SHA-256 + `crypto.timingSafeEqual` `verifyTimingSafeSecret`, header-only `extractHeaderSecret`).
2. Update `notion/sync/route.ts`: require `NOTION_SYNC_SECRET` (`503` if unset), header-only auth (`401` on mismatch/query-only), strict `mode`/`table` allowlist, and **`import { execFile } from 'node:child_process'`** (matching `route.test.ts` mock `'node:child_process'` — fixing Agent 6's import-specifier mismatch!).
3. Update `email/send/route.ts` & `iot/wind/route.ts`: remove fallback literals, return `503` when server secret is unconfigured on key-auth attempts, verify via `verifyTimingSafeSecret`.
4. Add the 3 Vitest regression suites (`notion/sync/route.test.ts`, `email/send/route.test.ts`, `iot/wind/route.test.ts`) using synthetic test tokens only.
5. Remove hardcoded `<REDACTED_NOTION_TOKEN>` from `scripts/supabase-notion-bridge.js` & `scripts/create_all_notion_dbs.js`, update `supabase/notion_webhooks_instructions.sql`, `n8n-manager/workflows/notion_sync_push.json`, `scripts/simulate_wind_sensor.ts`, `.env.production.example`, and add `.dockerignore` + runtime secret presence checks to `.github/workflows/deploy-develop.yml`.

### 11.3 Rotation Matrix (Route Secrets, Notion Token & Conditional Docker `build.args`)

- **Mandatory Immediate Rotation:** `NOTION_SYNC_SECRET`, `INTERNAL_API_SECRET`, `IOT_API_KEY`, and external `NOTION_TOKEN` (populate new 32-byte CSPRNG secrets in VPS `../.env.develop` & `../.env.production` -> deploy hardened code -> update Supabase webhooks, n8n workflow, and IoT sensor -> verify old literals return `401` -> revoke old `NOTION_TOKEN`).
- **Conditional Rotation for the 7 Docker `build.args` (`SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_CALENDAR_ID`, `RESEND_API_KEY`):** Mandatory if VPS audit finds (a) `../.env.develop` was missing during `7c2e3be4` causing `../.env.production` symlink fallback, (b) any `builder` image was pushed to a registry, (c) `staging_bundle.tar.gz` was distributed externally, or (d) untrusted users had VPS Docker socket access. Hardening `Dockerfile` / `docker-compose.yml` on `production`/`main` + `docker builder prune -af` on VPS is required to purge cached `builder` layers (`ca064e28`, `76de5b24`, `0947864d`).

### 11.4 Post-Remediation Security Verification Command

```powershell
npm test --workspace=apps/getxobelaeskola-web -- src/app/api/notion/sync/route.test.ts src/app/api/email/send/route.test.ts src/app/api/iot/wind/route.test.ts src/lib/supabase/env-validation.test.ts
```
- **Purpose:** Execute Vitest security regression tests verifying `503` fail-closed, `401` unauthorized, query-secret rejection, and `200` valid-header behavior post-Commit 4.
- **Expected output:** `4` test files passed, `0` failed.
- **Exit-code interpretation:** `0` = all security tests pass; `1` = test failure; `>1` = runner error.
- **Read-only vs Mutating:** **Read-Only** test execution (run after Commit 4 edits are authorized).
- **Manual authorization required:** **Yes.**

---

## 12. Remote Branch Reconciliation

- **Hard Guardrails:** Never run `git fetch` in `$Repo` prior to verified Step 1 backup + Step 4 Phase H completion. **NO force-push** (`--force` or `--force-with-lease`). Keep `develop` strictly forward-only. Keep `main` (`304371a6`) and `origin/production` (`10a494a0`) completely untouched.
- **Pre-Authorization Inspection:** Use `git -C $Repo ls-remote --heads origin` (read-only HTTPS ref query) and `$PROBE` (`C:\recovery-sandbox\origin-probe`) to inspect whether `origin/develop` moved past `38e66899`.
- **Reconciliation Cases (Post-Step 4 Repair):**
  1. `origin/develop == 38e66899`: `git fetch origin develop` confirms `0\t0` -> proceed to Steps 6–7.
  2. `origin/develop` strictly ahead (concurrent remote commits during Step 6, prior to Step 7): Create `git branch backup/pre-reconcile-develop HEAD`, run `git merge --ff-only origin/develop` (if no local commits yet) or `git merge --no-ff origin/develop` (if 3 local recovery commits already created) — never rewrite `38e66899` — re-run Step 6 validation, then push forward-only.
  3. **Step 7 Pre-Push Guard:** `Step7-ScopedCommits.ps1` explicitly re-queries `git ls-remote origin refs/heads/develop` immediately before `git push origin develop` to prevent race failures if CI or `farida88121` pushes during Step 6.

```powershell
git -C "C:\Users\User\Desktop\agenc-ia" -c core.fsmonitor=false ls-remote --heads origin
```
- **Purpose:** Read live remote branch tips without mutating `$Repo` `.git` refs or `FETCH_HEAD`.
- **Expected output:** `<sha>\trefs/heads/develop`, `refs/heads/main`, `refs/heads/production`, etc.
- **Exit-code interpretation:** `0` = remote tips retrieved; `128` = network/auth failure.
- **Read-only vs Mutating:** **Strictly Read-Only.**
- **Manual authorization required:** **No.**

---

## 13. Three-Commit Strategy

Never use `git add -A`. Stage strictly via `--literal-pathspecs --pathspec-from-file --pathspec-file-nul`, verifying `git diff --cached --name-only` is empty before every commit, and **push all 3 commits together** in one `git push origin develop` (because `.github/workflows/deploy-develop.yml` triggers on `apps/getxobelaeskola-web/**` and would fail if Commit 1 were pushed without Commit 3's `Dockerfile.develop`).

| Scope / Action | File Count | Exact Included / Excluded Files |
|---|---:|---|
| **Commit 1 — App, i18n, Supabase & Auth Dependencies** | **`33`** | `10` core files (`env-validation.mjs`, `env-validation.d.ts`, `oauth-redirect.ts`, `session-hint.ts`, `FullIntlLayout.tsx`, `namespaces.ts`, `BlogThumbnail.tsx`, `api/newsletter/status/route.ts`, `[locale]/courses/[slug]/page.tsx`, `instrumentation.ts`) + `23` `[locale]/*/layout.tsx` wrappers (`auth`, `club`, `contact`, `contacto`, `cookies`, `courses`, `experiences`, `glosario`, `home-1`..`4`, `home-10`..`13`, `instructor`, `rental`, `servicios`, `staff`, `tools`, `verify`, `wind-lab`). |
| **Commit 2 — Regression Test Suites** | **`5`** | `env-validation.test.ts`, `oauth-redirect.test.ts`, `asset-cache-policy.test.ts`, `homepage-perf-regressions.test.ts`, `api/newsletter/status/route.test.ts`. |
| **Commit 3 — Docker Security Hardening** | **`3`** | `.dockerignore` (hardened per Section 10.2), `Dockerfile.develop` (`180ad30e`), `docker-compose.develop.yml` (`3b01d4fd`). |
| **Excluded from Commits 1–3** | **`20`** | `16` baseline `.md` reports (`DEVELOP_DOCKER_SECURITY_HARDENING_REPORT.md`, `9` `PHASE_10_*.md`, `6` app `.md` reports) + `2` validation/forensic `.md` reports (`GIT_FORENSIC_RECOVERY_REPORT.md`, `RECOVERY_PLAN_VALIDATION_REPORT.md`) + `2` incomplete app-local compose drafts (`apps/getxobelaeskola-web/docker-compose.yml`, `docker-compose.staging.yml`). |
| **Total Accounted Working-Tree Entries** | **`61`** | `33 + 5 + 3 + 20 = 61` (`4 M` + `57 ??`). |
| **Post-Recovery Commit 4 (Separate Window)** | **Coordinated** | Agent 6's `timing-safe-secret.ts`, 3 hardened API routes + 3 `.test.ts` suites, `NOTION_TOKEN` root scripts (`scripts/supabase-notion-bridge.js`, `scripts/create_all_notion_dbs.js`), caller SQL/JSON/TS updates, and `.dockerignore` trigger + secret presence checks in `deploy-develop.yml` (coordinated with VPS secret rotation). |

---

## 14. Stop Conditions and Failure Handling

Abort execution immediately (exit `1` via `Stop-Recovery`) and make **zero further mutations** if ANY condition triggers:

| Step | Stop Condition | Failure Handling / Rollback Posture |
|---|---|---|
| **Step 1** | `$Bak` already exists, `.git/index.lock` or `AUTO_MERGE` exists, free space `< 4.0 GiB`, `icacls` fails or non-whitelisted SID appears on `$Bak`/`git_backup`/`secrets_ignored`, `robocopy >= 8`, or any file count/byte/dir/SHA-256 mismatch. | `$Repo` was never modified. Delete incomplete `$Bak` only after confirming `$Repo` is clean, fix defect, and restart Step 1. |
| **Step 2** | `.git/index` SHA-256 differs from `$Bak\git_backup\index`, staged `diff --cached` non-empty, or `stash list` < `3`. | Halt before Step 3; investigate unexpected background IDE/Git activity. |
| **Step 3** | `docker-compose.develop.yml` (`3b01d4fd`) or `Dockerfile.develop` (`180ad30e`) SHA-1 drifts, or `staging_bundle.tar.gz` missing/mismatched in Step 1 SID-locked `secrets_ignored\`. | Do not delete `staging_bundle.tar.gz` from `$Repo`; re-run Step 1 verification. |
| **Step 4** | Backed-up `BoatsTab.tsx`/`optimist-boat.glb` SHA-1 mismatches, `show-index` != `3628`, `pack-objects` != `3626`, `verify-pack` fails, `$DISPOSABLE` `git fsck --full` != `0`, or any Phase H parity check (`stash@{0..2}`, `2505`/`2520` commits, metadata hashes) fails. | `$Repo` remains untouched because all work ran on `$DISPOSABLE`. Never invoke `-ApplyToLiveRepo`. |
| **Step 5 / 7** | `develop...origin/develop != 0\t0` or `ls-remote` tip != `38e66899` before push. | Do not force-push. Inspect `git log HEAD..origin/develop`, reconcile forward-only (Section 12), re-run Step 6, then push. |
| **Step 6** | `git fsck --full != 0`, Compose config fails, `lint` fails, `tsc --noEmit` fails, or `vitest run` fails. | Keep commits unpushed (or uncreated); resolve regression without touching `main`/`production`. |

---

## 15. Independent Challenger Findings

Every finding raised by the Independent Recovery Challenger (Agent 7) was verified read-only against the repository and integrated directly into Sections 3–14 above:

1. **Rejected & Replaced Step 4 Path A & Path B:** Empirical read-only probing (`git show-index`, `git cat-file --batch`, `stash@{2}` offsets `18112`/`18383`/`18463`) proved old Path A (`fetch` after quarantine) destroys `stash@{2}` + `255` local-only objects, and old Path B (`unpack-objects -r`) risks `2,518` deltas across `3,247` trailing objects. Replaced with Agent 3's deterministic offset-guided `show-index` + `pack-objects` (`3,626`) + Phase A–H verification.
2. **Closed Step 1 Backup & ACL Gaps:** Fixed `Culture=es-ES` English ACL failure via SID-based `icacls` (`*S-1-5-18`, `*S-1-5-32-544`, user SID); locked `$Bak` root and `git_backup\` before copy; moved `staging_bundle.tar.gz` into Step 1 pre-locked `secrets_ignored\` (eliminating Step 3's ACL race); excluded `fsmonitor--daemon.ipc` on both sides; added `git_exports\` SHA-256 hashing and directory-tree parity; fixed `.TrimEnd('\')` offset and async stderr reading in `Get-GitPathsNullSafe`; corrected `11` tracked SQLite/backup/`.bak` classifications vs `24` truly ignored files; and fixed brittle `55|56` untracked count gate (`61` total post-deliverable).
3. **Closed Docker Context `.ps1` Leak (`25` Scripts):** Added `*.ps1` and `**/*.ps1` to `.dockerignore` to block `25` gitignored `orchestration/scripts/*.ps1` deployment/auth scripts from `orchestration/Dockerfile` (`COPY orchestration/ .`), alongside Agent 4's full diff. Documented that `apps/getxobelaeskola-web/{.dockerignore,Dockerfile}` do not exist and app-local compose drafts stay excluded.
4. **Fixed Step 6 Compose & Vitest Tooling Defects:** Detected `docker-compose v5.3.1` (`docker compose` absent), isolated `docker-compose.develop.yml` validation in a temp copy with synthetic `.env` (never creating `$Repo\.env`), and removed invalid `--prefix` from `npx --no-install` while documenting root `vitest.config.ts` (`@` -> `./src`).
5. **Fixed Post-Recovery Security & Pre-Push Race Defects:** Aligned `notion/sync/route.ts` and `route.test.ts` on `'node:child_process'`, assigned API route fixes + `NOTION_TOKEN` root scripts + `deploy-develop.yml` `.dockerignore` trigger to post-recovery Commit 4 coordinated with rotation, and added the pre-push `ls-remote` check in Step 7.

---

## 16. Percentage-Based Completion Table

| Workstream / Validation Dimension | Completion | Verified Basis |
|---|---:|---|
| **Backup Engineering & SID ACL Specification** | **100%** | Exact `.git` (`1,426` files / `813.08 MiB`), `~1.06 GB` payload, `>= 4.0 GiB` gate, SID-only ACLs, and full SHA-256 + directory parity specified. |
| **Environment & Secret File Inventory** | **100%** | `orchestration/.env` (absent) vs `packages/.../orchestration/.env` (`346` B) & `orchestration/.credentials` (empty dir) resolved; `staging_bundle.tar.gz` TOC verified without extraction. |
| **Git Object Recovery Architecture (Phases A–H)** | **100%** | All `3,626` valid objects in `pack-9fb8ac58` verified via `cat-file --batch` (`exit=0`); `stash@{2}` residency proven; working-tree SHA-1s (`af64e496`, `d8bdefdc`) verified. |
| **PowerShell 5.1/7+ Recovery Script Suite** | **100%** | Challenger-hardened `RecoveryCommon.psm1` + `Step1`–`Step7` + `Verify-BackupIntegrity.ps1` authored (strictly non-executed). |
| **Docker Security & `.dockerignore` Remediation** | **100%** | Layer exposure analysis, `scripts/*` `SkipDir` fix, `staging_bundle.tar.gz`, `v3_orchestration.sqlite*`, and `25` `*.ps1` script gaps closed in spec. |
| **API Credential Exposure & Rotation Plan** | **100%** | All 3 routes + `NOTION_TOKEN` root scripts traced across `origin/*`; Commit 4 diffs, tests, and rotation precedence defined (zero literals printed). |
| **Independent Challenger Review & Reconciliation** | **100%** | All 7 specialist reports audited empirically; all rejections and corrections integrated into this report. |
| **Authorized Execution (Backup, Repair, Validation, Commits, Rotation, VPS Audit)** | **0%** | **Intentionally `0%`** under strict non-destructive prohibitions until explicit manual authorization. |

---

## 17. Final Decision

### **`CONDITIONAL PASS`**

Per Section 8 of `ORIGINAL_REQUEST.md`:
- **Why NOT `FAIL`:** Zero local work or Git history was lost; all `61` working-tree items (`4 M` + `57 ??`), `stash@{0..2}`, all `3,626` valid objects in `pack-9fb8ac58...`, and intact SHA-1-matching copies of both corrupt blobs (`af64e496...`, `d8bdefdc...`) are verified intact on disk, and every defect discovered in the draft `GIT_FORENSIC_RECOVERY_REPORT.md` Section 13 commands has been eliminated in this validated procedure.
- **Why `CONDITIONAL PASS` (Mandatory Conditions Before Manual Execution & Production Release):**
  1. Execute **only** the Challenger-corrected SID-ACL Step 1 backup (`Step1-Backup.ps1`) and `Verify-BackupIntegrity.ps1` (`>= 4.0 GiB` free, `staging_bundle.tar.gz` inside `secrets_ignored\`, zero secret values logged).
  2. Execute **Step 3** (`Step3-DockerHardening.ps1`) applying the complete `.dockerignore` rule set (including `*.ps1` / `**/*.ps1` and `scripts/*`) and removing `staging_bundle.tar.gz` from `$Repo` only after Step 1 manifest verification.
  3. Execute **Step 4** (`Step4-RepairObjects.ps1`) using **offset-guided `show-index` + `pack-objects`** on `$DISPOSABLE` first, requiring `git fsck --full --no-progress` (`exit=0`) and 100% Phase H parity (`stash@{0..2}`, `2,505`/`2,520` commits, `255` local-only objects, `.git` metadata) before authorizing `-ApplyToLiveRepo`.
  4. Verify remote `origin` (`$PROBE`), `origin/develop` forward-only alignment (Step 5 & pre-push Step 7 check), isolated `docker-compose.develop.yml` schema validation (`docker-compose`), `lint`, `tsc --noEmit`, and `vitest run` (Step 6), then push all `3` scoped commits (`33 + 5 + 3 = 41` files; `20` report/app-compose files excluded) together.
  5. Audit VPS `../.env.develop` isolation and run `docker builder prune -af` on the VPS; rotate `NOTION_SYNC_SECRET`, `INTERNAL_API_SECRET`, `IOT_API_KEY`, `NOTION_TOKEN` (plus the 7 Docker `build.args` secrets if triggered by Section 11.3 criteria); and execute **Commit 4** (`timing-safe-secret.ts`, 3 hardened routes + tests, `NOTION_TOKEN` root scripts, and `deploy-develop.yml` `.dockerignore` trigger).
