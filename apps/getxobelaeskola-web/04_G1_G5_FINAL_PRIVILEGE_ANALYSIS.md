# 04 — G1–G5 FINAL PRIVILEGE ANALYSIS

**Phase:** 33M-13 (SQL Evidence Verification & Design Closure — STRICT READ-ONLY)
**GRANTs Executed:** **0/5**

| ID | Execution Role (`SOURCE VERIFIED`) | Required Operation | Existing Privilege (`CATALOG VERIFIED`) | RLS | Least-Privilege Solution | Final Status |
|---|---|---|---|---|---|---|
| G1 | `authenticated` | `SELECT` own profile | 0 table privileges | `Perfiles propios` | Use RPC for leaderboard; `SELECT` own row only | **REQUIRES MODIFICATION** |
| G2 | `authenticated` | `INSERT` consent | 0 table privileges | `Users can insert own legal_consents` | `GRANT INSERT` with `WITH CHECK (auth.uid() = user_id)` | **REQUIRED** (Design) |
| G3 | `service_role` | Webhook audit | `rolbypassrls = t` | `Service role full access` | No `authenticated` grant | **REJECTED** (`NOT REQUIRED`) |
| G4 | `authenticated` | `INSERT` session edit | 0 table privileges | `Service role or staff can insert session_edits` | `GRANT INSERT` with staff RLS | **REQUIRED** (Design) |
| G5 | `authenticated` | `SELECT` own inscripciones | 0 table privileges | `Inscripciones propias` | `GRANT SELECT` with `auth.uid() = perfil_id` | **REQUIRED** (Design) |
