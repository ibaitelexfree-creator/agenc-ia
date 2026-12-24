# 08 — PHASE 33M-18 G1–G5 PRIVILEGE TRACEABILITY

**Phase:** 33M-18 (STRICT READ-ONLY)
**GRANTs Executed:** **0/5**

- **G1 (`profiles` SELECT):** `REQUIRES MODIFICATION` (Use `get_leaderboard()` RPC; `SELECT` own row only).
- **G2 (`legal_consents` INSERT):** `REQUIRED` (User-scoped `INSERT` with `WITH CHECK (auth.uid() = user_id)`).
- **G3 (`stripe_audit_logs` SELECT):** `REJECTED` (`NOT REQUIRED` — `service_role` only).
- **G4 (`session_edits` INSERT):** `REQUIRED` (Staff-scoped `INSERT` with RLS).
- **G5 (`inscripciones` SELECT):** `REQUIRED` (Own-row `SELECT` with `auth.uid() = perfil_id`).
