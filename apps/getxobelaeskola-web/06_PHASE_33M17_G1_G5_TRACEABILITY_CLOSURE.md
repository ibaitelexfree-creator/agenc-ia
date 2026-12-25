# 06 — PHASE 33M-17 G1–G5 TRACEABILITY CLOSURE

**Phase:** 33M-17 (STRICT READ-ONLY)
**GRANTs Executed:** **0/5**

| ID | Proposed Privilege | Actual Role (`SOURCE CODE VERIFIED`) | Existing Privilege (`CATALOG VERIFIED`) | Final Decision |
|---|---|---|---|---|
| G1 | `SELECT ON public.profiles TO authenticated` | `authenticated` | 0 | **REPLACED BY RPC** (Own row `SELECT` only) |
| G2 | `INSERT ON public.legal_consents TO authenticated` | `authenticated` | 0 | **REQUIRED WITH RESTRICTIONS** |
| G3 | `SELECT ON public.stripe_audit_logs TO authenticated` | `service_role` | `rolbypassrls = t` | **NOT REQUIRED** |
| G4 | `INSERT ON public.session_edits TO authenticated` | `authenticated` | 0 | **REQUIRED WITH RESTRICTIONS** |
| G5 | `SELECT ON public.inscripciones TO authenticated` | `authenticated` | 0 | **REQUIRED WITH RESTRICTIONS** |
