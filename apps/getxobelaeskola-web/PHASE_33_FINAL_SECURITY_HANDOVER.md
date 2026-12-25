# PHASE 33 — FINAL SECURITY HANDOVER

**Mission:** Phase 33 — Final Security Verification & Least-Privilege Gate  
**Date:** 2026-12-22  
**Execution Mode:** STRICT READ-ONLY  
**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Git Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Compliance:** `PROJECT_AGENT_WORKING_RULES.md` followed in full.

---

# 1. PHASE 33 — FINAL LEAST-PRIVILEGE MATRIX
| ID | Table | Operation | Required by Application | Security Verified | Minimum Privilege | Decision | Confidence |
|---|---|---|---|---|---|---|---|
| G1 | `public.profiles` | `SELECT` | Yes (`leaderboard/route.ts`, Mission 08) | Yes (`auth.uid() = id`) | `GRANT SELECT ON public.profiles TO authenticated;` | **APPROVE WITH RESTRICTIONS** | HIGH |
| G2 | `public.legal_consents` | `INSERT` | Yes (Mission 08) | Yes (`auth.uid() = user_id`) | `GRANT INSERT ON public.legal_consents TO authenticated;` | **APPROVE FOR OPERATOR AUTHORIZATION** | HIGH |
| G3 | `public.stripe_audit_logs` | `SELECT` | Yes (Admin audit, Mission 08) | Yes (`rol = 'admin'` + trigger) | `GRANT SELECT ON public.stripe_audit_logs TO authenticated;` | **APPROVE FOR OPERATOR AUTHORIZATION** | HIGH |
| G4 | `public.session_edits` | `INSERT` | Yes (Staff edits, Mission 08) | Yes (`rol IN ('admin','instructor')`) | `GRANT INSERT ON public.session_edits TO authenticated;` | **APPROVE FOR OPERATOR AUTHORIZATION** | HIGH |
| G5 | `public.inscripciones` | `SELECT` | Yes (Student enrollments, Mission 08) | Yes (`auth.uid() = perfil_id`) | `GRANT SELECT ON public.inscripciones TO authenticated;` | **APPROVE FOR OPERATOR AUTHORIZATION** | HIGH |

# 2. PHASE 33 — FINAL PROFILES COLUMN SECURITY
- Columns: `id`, `nombre`, `apellidos`, `telefono`, `avatar_url`, `rol`, `created_at`, `updated_at`, `xp`, `total_xp`.
- RLS: `Users can view own profile` (`auth.uid() = id`).
- Trigger: `trg_prevent_profile_privilege_escalation` (`BEFORE UPDATE`, enabled) -> `prevent_profile_privilege_escalation()` (`SECURITY DEFINER`, `search_path = 'public', 'pg_temp'`).

# 3. PHASE 33 — LEGAL CONSENTS SECURITY REVIEW
- Policy: `Users can insert own legal_consents` (`WITH CHECK (auth.uid() = user_id)`).

# 4. PHASE 33 — STRIPE AUDIT LOGS SECURITY REVIEW
- Policy: `Admins can view stripe_audit_logs` (`rol = 'admin'`), protected by `trg_prevent_profile_privilege_escalation`.

# 5. PHASE 33 — SESSION EDITS SECURITY REVIEW
- Policy: `Service role or staff can insert session_edits` (`rol IN ('admin', 'instructor')`).

# 6. PHASE 33 — INSCRIPCIONES SECURITY REVIEW
- Policy: `Inscripciones propias` (`auth.uid() = perfil_id`).

# 7. PHASE 33 — EFFECTIVE PRIVILEGES AND ROLLBACK
- Initial state: `authenticated` has 0 grants on all 5 tables; `anon` has 0 grants.
- Rollback: Individual `REVOKE` statements reverse only the proposed grants.
