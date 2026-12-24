# 08 — FINAL RUNTIME TEST PLAN

**Phase:** 33M-10 (Implementation Readiness Gate — NOT EXECUTED)
**Authorization:** **NOT GRANTED**

| Test ID | Component | Role / Context | Operation | Expected Result | Status |
|---|---|---|---|---|---|
| RT-01..10 | Option C-v2 | `authenticated`, `anon`, `service_role`, `postgres` | `UPDATE profiles` | `42501` for unauthorized; `00000` for authorized | `NOT EXECUTED` |
| RT-11..16 | Leaderboard RPC | `anon`, `authenticated` | `SELECT * FROM get_leaderboard(50)` | `anon` denied; `NULL` id for anonymous | `NOT EXECUTED` |
| RT-17..34 | Counter Trigger & MVCC | `postgres` / `authenticated` | 18 scenarios + concurrent `READ COMMITTED` | Exact `modules_completed` | `NOT EXECUTED` |
| RT-35..39 | G1–G5 & RLS | `authenticated`, `service_role` | `SELECT`/`INSERT` on G1–G5 | Enforced per RLS | `NOT EXECUTED` |
| RT-40 | Rollback Dry-Run | `postgres` | Backup + selective restore | 0 data loss | `NOT EXECUTED` |
