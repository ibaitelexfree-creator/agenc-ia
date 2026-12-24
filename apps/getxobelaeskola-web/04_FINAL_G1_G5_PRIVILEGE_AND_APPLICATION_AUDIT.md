# 04 — FINAL G1–G5 PRIVILEGE AND APPLICATION AUDIT

**Phase:** 33M-9 (Final SQL Security Audit & Runtime Readiness Verification — STRICT READ-ONLY)
**GRANTs Executed:** **0/5**

| ID | Proposed Privilege | App Consumer (`SOURCE VERIFIED`) | DB Role | Effective Privilege (`CATALOG VERIFIED`) | Final Decision |
|---|---|---|---|---|---|
| G1 | `SELECT ON public.profiles TO authenticated` | `requireAuth()` (own row); `academy/leaderboard` (migrating to RPC) | `authenticated` | 0 table privileges | **REQUIRES MODIFICATION** (Use RPC for leaderboard; `SELECT` own row only) |
| G2 | `INSERT ON public.legal_consents TO authenticated` | `src/app/api/legal/consent/route.ts` | `authenticated` | 0 table privileges | **APPROVED WITH CONDITIONS** (`REQUIRED`) |
| G3 | `SELECT ON public.stripe_audit_logs TO authenticated` | `src/app/api/webhook/route.ts` | `service_role` | `rolbypassrls = t` | **REJECTED** (`NOT REQUIRED`) |
| G4 | `INSERT ON public.session_edits TO authenticated` | `src/app/api/admin/sessions/update/route.ts` | `authenticated` | 0 table privileges | **APPROVED WITH CONDITIONS** (`REQUIRED`) |
| G5 | `SELECT ON public.inscripciones TO authenticated` | `src/app/api/student/dashboard-stats/route.ts` | `authenticated` | 0 table privileges | **APPROVED WITH CONDITIONS** (`REQUIRED`) |
