# 08 — PHASE 33M-16 EVIDENCE REGISTER

**Phase:** 33M-16 (STRICT READ-ONLY)

| Evidence ID | Description | Source / Object | Classification | Conclusion | Uncertainty |
|---|---|---|---|---|---|
| EV-01 | `prevent_profile_privilege_escalation()` `current_user` bypass | `pg_proc` (`getxo_sec_test`) | `CATALOG VERIFIED` | Active bypass confirmed | Runtime `RT-01`–`RT-10` |
| EV-02 | `profiles` missing 4 columns | `information_schema.columns` | `CATALOG VERIFIED` | Schema drift confirmed | Migration not run |
| EV-03 | `progreso_alumno` `UNIQUE` + `NOT NULL` | `pg_constraint` | `CATALOG VERIFIED` | `COUNT(DISTINCT)` = `COUNT(*)` | Runtime MVCC |
| EV-04 | UUID leak in leaderboard routes | `academy/leaderboard/route.ts`, `student/leaderboard/route.ts` | `SOURCE CODE VERIFIED` | Real UUIDs exposed | Route update pending |
| EV-05 | 0 table privileges for `authenticated` on G1–G5 | `information_schema.table_privileges` | `CATALOG VERIFIED` | G2/G4/G5 required; G3 rejected | Runtime `RT-35`–`RT-39` |
