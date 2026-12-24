# PHASE 33 COMPLETE HANDOVER — EVIDENCE-BASED GRANT SECURITY AUDIT

**Mission:** Phase 33 — Complementary Evidence-Based Grant Security Audit  
**Date:** 2026-12-22  
**Execution Mode:** STRICT READ-ONLY (No database, application, or infrastructure modifications performed)  
**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Git Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Compliance:** `PROJECT_AGENT_WORKING_RULES.md` followed in full.  
**Overall Decision:** **PASS** (Read-Only Audit Complete; 5 Group A grants proposed for operator review, 0 rejected, 1 deferred).

---

## 1. FINAL AUTHORIZATION MATRIX

| Table | Operation | Application Requirement | Application Path & Lines | Current Privilege | RLS Validation | Ownership / Isolation | Minimum Grant | Decision | Confidence |
|---|---|---|---|---|---|---|---|---|---|
| `public.profiles` | `SELECT` | Read own profile | `leaderboard/route.ts` (L28, L73), Mission 08 (2.1, 2.2) | None for `authenticated` | `Users can view own profile` (`FOR SELECT TO authenticated USING (auth.uid() = id)`) | `auth.uid() = id` | `GRANT SELECT ON public.profiles TO authenticated;` | **APPROVE FOR OPERATOR REVIEW** | HIGH |
| `public.profiles` | `UPDATE` | Update `leaderboard_visibility` | `leaderboard/settings/route.ts` (L29–33) | None for `authenticated` | `Actualizar perfil propio` (`FOR UPDATE USING (auth.uid() = id)`) + `trg_prevent_profile_privilege_escalation` | `auth.uid() = id` | Deferred (not required for Mission 08) | **DEFER** | HIGH |
| `public.stripe_audit_logs` | `SELECT` | Admin audit view | Mission 08 (3a–3c) | None for `authenticated` | `Admins can view stripe_audit_logs` (`FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin'))`) | `rol = 'admin'` | `GRANT SELECT ON public.stripe_audit_logs TO authenticated;` | **APPROVE FOR OPERATOR REVIEW** | HIGH |
| `public.legal_consents` | `INSERT` | Record user consent | Mission 08 (2.3) | None for `authenticated` | `Users can insert own legal_consents` (`FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id)`) | `auth.uid() = user_id` | `GRANT INSERT ON public.legal_consents TO authenticated;` | **APPROVE FOR OPERATOR REVIEW** | HIGH |
| `public.session_edits` | `INSERT` | Staff session edit history | Mission 08 (3a–3c) | None for `authenticated` | `Service role or staff can insert session_edits` (`FOR INSERT TO authenticated, service_role WITH CHECK (auth.role() = 'service_role' OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol IN ('admin', 'instructor')))`) | `rol IN ('admin','instructor')` | `GRANT INSERT ON public.session_edits TO authenticated;` | **APPROVE FOR OPERATOR REVIEW** | HIGH |
| `public.inscripciones` | `SELECT` | Read own enrollments | Mission 08 (4) | None for `authenticated` | `Inscripciones propias` (`FOR SELECT USING (auth.uid() = perfil_id)`) | `auth.uid() = perfil_id` | `GRANT SELECT ON public.inscripciones TO authenticated;` | **APPROVE FOR OPERATOR REVIEW** | HIGH |

---

## 2. GROUP A — EVIDENCE-SUPPORTED PROPOSALS (AWAITING AUTHORIZATION)

```sql
GRANT SELECT ON public.profiles TO authenticated;
GRANT INSERT ON public.legal_consents TO authenticated;
GRANT SELECT ON public.stripe_audit_logs TO authenticated;
GRANT INSERT ON public.session_edits TO authenticated;
GRANT SELECT ON public.inscripciones TO authenticated;
```

### Individual Rollback SQL
```sql
REVOKE SELECT ON public.profiles FROM authenticated;
REVOKE INSERT ON public.legal_consents FROM authenticated;
REVOKE SELECT ON public.stripe_audit_logs FROM authenticated;
REVOKE INSERT ON public.session_edits FROM authenticated;
REVOKE SELECT ON public.inscripciones FROM authenticated;
```

---

## 3. GROUP B — REJECTED PROPOSALS
None.

## 4. GROUP C — DEFERRED OR UNVERIFIED
- `public.profiles` `UPDATE`: Deferred (not required for Mission 08; `src/app/api/academy/leaderboard/settings/route.ts` L29–33 updates `leaderboard_visibility` as `authenticated` protected by `Actualizar perfil propio` and `trg_prevent_profile_privilege_escalation`).

---

## 5. FULL EVIDENCE: `prevent_profile_privilege_escalation()`
```sql
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_is_admin BOOLEAN := FALSE;
BEGIN
  IF auth.role() = 'service_role' OR current_user IN ('postgres', 'supabase_admin', 'service_role') THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND rol = 'admin' AND tenant_id IS NOT DISTINCT FROM OLD.tenant_id
    ) INTO v_is_admin;
  END IF;
  IF NOT v_is_admin THEN
    IF NEW.rol IS DISTINCT FROM OLD.rol THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile role' USING ERRCODE = '42501';
    END IF;
    IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile tenant_id' USING ERRCODE = '42501';
    END IF;
    IF NEW.xp IS DISTINCT FROM OLD.xp OR NEW.total_xp IS DISTINCT FROM OLD.total_xp THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile XP' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;
```

---

## 6. CONSOLIDATION VERIFICATION
- **Individual Reports Incorporated:** 4 (`PHASE_33_FINAL_PROFILES_UPDATE_AUDIT.md`, `PHASE_33_STRIPE_AUDIT_SECURITY_REVIEW.md`, `PHASE_33_REMAINING_TABLES_SECURITY_REVIEW.md`, `PHASE_33_FINAL_AUTHORIZATION_MATRIX.md`).
- **Total Proposals:** 5 Group A (for operator review), 0 Group B (rejected), 1 Group C (deferred).
- **Self-Contained:** Yes.
