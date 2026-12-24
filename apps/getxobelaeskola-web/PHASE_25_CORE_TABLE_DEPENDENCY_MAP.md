# PHASE 25 — CORE TABLE DEPENDENCY MAP

**Mission:** Phase 25 — Controlled PostgreSQL Baseline Construction & Schema Reconciliation  
**Test Suite:** `supabase/tests/mission08_rls_and_rpc_security.sql`

---

## 1. Dependency Map

| Table | Source Status | Required By `mission08` |
|---|---|---|
| `auth.users` | Provided by `LOCAL_SUPABASE_AUTH_COMPATIBILITY_LAYER` | Setup (4 test users) |
| `public.profiles` | `supabase/schema.sql:67` | Setup, anon/student RLS |
| `public.subscriptions` | `20240101000037_robust_stripe_system.sql:13` | Setup, anon/student RLS |
| `public.cursos` | `20240101000000_fix_missing_cursos.sql:4` | Setup, `registrar_curso_gratuito` |
| `public.inscripciones` | `supabase/schema.sql:116` | Cross-tenant isolation, idempotency |
| `public.legal_consents` | `20240101000022_legal_consents.sql:2` | Anon/student insert RLS |
| `public.processed_webhook_events` | `20240101000037_robust_stripe_system.sql:5` | Anon read block |
| `public.stripe_audit_logs` | `20240101000050_premium_stripe_audit.sql:6` | Anon/student/instructor block, admin read |
| `public.session_edits` | `20240101000053_create_session_edits.sql:3` | Anon/student block, instructor/admin insert |
| `public.reservas_alquiler` | **MISSING DDL (BLOCKED)** | `confirm_rental_booking` |
| `public.servicios_alquiler` | **MISSING DDL (BLOCKED)** | FK target of `reservas_alquiler` |
