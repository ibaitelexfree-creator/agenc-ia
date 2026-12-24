# MISSION 5 — FORENSIC GIT RECOVERY ASSESSMENT

**Final Verdict:** **`READY FOR MISSION 5 EXECUTION`**  
*(Assessment only. Original repository `C:\Users\User\Desktop\agenc-ia` and verified backup `C:\Users\User\Desktop\agenc-ia-forensic-backup-20261216` remain 100% untouched.)*

---

## 1. Executive Summary
Mission 4B completed and verified the external forensic backup (`1,539` SHA-256 manifest rows, `0` integrity failures, `MismatchCount = 0` on the original repository). All preconditions for **Mission 5 (Disposable Git Object Recovery & Parity Validation)** are satisfied.

The repository's Git corruption is isolated to **two packed blobs** inside `.git/objects/pack/pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` (`af64e496066f0fef3646ebc0087d2ad5dcd8811b` and `d8bdefdcf65b12d7706cb25cc0979e8a987f9c36`). Intact, byte-for-byte Git SHA-1-verified copies of both blobs exist in the working tree and in the verified backup under `corrupt_object_sources\`.

---

## 2. Current Forensic State
- **Original Repository:** `C:\Users\User\Desktop\agenc-ia` (`develop` @ `38e6689916d4e4e5c49f27ada5dfe09f28add813`)
- **Verified Backup:** `C:\Users\User\Desktop\agenc-ia-forensic-backup-20261216` (`1,539` manifest rows, `0` SHA-256 failures, SID-locked ACLs)
- **Quarantined Partial Backup:** `C:\Users\User\Desktop\agenc-ia-forensic-backup-PARTIAL-20261217` (untouched)
- **Git Inventory:** `1,426` `.git` files, `281` `.git` directories, `852,577,576` bytes, `3` stashes, `35` refs.

---

## 3. Detailed Corruption Inventory
- **Damaged Pack:** `.git/objects/pack/pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` (contains `3,628` indexed objects).
- **Corrupt Object 1:** `af64e496066f0fef3646ebc0087d2ad5dcd8811b` (`blob`, `30,010` bytes) — fails zlib `inflate`.
  - Paths: `apps/getxobelaeskola-web/src/components/staff/BoatsTab.tsx` and `src/components/staff/BoatsTab.tsx`.
- **Corrupt Object 2:** `d8bdefdcf65b12d7706cb25cc0979e8a987f9c36` (`blob`, `22,186,976` bytes) — fails zlib `inflate`.
  - Path: `apps/getxobelaeskola-web/public/models/optimist-boat.glb`.
- **Multi-Pack-Index:** `.git/objects/pack/multi-pack-index` references the damaged pack and must be rebuilt cleanly after pack reconstruction.

---

## 4. Object-by-Object Recovery Assessment

| Object SHA-1 | Type | Verified Size | Source in Backup | `git hash-object` Match | Confidence |
|---|---|---|---|---|---|
| `af64e496066f0fef3646ebc0087d2ad5dcd8811b` | `blob` | `30,010` B | `corrupt_object_sources\apps\getxobelaeskola-web\src\components\staff\BoatsTab.tsx` & `src\components\staff\BoatsTab.tsx` | Exact (`af64e496066f0fef3646ebc0087d2ad5dcd8811b`) | **100%** |
| `d8bdefdcf65b12d7706cb25cc0979e8a987f9c36` | `blob` | `22,186,976` B | `corrupt_object_sources\apps\getxobelaeskola-web\public\models\optimist-boat.glb` | Exact (`d8bdefdcf65b12d7706cb25cc0979e8a987f9c36`) | **100%** |

---

## 5. Available Recovery Sources
1. **Verified Backup (`corrupt_object_sources\`):** Exact SHA-256 and Git SHA-1 verified copies of both affected files.
2. **Verified Backup (`git_backup\`):** Complete `.git` directory including all `3,626` healthy objects in `pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack`, all other packs, all `35` refs, all `3` stashes, and all reflogs.
3. **Remote (`origin`):** Secondary verification source (to be tested only in an isolated temporary clone, never via `git fetch` in the original repository).

---

## 6. Recovery Strategy Comparison (0–10)

| Strategy | Score | Pros | Cons / Risks |
|---|---|---|---|
| **A. Disposable Copy + Offset-Guided `pack-objects` (`3,626`) + `git hash-object -w` (`2`) + `multi-pack-index write`** | **10/10** | Preserves all `3,626` intact local objects, all `3` stashes, and all reflogs; zero network dependency; 100% deterministic. | Requires ~1 GiB disposable disk space and strict parity verification. |
| **B. Fresh Clone from `origin` + Re-apply Local State** | **4/10** | Clean pack from remote. | Loses local-only unreachable objects, reflogs, and stashes unless manually re-injected. |
| **C. In-Place `git gc` / `git repack` on Original Repo** | **0/10** | None. | **Unacceptable:** fails on corrupt zlib stream or risks permanent object loss. |

---

## 7. Proposed DISPOSABLE Environment
- **Path:** `C:\Users\User\Desktop\agenc-ia-disposable-recovery-20261217`
- **Creation:** Copy `git_backup\` from `C:\Users\User\Desktop\agenc-ia-forensic-backup-20261216` into `.git` of the disposable directory (never touching `C:\Users\User\Desktop\agenc-ia`).
- **Pre-Recovery Validation:** Confirm `HEAD`, `develop`, `35` refs, `3` stashes, and `1,426` `.git` files match the verified baseline.

---

## 8. Exact Execution Sequence (For Future Authorized Mission 5)
1. **Gate 1 — Disposable Sandbox Setup:** Create `C:\Users\User\Desktop\agenc-ia-disposable-recovery-20261217\.git` from `git_backup\` and verify baseline parity.
2. **Gate 2 — Filtered Pack Reconstruction:** Use `git show-index` on `pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.idx` (`3,628` objects), exclude the 2 corrupt SHAs, and pipe the remaining `3,626` SHAs into `git pack-objects` to build a clean pack.
3. **Gate 3 — Quarantine Damaged Pack & Inject Reconstructed Blobs:** Move `pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.{pack,idx,rev}` out of `.git/objects/pack/` inside the disposable repo, then run `git hash-object -w` on the two verified `corrupt_object_sources\` files.
4. **Gate 4 — Rebuild Indexes:** Run `git multi-pack-index write` (without `--bitmap`) and `git update-server-info`.
5. **Gate 5 — Full Integrity & Parity Verification:** Run `git fsck --full --no-progress` (expect `0` errors) and verify `HEAD`, `35` refs, `3` stashes, reflogs, and object counts.

---

## 9. Risks and Mitigations
- **Risk:** Missing other unreadable objects in the damaged pack. **Mitigation:** `git pack-objects` reads every one of the `3,626` remaining objects; any secondary corruption will fail immediately at Gate 2.
- **Risk:** Accidental modification of the original repository. **Mitigation:** All Mission 5 commands target `C:\Users\User\Desktop\agenc-ia-disposable-recovery-20261217` only.

---

## 10. Acceptance Criteria
- `git fsck --full --no-progress` exits `0` with zero corrupt/missing objects in the disposable repository.
- `HEAD` (`38e6689916d4e4e5c49f27ada5dfe09f28add813`), `35` refs, `3` stashes, and reflogs match 100%.
- Original repository `C:\Users\User\Desktop\agenc-ia` remains `100%` untouched (`MismatchCount = 0`).

---

## 11. Estimated Engineering Effort
- **Execution & Verification:** ~15–20 minutes in an authorized unsandboxed PowerShell 5.1 session.

---

## 12. Final Recommendation
Proceed to **Mission 5** execution inside the isolated disposable directory `C:\Users\User\Desktop\agenc-ia-disposable-recovery-20261217` upon explicit operator authorization.
