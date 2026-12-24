# 04 — G1–G5 EFFECTIVE PRIVILEGE AUDIT

**Phase:** 33M-6 (Final Evidence Closure & Technical Validation — STRICT READ-ONLY)

---

## 7.1–7.4 Effective Privileges & Route Mapping (CATALOG VERIFIED + STATIC VERIFIED)

In `getxo_sec_test`, `authenticated` has **0** table-level privileges on `profiles`, `legal_consents`, `stripe_audit_logs`, `session_edits`, and `inscripciones`. All 5 tables have `relrowsecurity = true`.

| Grant | Statement | Route / Consumer | RLS Policy | Decision |
|---|---|---|---|---|
| **G1** | `GRANT SELECT ON public.profiles TO authenticated;` | `requireAuth()` (own row); `academy/leaderboard` (use RPC) | `Perfiles propios` (`auth.uid() = id`) | **REQUIRES MODIFICATION** |
| **G2** | `GRANT INSERT ON public.legal_consents TO authenticated;` | `src/app/api/legal/consent/route.ts` | `Users can insert own legal_consents` | **REQUIRED** |
| **G3** | `GRANT SELECT ON public.stripe_audit_logs TO authenticated;` | `src/app/api/webhook/route.ts` (`service_role`) | `Admins can view stripe_audit_logs` | **NOT REQUIRED** |
| **G4** | `GRANT INSERT ON public.session_edits TO authenticated;` | `src/app/api/admin/sessions/update/route.ts` | `Service role or staff can insert session_edits` | **REQUIRED** |
| **G5** | `GRANT SELECT ON public.inscripciones TO authenticated;` | `src/app/api/student/dashboard-stats/route.ts` | `Inscripciones propias` (`auth.uid() = perfil_id`) | **REQUIRED** |

**Authorization:** **0/5**.
