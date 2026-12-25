# PHASE 28 — SCHEMA INITIALIZATION PLAN

**Mission:** Phase 28 — Core Schema Initialization, Security Remediation & Mission 08 Runtime Testing  
**Status:** **PREPARED — AWAITING OPERATOR AUTHORIZATION**

---

## 1. Staged Execution Order (Requires Operator Authorization)

1. **Stage 2 (28A):** Execute `REQUIRED` non-rental core table DDL (`cursos`, `profiles`, `inscripciones`, `legal_consents`, `processed_webhook_events`, `subscriptions`, `stripe_audit_logs`, `session_edits`).
2. **Stage 3 (28B):** Execute Phase 16 remediation (`20260401000000_security_remediation_rls.sql`, `20260401000001_security_remediation_rpc_and_integrity.sql`, `20260402000000_mission13_db_remediation.sql`).
3. **Stage 4 (28C):** Execute `supabase/tests/mission08_rls_and_rpc_security.sql` (wrapped in `BEGIN ... ROLLBACK`).
4. **Stage 5 (28D):** Run read-only security regression audit.
