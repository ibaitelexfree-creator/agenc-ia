# 07 — FINAL IMPLEMENTATION READINESS AND EXECUTION PLAN

**Phase:** 33M-6 (Final Evidence Closure & Technical Validation — NOT AUTHORIZED)

| Gate | Task | Preconditions | Est. Hours | Risk |
|---|---|---|---|---|
| 1 | Deploy Option C-v2 + 10 runtime tests | Operator approval | 2.0h | High (active bypass) |
| 2 | Optional Admin `UPDATE` RLS policy on `profiles` | Gate 1 | 1.0h | Medium |
| 3 | Schema reconciliation + `update_modules_completed()` + batched backfill + MVCC tests | Gate 1 | 3.5h | Medium |
| 4 | Privacy-safe `get_leaderboard()` RPC + `academy/leaderboard` & `student/leaderboard` updates | Gate 3 | 3.0h | High (UUID leak) |
| 5 | Apply approved GRANTs (G2, G4, G5; scoped G1) + RLS verification | Gate 4 | 1.5h | Low |
| 6 | Rollback dry-run & final acceptance | Gate 5 | 1.5h | Low |
| **Total** | | | **12.5h** | |
