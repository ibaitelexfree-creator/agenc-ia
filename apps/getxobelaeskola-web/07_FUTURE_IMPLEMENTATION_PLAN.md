# 07 — FUTURE IMPLEMENTATION PLAN

**Phase:** 33M-5 (Final Corrective Audit & Implementation Readiness — NOT AUTHORIZED)

| Gate | Task | Dependencies | Est. Hours |
|---|---|---|---|
| 1 | Deploy Option C-v2 (`prevent_profile_privilege_escalation()`) + 10 runtime tests | None | 2.0h |
| 2 | Optional Admin `UPDATE` RLS policy on `profiles` (if required) | Gate 1 | 1.0h |
| 3 | Schema reconciliation + `update_modules_completed()` + batched backfill + MVCC tests | Gate 1 | 3.5h |
| 4 | Privacy-safe `get_leaderboard()` RPC + update `academy/leaderboard` & `student/leaderboard` | Gate 3 | 3.0h |
| 5 | Apply approved GRANTs (G2, G4, G5; scoped G1) + RLS verification | Gate 4 | 1.5h |
| 6 | Rollback dry-run & final acceptance | Gate 5 | 1.5h |
| **Total** | | | **12.5h** |
