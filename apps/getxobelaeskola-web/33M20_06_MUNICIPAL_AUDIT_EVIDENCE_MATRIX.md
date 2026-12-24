# 33M20_06 — MUNICIPAL AUDIT EVIDENCE MATRIX

**Phase:** 33M-20 (STRICT READ-ONLY)

| Audit area | Evidence required | Evidence available | Status | Remaining gap |
|---|---|---|---|---|
| Database environment | Version and target identification | Git `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac` verified; `getxo-sec-test` / `getxo_sec_test` / PG 15.20 documented in 33M-18/19 | **PARTIALLY VERIFIED** | Docker pipe access denied in current session (`Access is denied` on `.docker/config.json`) |
| Database privileges | Role/table privilege evidence | `CATALOG VERIFIED` in `PHASE_33M19_04_G1_G5_PRIVILEGE_TRACEABILITY.md` (`0` for G1/G2/G4/G5; `rolbypassrls = t` for `service_role`) | **VERIFIED** | 0/5 proposed GRANTs executed (by design) |
| RLS | Policies and enforcement configuration | `ENABLE/FORCE ROW LEVEL SECURITY` in proposed backup; `rolbypassrls = t` for `postgres`/`service_role` | **PARTIALLY VERIFIED** | G2/G4/G5 RLS policies require runtime/catalog confirmation post-grant |
| SECURITY DEFINER | Owner, ACL and search_path | `05_PHASE_33M18_INSTALLED_SECURITY_DEFINER_INVENTORY.md` (`postgres`, `prosecdef = true`, `search_path=public, pg_temp`, `proacl = NULL`) | **VERIFIED** | Proposed replacements (`Option C-v2`, `get_leaderboard`, counter triggers) not yet installed |
| Profile privilege escalation | Installed trigger and defect assessment | `05_PHASE_33M18_INSTALLED_SECURITY_DEFINER_INVENTORY.md` & `07_PHASE_33M18_OPTION_C_V2_COMPLETE_ANALYSIS.md` | **VERIFIED** | Installed defect confirmed; Option C-v2 not installed and `RT-01`–`RT-10` not executed |
| Leaderboard privacy | Routes and RPC evidence | `academy/leaderboard/route.ts` (lines 41–53) & `student/leaderboard/route.ts` (lines 16–37) verified; `04_PHASE_33M18_COMPLETE_LEADERBOARD_RPC_SQL.md` | **PARTIALLY VERIFIED** | Routes still expose real UUIDs; `get_leaderboard` RPC not installed; runtime not tested |
| Data consistency | Counter functions and triggers | `03_PHASE_33M18_COMPLETE_COUNTER_TRIGGER_SQL.md` & `PHASE_33M19_02_COUNTER_CONCURRENCY_AUDIT.md` | **PARTIALLY VERIFIED** | Not installed; `READ COMMITTED` safety inferred; runtime concurrency not tested |
| Recovery | Backup and rollback design | `09_PHASE_33M18_COMPLETE_ROLLBACK_SQL.md` & `PHASE_33M19_05_ROLLBACK_RECOVERY_DESIGN.md` | **PARTIALLY VERIFIED** | Backup table not created; dry-run `RT-40` not executed |
| Change control | Confirmation of no unauthorized modifications | Git `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`; 0/5 GRANTs executed; 0 DB/app/infra changes | **VERIFIED** | None |
