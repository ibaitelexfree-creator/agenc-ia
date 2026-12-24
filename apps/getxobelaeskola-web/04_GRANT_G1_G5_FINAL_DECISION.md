# 04 — GRANT G1–G5 FINAL DECISION

**Phase:** 33M-5 (Final Corrective Audit & Implementation Readiness)

---

## 6.2 & 6.3 Effective Privileges & Route Mapping (CATALOG VERIFIED + STATIC VERIFIED)

In `getxo_sec_test`, `authenticated` has **0** table-level privileges on `profiles`, `legal_consents`, `stripe_audit_logs`, `session_edits`, and `inscripciones` (`information_schema.table_privileges`). All 5 tables have `relrowsecurity = true`.

| Grant | Table & Privilege | Route / Consumer | RLS Policy | Decision |
|---|---|---|---|---|
| **G1** | `GRANT SELECT ON public.profiles TO authenticated` | `requireAuth()` (own profile); `academy/leaderboard` (should use RPC) | `Perfiles propios` (`auth.uid() = id`) | **REQUIRES MODIFICATION** (Use RPC for leaderboard; `SELECT` on `profiles` only for own row via RLS) |
| **G2** | `GRANT INSERT ON public.legal_consents TO authenticated` | `src/app/api/legal/consent/route.ts` | `Users can insert own legal_consents` (`auth.uid() = user_id`) | **REQUIRED** |
| **G3** | `GRANT SELECT ON public.stripe_audit_logs TO authenticated` | `src/app/api/webhook/route.ts` (uses `service_role`) | `Admins can view stripe_audit_logs` | **NOT REQUIRED** |
| **G4** | `GRANT INSERT ON public.session_edits TO authenticated` | `src/app/api/admin/sessions/update/route.ts` | `Service role or staff can insert session_edits` | **REQUIRED** |
| **G5** | `GRANT SELECT ON public.inscripciones TO authenticated` | `src/app/api/student/dashboard-stats/route.ts` | `Inscripciones propias` (`auth.uid() = perfil_id`) | **REQUIRED** |
