# PHASE_33M19_04 — G1–G5 PRIVILEGE TRACEABILITY

**Phase:** 33M-19 (STRICT READ-ONLY)
**GRANTs Executed:** **0/5**

| ID | Proposed Operation | Calling Code (`SOURCE CODE VERIFIED`) | Effective Role | Existing Privileges (`CATALOG VERIFIED`) | Final Decision |
|---|---|---|---|---|---|
| G1 | `SELECT ON public.profiles` | `requireAuth()` (own row); `academy/leaderboard` (RPC) | `authenticated` | 0 | **REQUIRES MODIFICATION** (Use RPC for leaderboard; `SELECT` own row only) |
| G2 | `INSERT ON public.legal_consents` | `src/app/api/legal/consent/route.ts` | `authenticated` | 0 | **CONDITIONAL** (`REQUIRED`) |
| G3 | `SELECT ON public.stripe_audit_logs` | `src/app/api/webhook/route.ts` | `service_role` | `rolbypassrls = t` | **REJECTED** (`NOT REQUIRED`) |
| G4 | `INSERT ON public.session_edits` | `src/app/api/admin/sessions/update/route.ts` | `authenticated` | 0 | **CONDITIONAL** (`REQUIRED`) |
| G5 | `SELECT ON public.inscripciones` | `src/app/api/student/dashboard-stats/route.ts` | `authenticated` | 0 | **CONDITIONAL** (`REQUIRED`) |
