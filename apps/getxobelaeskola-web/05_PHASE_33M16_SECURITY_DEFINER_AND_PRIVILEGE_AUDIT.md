# 05 — PHASE 33M-16 SECURITY DEFINER AND PRIVILEGE AUDIT

**Phase:** 33M-16 (STRICT READ-ONLY)
**GRANTs Executed:** **0/5**

- **SECURITY DEFINER Inventory (`SQL PROPOSED`):** All 6 functions owned by `postgres`, `SECURITY DEFINER`, `SET search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC`; `get_leaderboard(int)` granted to `authenticated`.
- **G1–G5 (`CATALOG VERIFIED` + `SOURCE CODE VERIFIED`):** `authenticated` has 0 table-level privileges on all 5 tables. G1 (`profiles` SELECT): `REQUIRES MODIFICATION`; G2 (`legal_consents` INSERT): `REQUIRED`; G3 (`stripe_audit_logs` SELECT): `REJECTED`; G4 (`session_edits` INSERT): `REQUIRED`; G5 (`inscripciones` SELECT): `REQUIRED`.
