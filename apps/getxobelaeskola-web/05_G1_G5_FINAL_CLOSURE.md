# 05 — G1–G5 FINAL CLOSURE

**Phase:** 33M-14 (Schema-First SQL Validation & Privilege Closure — STRICT READ-ONLY)
**GRANTs Executed:** **0/5**

| Grant | Actual Role (`SOURCE VERIFIED`) | Existing Privilege (`CATALOG VERIFIED`) | Least-Privilege Solution | Final Status |
|---|---|---|---|---|
| G1 (`profiles` SELECT) | `authenticated` | 0 | Use RPC for leaderboard; `SELECT` own row only | **REQUIRES MODIFICATION** |
| G2 (`legal_consents` INSERT) | `authenticated` | 0 | `GRANT INSERT` + `WITH CHECK (auth.uid() = user_id)` | **DESIGN READY** |
| G3 (`stripe_audit_logs` SELECT) | `service_role` | `rolbypassrls = t` | No `authenticated` grant | **REJECTED** |
| G4 (`session_edits` INSERT) | `authenticated` | 0 | `GRANT INSERT` + staff RLS | **DESIGN READY** |
| G5 (`inscripciones` SELECT) | `authenticated` | 0 | `GRANT SELECT` + `auth.uid() = perfil_id` | **DESIGN READY** |
