# 11 — PHASE 33M-17 COMPLETE EVIDENCE REGISTER

**Phase:** 33M-17 (STRICT READ-ONLY)
- `EV-01` (`CATALOG VERIFIED`): `prevent_profile_privilege_escalation()` `current_user = 'postgres'` bypass.
- `EV-02` (`CATALOG VERIFIED`): `profiles` missing 4 columns in `getxo_sec_test`.
- `EV-03` (`CATALOG VERIFIED`): `progreso_alumno` `UNIQUE (alumno_id, tipo_entidad, entidad_id)` + `NOT NULL`.
- `EV-04` (`SOURCE CODE VERIFIED`): UUID leak in `academy/leaderboard/route.ts` and `student/leaderboard/route.ts`.
- `EV-05` (`CATALOG VERIFIED`): 0 table privileges for `authenticated` on G1–G5 tables.
