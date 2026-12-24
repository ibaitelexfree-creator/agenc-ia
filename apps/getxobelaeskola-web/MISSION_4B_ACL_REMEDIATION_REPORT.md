# MISSION 4B — ACL SECURITY REMEDIATION REPORT

**Final Verdict:** **`BLOCKED`**  
*(Script remediation, PowerShell 5.1 validation, and temporary ACL tests all **PASSED**. Backup execution is blocked solely because `C:\Users\User\Desktop\agenc-ia-forensic-backup-20261216` already exists with 6 empty subdirectories from the prior halted run and must be manually removed by the operator before `Step1-Backup.ps1` can execute.)*

---

## 1. Root Cause
`Protect-RestrictedAclBySid` in `C:\Users\User\Desktop\recovery-scripts\RecoveryCommon.psm1` previously ran `icacls.exe /inheritance:r` and `/grant:r` without explicitly removing pre-existing ACEs belonging to unauthorized SIDs. Because `C:\Users\User\Desktop` carries an ACE for `DESKTOP-M74D9TU\CodexSandboxUsers` (`S-1-5-21-2398128015-3804330308-1965839302-1004`), that ACE remained on the newly created backup root and triggered the `[STOP] Forbidden SID` security gate.

---

## 2. Exact Code Changes

### A. `C:\Users\User\Desktop\recovery-scripts\RecoveryCommon.psm1` (`Protect-RestrictedAclBySid`)
- Disabled inheritance (`icacls.exe $TargetPath /inheritance:r`).
- Enumerated existing ACEs via `Get-Acl`, translated `IdentityReference` to `SecurityIdentifier`, and removed every unauthorized SID (both Allow and Deny ACEs) using `icacls.exe $TargetPath /remove "*$badSid"`.
- Granted `FullControl` to the permitted SIDs (current user SID, `S-1-5-18`, and `S-1-5-32-544` when `-IncludeAdmins` is set).
- Re-read the ACL from disk and verified:
  - `AreAccessRulesProtected = True`
  - Zero unauthorized SIDs remain
  - Zero non-`Allow` ACEs remain
  - Every required SID has `FullControl`
- Preserved the validated `Get-GitPathsNullSafe` implementation (`ReadToEndAsync()` / `ReadToEnd()` / `WaitForExit()` / `GetAwaiter().GetResult()` + `return ,([string[]]@(...))`).

### B. `C:\Users\User\Desktop\recovery-scripts\Step1-Backup.ps1`
- Updated directory creation order to:
  1. Create `$Bak` root only.
  2. Immediately apply and verify `Protect-RestrictedAclBySid -TargetPath $Bak -IsDirectory -IncludeAdmins`.
  3. Create subdirectories (`git_backup`, `worktree_delta`, `corrupt_object_sources`, `secrets_ignored`, `git_exports`, `manifests`) under the protected root.
  4. Apply and verify `Protect-RestrictedAclBySid` on `git_backup` and `secrets_ignored`.

---

## 3. Script SHA-256 Hashes (Before / After)

| Script | Pre-Remediation SHA-256 | Post-Remediation SHA-256 |
|---|---|---|
| `RecoveryCommon.psm1` | `CEA7724292B4F806CDDEAFAB02FCB8AB12A4B91E45427662491D1EC541FF3635` | `B59A56C1863AF3D9171C69017BFB3A92D01E717BD8CB445C43C55A3E86FFDB23` |
| `Step1-Backup.ps1` | `7C4E099EE6275DA3C02543326DBEC7CC0E5FFD71B8F96B69995B43CBDE13978D` | `8A551DFD5428F74AD1F90AD793CA5B958DF2AA886C6DCBDD2522CE21A5D7211F` |
| `Verify-BackupIntegrity.ps1` | `A0560844B1EF930B97A868EC7B57C95AC583824A92B2DA856A5FA4E5ABCE6C1E` | `A0560844B1EF930B97A868EC7B57C95AC583824A92B2DA856A5FA4E5ABCE6C1E` |

---

## 4. PowerShell 5.1 Validation
- **AST Parse Check:** `0` parser errors across all three scripts.
- **`Get-GitPathsNullSafe`:** `Modified=4`, `Untracked=57`, `Empty=0 (System.String[])`.

---

## 5. Temporary ACL Test Results (`C:\Users\User\Desktop\acl-test-20261217-tmp`)
- **Pre-ACL Identities:** `DESKTOP-M74D9TU\CodexSandboxUsers`, `NT AUTHORITY\SYSTEM`, `BUILTIN\Administrators`, `DESKTOP-M74D9TU\User`
- **Post-ACL (`Get-Acl` & `icacls.exe`):**
  - `AreAccessRulesProtected = True`
  - `CodexSandboxUsers` removed.
  - Remaining ACEs: `NT AUTHORITY\SYSTEM:(OI)(CI)(F)`, `BUILTIN\Administrators:(OI)(CI)(F)`, `DESKTOP-M74D9TU\User:(OI)(CI)(F)`.
  - Nested directory (`nested_sub`) inherited only the 3 approved identities.
- **Cleanup:** Temporary test directory removed (`CLEANUP_EXISTS: False`).

---

## 6. Existing Backup Directory & Next Step
`C:\Users\User\Desktop\agenc-ia-forensic-backup-20261216` currently exists with **6 empty subdirectories** (`corrupt_object_sources`, `git_backup`, `git_exports`, `manifests`, `secrets_ignored`, `worktree_delta`) and **0 files**. Per Section 5, it was not overwritten or automatically deleted.

**Required Operator Action:**
1. Manually remove `C:\Users\User\Desktop\agenc-ia-forensic-backup-20261216`.
2. Authorize execution of `Step1-Backup.ps1` and `Verify-BackupIntegrity.ps1`.
