# 05 — G1–G5 PRIVILEGE TRACEABILITY

**Phase:** 33M-15 (Evidence-Based SQL Design Closure — STRICT READ-ONLY)
**GRANTs Executed:** **0/5**

- **G1 (`profiles` SELECT):** `REQUIRES MODIFICATION` (Use RPC for leaderboard; `SELECT` own row only).
- **G2 (`legal_consents` INSERT):** `REQUIRED` (Design).
- **G3 (`stripe_audit_logs` SELECT):** `NOT REQUIRED` (`service_role` only).
- **G4 (`session_edits` INSERT):** `REQUIRED` (Design).
- **G5 (`inscripciones` SELECT):** `REQUIRED` (Design).
