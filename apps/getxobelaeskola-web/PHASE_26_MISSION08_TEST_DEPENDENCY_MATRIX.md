# PHASE 26 — MISSION 08 TEST DEPENDENCY MATRIX

**Mission:** Phase 26 — Database Initialization Package Audit & Authoritative Rental Schema Acquisition  
**Source:** `supabase/tests/mission08_rls_and_rpc_security.sql`

---

## 1. Test Categorization

1. **Independently Executable After Minimal Baseline (No Rental DDL Required):**
   - `1.1` `processed_webhook_events` anon block
   - `1.2` `subscriptions` anon block
   - `1.3` `stripe_audit_logs` anon block
   - `1.4` `profiles` anon block
   - `1.5` `legal_consents` anon insert block
   - `1.6` `session_edits` anon insert block
   - `1.7` (`add_xp`, `confirm_course_enrollment` anon block)
   - `2.1`–`2.5` Authenticated student isolation, `legal_consents`, `add_xp`/`confirm_course_enrollment` block, `registrar_curso_gratuito` paid-course rejection
   - `3a`–`3c` Instructor & Admin role checks (`session_edits`, `stripe_audit_logs`)
   - `4` Cross-tenant `inscripciones` isolation
   - `5.1` Free course duplicate enrollment idempotency
2. **Requires Authoritative Rental DDL (or catches `undefined_function`):**
   - `1.7` (`confirm_rental_booking` anon block, lines 127–137)
3. **Requires Additional Supabase Infrastructure:**
   - None inside `mission08_rls_and_rpc_security.sql` itself (uses `SET LOCAL ROLE` + `request.jwt.claims`).
4. **Requires Actual Supabase Runtime:**
   - End-to-end GoTrue JWT issuance & PostgREST HTTP layer.
