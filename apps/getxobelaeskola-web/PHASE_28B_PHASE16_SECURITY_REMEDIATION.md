# PHASE 28B — PHASE 16 SECURITY REMEDIATION

**Mission:** Phase 28 — Core Schema Initialization, Security Remediation & Mission 08 Runtime Testing  
**Status:** **PARTIAL / BLOCKED ON MISSING DEPENDENCIES**

---

## 1. Execution Results

| Migration | SHA-256 | Result | Exact Error / Finding |
|---|---|---|---|
| `20260401000000_security_remediation_rls.sql` | `41ABD869E26B03C7472BEDA6D28E36425ABB4C2BE97BEFFC696C8DD873D1850B` | **PARTIAL** | Hit `function auth.role() does not exist` (resolved by adding `auth.role()` to local compat layer); re-run hit non-idempotent `CREATE POLICY "Service role full access to processed_webhook_events" already exists` |
| `20260401000001_security_remediation_rpc_and_integrity.sql` | `0635CA23DE7B62AE0E1A225E710D598E3DE1B502AEB1600EE458FFE81EF105C7` | **FAIL** | `ERROR: function public.add_xp(uuid, integer) does not exist` (`20240101000030_gamification_xp.sql` not in minimal core) |
| `20260402000000_mission13_db_remediation.sql` | `3E02BF616713324F55523D4A009D1D1587B385C1332BEB089D53EC85EB44461B` | **PARTIAL** | Applied `trg_prevent_profile_privilege_escalation` & `registrar_curso_gratuito` grants; stopped at `ERROR: relation "public.certificados" does not exist` |
