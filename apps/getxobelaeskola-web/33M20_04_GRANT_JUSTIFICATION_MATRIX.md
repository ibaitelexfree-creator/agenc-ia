# 33M20_04 — G1–G5 GRANT JUSTIFICATION MATRIX

**Phase:** 33M-20 (STRICT READ-ONLY)  
**Proposed GRANTs Executed:** **0/5** (Invariant maintained)

---

## 1. Privilege Traceability Matrix

Source: `PHASE_33M19_04_G1_G5_PRIVILEGE_TRACEABILITY.md`, `08_PHASE_33M18_G1_G5_PRIVILEGE_TRACEABILITY.md`

| ID | Proposed Permission | Source File & Function (`SOURCE CODE VERIFIED`) | DB Access Mechanism | Actual Execution Role | Existing Privileges (`CATALOG VERIFIED`) | `service_role` Involved? | Genuinely Necessary? | Evidence Gaps / Notes |
|---|---|---|---|---|---|---|---|---|
| **G1** | `SELECT ON public.profiles` | `requireAuth()` (own row); `src/app/api/academy/leaderboard/route.ts` | PostgREST / Supabase client | `authenticated` | `0` | No | **NO (broad grant excessive)** | **Special Scrutiny:** RLS controls rows, not columns. Broad `profiles SELECT` exposes sensitive columns. Use `get_leaderboard()` RPC for leaderboard and restrict `profiles SELECT` to own row only. |
| **G2** | `INSERT ON public.legal_consents` | `src/app/api/legal/consent/route.ts` | Supabase client | `authenticated` | `0` | No | **CONDITIONAL (REQUIRED)** | Requires RLS policy verification ensuring `user_id = auth.uid()` on `INSERT`. |
| **G3** | `SELECT ON public.stripe_audit_logs` | `src/app/api/webhook/route.ts` | Supabase admin/service client | `service_role` | `rolbypassrls = t` | **Yes** | **NO (REJECTED)** | `service_role` already bypasses RLS and has access; granting to `authenticated` is unnecessary and risky. |
| **G4** | `INSERT ON public.session_edits` | `src/app/api/admin/sessions/update/route.ts` | Supabase client | `authenticated` | `0` | No | **CONDITIONAL (REQUIRED)** | Requires staff/admin RLS restriction verification on `INSERT`. |
| **G5** | `SELECT ON public.inscripciones` | `src/app/api/student/dashboard-stats/route.ts` | Supabase client | `authenticated` | `0` | No | **CONDITIONAL (REQUIRED)** | Requires row-level restriction verification (`alumno_id = auth.uid()` or equivalent). |
