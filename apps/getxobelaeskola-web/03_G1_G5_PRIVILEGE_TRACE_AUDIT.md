# 03 — G1–G5 PRIVILEGE TRACE AUDIT

**Phase:** 33M-11 (Final Technical Defect Closure & Evidence Verification — STRICT READ-ONLY)
**GRANTs Executed:** **0/5**

| ID | Proposed Privilege | Execution Role (`SOURCE VERIFIED`) | Effective Privilege (`CATALOG VERIFIED`) | Decision |
|---|---|---|---|---|
| G1 | `SELECT ON public.profiles TO authenticated` | `authenticated` (own row) | 0 table privileges | **REQUIRES MODIFICATION** (Use RPC for leaderboard; `SELECT` own row only) |
| G2 | `INSERT ON public.legal_consents TO authenticated` | `authenticated` | 0 table privileges | **DESIGN READY** (`REQUIRED`) |
| G3 | `SELECT ON public.stripe_audit_logs TO authenticated` | `service_role` | `rolbypassrls = t` | **REJECTED** (`NOT REQUIRED`) |
| G4 | `INSERT ON public.session_edits TO authenticated` | `authenticated` | 0 table privileges | **DESIGN READY** (`REQUIRED`) |
| G5 | `SELECT ON public.inscripciones TO authenticated` | `authenticated` | 0 table privileges | **DESIGN READY** (`REQUIRED`) |
